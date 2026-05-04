const urlInput = document.getElementById('urlInput');
const checkBtn = document.getElementById('checkBtn');
const result = document.getElementById('result');

// 블랙리스트 (사회공학기법 등 VirusTotal이 못 잡는 사이트)
const BLACKLIST = [
  'jennymodd.com'
];

function showResult(type, icon, title, detail) {
  result.className = 'result ' + type;
  result.innerHTML =
    '<div class="result-icon">' + icon + '</div>' +
    '<div class="result-title">' + title + '</div>' +
    '<div class="result-detail">' + detail + '</div>';
}

function checkURL() {
  const url = urlInput.value.trim();
  if (!url) return;

  // 블랙리스트 먼저 확인
  const isBlacklisted = BLACKLIST.some(domain => url.includes(domain));
  if (isBlacklisted) {
    showResult('danger', '🚨', '위험! 해킹사이트',
      '사회공학적 기법을 사용하는 것으로 확인된 사이트예요. 절대 접속하지 마세요.');
    return;
  }

  checkBtn.disabled = true;
  result.className = 'result loading';
  result.innerHTML = '⏳ 검사 중...';

  chrome.runtime.sendMessage({ type: 'CHECK_URL', url: url }, (res) => {
    if (chrome.runtime.lastError || !res) {
      showResult('warning', '❌', '검사 실패', '오류가 발생했어요. 다시 시도해주세요.');
      checkBtn.disabled = false;
      return;
    }

    if (res.status === 'new') {
      showResult('warning', '⏳', '분석 요청됨', '처음 검사하는 URL이에요. 잠시 후 다시 검사해주세요.');
    } else if (res.status === 'error') {
      showResult('warning', '❌', '검사 실패', '네트워크 오류가 발생했어요. 다시 시도해주세요.');
    } else if (res.status === 'ok') {
      const stats = res.stats;
      const malicious = stats.malicious || 0;
      const suspicious = stats.suspicious || 0;
      const total = Object.values(stats).reduce((a, b) => a + b, 0);

      if (malicious >= 3) {
        showResult('danger', '🚨', '위험! 피싱사이트 가능성 높음',
          total + '개 엔진 중 <span style="color:#f87171">' + malicious + '개</span>가 악성으로 탐지했어요.');
      } else if (malicious >= 1 || suspicious >= 2) {
        showResult('warning', '⚠️', '주의! 의심스러운 사이트',
          total + '개 엔진 중 <span style="color:#fbbf24">' + (malicious + suspicious) + '개</span>가 의심스럽다고 판단했어요.');
      } else {
        showResult('safe', '✅', '안전한 사이트',
          '<span>' + total + '개</span> 엔진 모두 안전하다고 판단했어요.');
      }
    }

    checkBtn.disabled = false;
  });
}

checkBtn.addEventListener('click', checkURL);
urlInput.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') checkURL();
});
