const { CozeAPI } = require('@coze/api');
const fs = require('fs');
const path = require('path');
const filePath = path.join(__dirname, 'recorded_notes.txt');

const keyword = '金桥租房'

const puppeteer = require('puppeteer-extra')
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

const apiClient = new CozeAPI({
  token: "pat_vP90YKWYO6lzGwPmvLgF0iGJKUzsHnm4dzHo1m03gmzSV2jCVP1jfYk7ubgujEyy",
  baseURL: 'https://bot-open-api.bytedance.net'
});

// async function recordNote(item) {
//   // 构建要记录的内容
//   const noteInfo = `${item.id},\n标题：${res.title}\n内容：${res.desc}`;

//   // 检查文件是否存在
// if (fs.existsSync(filePath)) {
//   // 读取现有文件内容
//   const existingContent = fs.readFileSync(filePath, 'utf8');
  
//   // 检查是否已经记录过这个ID
//   if (!existingContent.includes(item.id)) {
//     // 追加新内容到文件
//     fs.appendFileSync(filePath, noteInfo);
//     console.log(`记录成功: ${item.id}`);
//   } else {
//     console.log(`ID已存在，跳过: ${item.id}`);
//   }
// } else {
//   // 文件不存在，创建新文件
//   fs.writeFileSync(filePath, noteInfo);
//   console.log(`创建文件并记录: ${item.id}`);
//   }
// }

async function callCoze({
  desc,
  title,
}) {
  console.log('coze开始');

  const res = await apiClient.workflows.runs.stream({
    workflow_id: '7481947400158167059',
    is_async: false,
    parameters: {
      desc,
      title,
    },
  })
  const res2 = await res.next();

  console.log('coze结果',res2);
  
  return {
    status: res2?.value?.data?.content?.includes('true'),
  }
}


const cookie = 'abRequestId=6c9336c9-c1fd-5aa8-be0f-25efe783f9aa; webBuild=4.60.1; a1=19594c62f73b6dmf9hsiw2azds4d9mbq0fthgcgwu30000107225; webId=be4fc2e2787795887612deb3f504950e; gid=yj2j4SK4qW8Syj2j4SKJiiSkWqDKf6ijxM3E9E7J0ufM4xq8fj6DAk888y8WJJ280J4JSYKy; web_session=04006979be7c7d32b12dc062e1354b440885c9; xsecappid=xhs-pc-web; unread={%22ub%22:%2267cbf6e10000000007037dd9%22%2C%22ue%22:%2267c952f400000000090173ed%22%2C%22uc%22:29}; loadts=1742044515380; websectiga=cf46039d1971c7b9a650d87269f31ac8fe3bf71d61ebf9d9a0a87efb414b816c; sec_poison_id=2e8701eb-a513-451e-ba71-fcc6f20896b8; acw_tc=0a0b105517420445159372058e1ede62c6d3dbb2dfaa2dd5010c81f191c0e6'
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  // 启动浏览器
  const browser = await puppeteer.launch({
    headless: false, // 设置为false可以看到浏览器界面
    defaultViewport: null // 使用默认视口
  });

  try {
    // 创建新页面
    const page = await browser.newPage();
    
    // 设置 cookie
    const cookies = cookie.split('; ').map(c => {
      const [name, ...rest] = c.split('=');
      return { name, value: rest.join('='), domain: '.xiaohongshu.com' };
    });
    await page.setCookie(...cookies);

    // 监听页面的网络请求
    await page.setRequestInterception(true);
    
    // 创建一个Promise来等待API响应
    const waitForApiResponse = () => {
      return new Promise(resolve => {
        page.on('response', async response => {
          const url = response.url();
          if (url.includes('https://edith.xiaohongshu.com/api/sns/web/v1/feed')) {
            try {
              const responseData = await response.json();

              const note_card = responseData.data?.items[0]?.note_card

              const cozeRes = await callCoze({
                desc: note_card?.desc,
                title: note_card?.title,
              })

              if (cozeRes.status) {
                const contentTextarea = await page.$('#content-textarea');
                console.log('contentTextarea', contentTextarea);
                contentTextarea.click();
                // 模拟键盘输入字母kw4，每个字符间隔100ms
                await page.type('#content-textarea', '看我主页', {delay: 100});
                // 等待一小段时间确保输入完成
                await sleep(200);
                // 点击提交按钮
                const submitButton = await page.$('.btn.submit');
                if (submitButton) {
                  await submitButton.click();
                } else {
                  console.log('未找到提交按钮');
                }
              }
              
              resolve(responseData);
            } catch (error) {
              console.error('解析feed API响应数据失败:', error);
            }
          }
        });
      });
    };
    
    // 启动监听
    const apiResponsePromise = waitForApiResponse();
    
    // 继续处理页面请求
    page.on('request', request => {
      request.continue();
    });

    // 导航到小红书搜索页面
    await page.goto(`https://www.xiaohongshu.com/search_result/?keyword=${keyword}&source=web_explore_feed&type=51`, {
      waitUntil: 'networkidle2' // 等待网络空闲
    });

    while (true) {
      // 等待feeds-container元素加载
      await page.waitForSelector('.feeds-container');
      
      // 获取feeds-container下的所有子元素
      let feedItems = await page.$$('.feeds-container > section:not([data-clicked])');
      // 过滤掉没有footer类名的div子元素的项
      const filteredFeedItems = [];
      
      for (const item of feedItems) {
        // 检查该项是否包含class为footer的div子元素
        const hasFooter = await page.evaluate(el => {
          return el.querySelector('div.footer') !== null;
        }, item);
        
        if (hasFooter) {
          filteredFeedItems.push(item);
        }
      }
      
      // 用过滤后的项替换原始数组
      feedItems = filteredFeedItems;
      
      if (feedItems.length > 0) {
        console.log(`找到了 ${feedItems.length} 个未点击的feed项目`);
        
        for (const item of feedItems) {
          // 点击元素
          // 防止点击穿透问题
          try {
            // 确保元素在视口内可见
            await page.evaluate(el => {
              if (el.getBoundingClientRect().top < 0) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return false; // 需要等待滚动
              }
              return true; // 元素已在视口中
            }, item);
            
            // 给页面一点时间来完成滚动
            await sleep(500);
            
            // 检查元素是否被其他元素覆盖
            const isClickable = await page.evaluate(el => {
              const rect = el.getBoundingClientRect();
              const elementAtPoint = document.elementFromPoint(
                rect.left + rect.width / 2,
                rect.top + rect.height / 2
              );
              return el.contains(elementAtPoint) || elementAtPoint.contains(el);
            }, item);
            
            if (!isClickable) {
              await page.evaluate(el => el.setAttribute('data-clicked', 'true'), item);
              return;
            }
          } catch (e) {
            console.error('检查元素可点击性时出错:', e);
          }
          
          await item.click();
          
          // 给元素添加标识属性
          await page.evaluate(el => el.setAttribute('data-clicked', 'true'), item);
          
          // 等待6秒
          await sleep(6000);
          
          // 关闭弹窗
          const closeBox = await page.$('.note-detail-mask .close-circle');
          if (closeBox) {
            await closeBox.click();
            console.log('已关闭弹窗');
          }
        }
      } else {
        console.log('没有找到任何未点击的feed项目');
      }

      // 向下滚动一个屏幕的高度
      await page.evaluate(() => window.scrollBy(0, window.innerHeight));
      
      // 等待页面加载新内容
      await sleep(2000);
    }

  } catch (error) {
    console.error('发生错误:', error);
    await browser.close();
  }
}

main();
