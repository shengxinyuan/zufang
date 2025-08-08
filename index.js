const axios = require('axios');
const fs = require('fs');
const path = require('path');
const filePath = path.join(__dirname, 'recorded_notes.txt');

const { CozeAPI } = require('@coze/api');



function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


const apiClient = new CozeAPI({
  token: "pat_vP90YKWYO6lzGwPmvLgF0iGJKUzsHnm4dzHo1m03gmzSV2jCVP1jfYk7ubgujEyy",
  baseURL: 'https://bot-open-api.bytedance.net'
});

async function callCoze({
  note_id,
  xsec_token,
}) {
  console.log('coze开始');

  const url = `https://www.xiaohongshu.com/explore/${note_id}?xsec_token=${xsec_token}=&xsec_source=pc_search&source=web_explore_feed`
  
  const res = await apiClient.workflows.runs.stream({
    workflow_id: '7481974835833864203',
    is_async: false,
    parameters: {
      url
    },
  })
  const res2 = await res.next();

  console.log('coze结果',res2);
  
  return {
    status: res2?.value?.data?.content?.includes('true'),
    url,
    title: res2?.value?.data?.content?.title,
    desc: res2?.value?.data?.content?.desc,
  }
}

// 配置请求参数
const API_URL = 'https://edith.xiaohongshu.com/api/sns/web/v1/search/notes';
const HEADERS = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9',
    'cache-control': 'no-cache',
    'content-type': 'application/json;charset=UTF-8',
    'cookie': 'abRequestId=6c9336c9-c1fd-5aa8-be0f-25efe783f9aa; webBuild=4.60.1; xsecappid=xhs-pc-web; a1=19594c62f73b6dmf9hsiw2azds4d9mbq0fthgcgwu30000107225; webId=be4fc2e2787795887612deb3f504950e; websectiga=8886be45f388a1ee7bf611a69f3e174cae48f1ea02c0f8ec3256031b8be9c7ee; sec_poison_id=82212dab-ef55-4e9e-8a47-95e1c0d9ac2d; acw_tc=0ad5806c17419577727998630e5e1a513d048f2b691acf688cbe78e613d9ca; gid=yj2j4SK4qW8Syj2j4SKJiiSkWqDKf6ijxM3E9E7J0ufM4xq8fj6DAk888y8WJJ280J4JSYKy; web_session=04006979be7c7d32b12dc062e1354b440885c9; unread={%22ub%22:%2267d3f0bd000000001d02278d%22%2C%22ue%22:%2267b1994d0000000018006c21%22%2C%22uc%22:28}; loadts=1741957863646',
    'origin': 'https://www.xiaohongshu.com',
    'pragma': 'no-cache',
    'priority': 'u=1, i',
    'referer': 'https://www.xiaohongshu.com/',
    'sec-ch-ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"macOS"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-site',
    'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'x-b3-traceid': '453f7af855e623fd',
    'x-mns': 'awmRO6ht57FS52R7Lc2fB8JnzNKcK+WYiL5/41HzgZ8NC4QTKB9pEBRaN23EMdiCt50CET59ilNd6k8DhQlJ/hucN6KBaNJbnGiNp4J6nKWhW0Ch0Diy+X+tPKGm1tmMyee5ffPg+0LB1R7nLNHTWRkDOW16ck/SgzPT9b+pIbCKu8BWNWROcXJ74QHilLJJOO2JyCX2KHQa4YxagjtYMKWH8FMz1R+lgZepxkN6zXx750QRjaZlGWYJWD2X/iQg6LZo1byxB5LB+pRgf6ORRIiW1upf1X9ITlS9bJXKijXn9c9aj7XL3ldmN/mTcaamkk6xHgpL5DH8ml5twwmc0xCxMPjP0Z8iFRdyJPXgL03oFEY166jWw/FWQNb7fBIDTGOSiOxtLRJ9aCH/TQXh9S8FQaLXX1uNn8DOiwcnTFjeijnFLfPBJJtP9lv0WRMEdWhK7KJ4R4pE1we7WnJoL5TYjtg157uHxk2k3Whh1TYniLBlx2WkFH9yPOg4j4k',
    'x-s': 'XYW_eyJzaWduU3ZuIjoiNTYiLCJzaWduVHlwZSI6IngyIiwiYXBwSWQiOiJ4aHMtcGMtd2ViIiwic2lnblZlcnNpb24iOiIxIiwicGF5bG9hZCI6ImM0Yjc1ZTVjMjFhZjBiZmJiMDkzZTI4MDhmMmU2OTJmYTUzMjRiYTFmOGY4NDYzMzA3MzI0ZjdjODRhMzE3OGUxYjcyMGM4YmRhNGYyOTZhNmU5ZGEwODVjMzFhNjYzZjEwZjRjNmRiZGUxZmY0ZDAxNDYwN2IzYTFmZDRmYjZlZjZlYzFiOGEyZThlNzhmODk5M2I1MDk0YmEyODRmY2M3MGM1Y2U5MjZlOTY4OWRiMjFhZmVlZDQ2OTJhYjcyYmEyZDdhNDg1OWZjZmZkM2YzMGUzMTZiOTI2OWE0NWYxZGVhNmViZDY5YjZkMThlZDVhZmRkNWY0MDg5OTMwYjU2NmFiNTI0OTljOTNmYjJlNmMyNGQ1MjA1N2ZiMDc0ODU4ODEwZjQ3YjgxODNhNzVjNzBiNmJiNGU3MDQwMTY2ZWUyMDliMGM4ZGRmMTM5ZGYxMzE3ZTFhMDdmNmM0M2M5OWUwYzczODhlNWI1NThkZTlmZmJmMzBiODFjMDMxZjY2ZTJiYjJiZGEwZGY2ZDMyNzkxNmRmNzBhZjExODY5In0=',
    'x-s-common': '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',
    'x-t': '1741957889126',
    'x-xray-traceid': 'caca63fe31756b8dd5ae2b257b913820'
};
const BODY = {
    keyword: "上海浦东租房",
    page: 1,
    page_size: 20,
    search_id: "2eje0tcxa9in400k1c57x",
    sort: "general",
    note_type: 0,
    ext_flags: [],
    image_formats: ["jpg", "webp", "avif"]
};

// 抓取数据的函数
async function fetchNotes(page) {
    try {
        const response = await axios.post(API_URL, { ...BODY, page }, { headers: HEADERS });
        const { data } = response.data;

        if (data && data.items) {
            // 处理抓取到的数据
            for (const item of data.items){
              // console.log('item', item?.id && item?.xsec_token);
              if (item?.id && item?.xsec_token) {
                await sleep(1000)
                const res = await callCoze({note_id: item?.id, xsec_token: item?.xsec_token})
                console.log(res);
                if (res.status) {
                  
                  
                  // 构建要记录的内容
                  const noteInfo = `${item.id},${res.url}\n标题：${res.title}\n内容：${res.desc}`;
                  
                  // 检查文件是否存在
                  if (fs.existsSync(filePath)) {
                    // 读取现有文件内容
                    const existingContent = fs.readFileSync(filePath, 'utf8');
                    
                    // 检查是否已经记录过这个ID
                    if (!existingContent.includes(item.id)) {
                      // 追加新内容到文件
                      fs.appendFileSync(filePath, noteInfo);
                      console.log(`记录成功: ${item.id}`);
                    } else {
                      console.log(`ID已存在，跳过: ${item.id}`);
                    }
                  } else {
                    // 文件不存在，创建新文件
                    fs.writeFileSync(filePath, noteInfo);
                    console.log(`创建文件并记录: ${item.id}`);
                  }
                }
              }
            }
        }

        继续抓取下一页
        if (data && data.has_more) {
            await fetchNotes(page + 1);
        }
    } catch (error) {
        console.error('抓取列表出错');
    }
}

async function getNoteDetail({note_id, xsec_token}) {
  const HEADERS = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9',
    'cache-control': 'no-cache',
    'content-type': 'application/json;charset=UTF-8',
    'cookie': 'abRequestId=6c9336c9-c1fd-5aa8-be0f-25efe783f9aa; webBuild=4.60.1; a1=19594c62f73b6dmf9hsiw2azds4d9mbq0fthgcgwu30000107225; webId=be4fc2e2787795887612deb3f504950e; gid=yj2j4SK4qW8Syj2j4SKJiiSkWqDKf6ijxM3E9E7J0ufM4xq8fj6DAk888y8WJJ280J4JSYKy; web_session=04006979be7c7d32b12dc062e1354b440885c9; unread={%22ub%22:%2267d3f0bd000000001d02278d%22%2C%22ue%22:%2267b1994d0000000018006c21%22%2C%22uc%22:28}; xsecappid=xhs-pc-web; loadts=1742022409083; acw_tc=0a4a82e817420251998125747e06234b1936c3d02d672eaaddc3d6779834db; websectiga=634d3ad75ffb42a2ade2c5e1705a73c845837578aeb31ba0e442d75c648da36a; sec_poison_id=8c18937a-3be7-4038-abe1-8b8f2fbc8c4e',
    'origin': 'https://www.xiaohongshu.com',
    'pragma': 'no-cache',
    'priority': 'u=1, i',
    'referer': 'https://www.xiaohongshu.com/',
    'sec-ch-ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"macOS"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-site',
    'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'x-b3-traceid': '15e75f8983764646',
    'x-mns': 'awmRO6ht57FS52R7Lc2M31TtFnFoz0YcnZ1u0uRvK3ZpO6Ma5kl9+T1yE+pL0xlazBoQQJJvp0wb1zp51CfFyvDEXmapyjY03wB1lz6SXJpd5cLY8am/XZEcdPLYXRhbNwO+3SRCRSa+3gK0uM3wJ5u0D217p4aaW+T37yz8it8nkZNL+xoloHBeNYcPS8FZODzYg8y45iawzbpLvxlwRInCPDafj0mCZya2ndZZWZ0JE44cDoSFg8Q80hynEJCQ36n3jPI0y05hmCFg56imlz7GxCb4T597go01o3pNSaQ0EEI98nbgaQKuvZHFLfxzXo8HiPeDLgxFfSO6eEnRXIXJSvGmCfD6ObBj6EeaQiTHfXujlR+2zyWMKwPHN62olLgbidSd/SibY8S/cxCzi7+/2WNCSFSFt1tffM3E0fiPwfGp6ZCjMbcWX30iHmaw0EPYpd6Ot6yB+Y0XGMlzK+yvjuwFJGfC9LTYNQ9EYXzg42upOj4SzKcCiY5CluX',
    'x-s': 'XYW_eyJzaWduU3ZuIjoiNTYiLCJzaWduVHlwZSI6IngyIiwiYXBwSWQiOiJ4aHMtcGMtd2ViIiwic2lnblZlcnNpb24iOiIxIiwicGF5bG9hZCI6ImUzNTNjMjQ5NDEzMWY5YmZiMWNlN2EyYWQzNjQ2ZTdiMGQxODMxNjczMzNlYzdiODQ5MDdkZjUxNjMyOTgwNjNkMDk4ZDRiZGYwYTMyMWIwZjFkZDBlMTc1ZmZlYTc5ZDg2NDhhMDc3NGNkNDU5YTk3MWM4OGMzMTVjNzFiNmY4MTg5NWU4MTI5ZWIyN2RiYzdlNmM4YzQwMzM4ZWI4MTZhMmFiMzllMGY5NmFlYjk4OTdhYTExOTkxNDZhMzM5ZTI2M2NiMjIyZTEwMDZlMDg5ZjQzNThkMmE0NDAzOWU0ZWRmNDlkNjk2ZTY2ZjcyZjA0NWE3MThkMGYzYjVhMDViNzFiNmI4ZjdjNjc0OGZlMTg4YmRiZTE3YzVlMGQzNTgxNTI4ZGZjODdlYmY2MDhiYjZhMmNhOWJjMWVkMjQ1NGRkYzA4Y2Y5NmVmNzhjODIyM2QxMjgzNzNmMTZjZGIzZmMxMmE4NTk0ZTNjOGU3MWIzNmE3YzE3M2U4OGNkMDhhODkyOTc2MjVmY2Y5YjZiNjEzODE0ZWIzZWYzZWMwIn0=',
    'x-s-common': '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',
    'x-t': '1742026696212',
    'x-xray-traceid': 'cacc70f2e2f56cdeedf65ed6afefd803',
  }
  try {
    const response = await axios.post('https://edith.xiaohongshu.com/api/sns/web/v1/feed', {
        "source_note_id": note_id,
        "image_formats":["jpg","webp","avif"],
        "extra":{"need_body_topic":"1"},
        "xsec_source":"pc_search",
        "xsec_token": xsec_token
    }, { headers: HEADERS });
    const { data } = response.data;
    

    const card = data?.items?.[0]?.note_card;

    console.error('成功:', note_id,card?.title);

    if (card?.desc || card?.title) {
      const res = await callCoze({
        title: card?.title,
        desc: card?.desc,
      })
      console.log(`${note_id}帖子结果`, res);
    }

    
  } catch (error) {
      console.error('抓取详情出错:', error);
  }
}

// 开始抓取第一页
fetchNotes(1);
