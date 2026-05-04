const API_KEY = '36f505c548234cf833df6870174e9d8fc9737099f5aa51b5b6698b869624a0a2';

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'CHECK_URL') {
    const urlId = btoa(msg.url).replace(/=/g, '');

    fetch(`https://www.virustotal.com/api/v3/urls/${urlId}`, {
      headers: { 'x-apikey': API_KEY }
    })
    .then(async (res) => {
      if (res.status === 404) {
        // 처음 보는 URL이면 제출
        await fetch('https://www.virustotal.com/api/v3/urls', {
          method: 'POST',
          headers: {
            'x-apikey': API_KEY,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: 'url=' + encodeURIComponent(msg.url)
        });
        sendResponse({ status: 'new' });
        return;
      }
      const data = await res.json();
      const stats = data.data.attributes.last_analysis_stats;
      sendResponse({ status: 'ok', stats });
    })
    .catch((e) => {
      sendResponse({ status: 'error', message: e.message });
    });

    return true; // 비동기 응답 유지
  }
});
