/* 字母頻率長條圖：實心長條是這段文字的頻率，虛線是英文的標準頻率 */

function createFreqChart(container) {
  container.innerHTML = '';
  container.className = 'freq-chart';

  const bars = [];
  const MAX = 14; /* 縱軸上限 (%)，E 大約是 12.7% */

  for (let i = 0; i < 26; i++) {
    const col = document.createElement('div');
    col.className = 'freq-col';

    const track = document.createElement('div');
    track.className = 'freq-track';

    const bar = document.createElement('div');
    bar.className = 'freq-bar';

    /* 英文標準頻率的參考刻度 */
    const ref = document.createElement('div');
    ref.className = 'freq-ref';
    ref.style.bottom = `${Math.min(ENGLISH_FREQ[i] / MAX, 1) * 100}%`;

    const label = document.createElement('span');
    label.className = 'freq-label';
    label.textContent = ALPHABET[i];

    track.append(bar, ref);
    col.append(track, label);
    container.appendChild(col);
    bars.push({ bar, col });
  }

  function update(text) {
    const freq = letterFreq(text);
    const peak = Math.max(...freq);
    bars.forEach(({ bar, col }, i) => {
      bar.style.height = `${Math.min(freq[i] / MAX, 1) * 100}%`;
      /* 讓最高的那根長條發亮，孩子一眼就能找到「這段文字裡的 E」 */
      col.classList.toggle('is-peak', peak > 0 && freq[i] === peak);
      /* 貼近英文標準頻率的長條會變綠，對齊時整張圖會一起變色 */
      const close = Math.abs(freq[i] - ENGLISH_FREQ[i]) < 1.6;
      col.classList.toggle('is-matched', close);
    });
  }

  return { update };
}

/*
 * 密文與英文的相似度，換算成 0~100 的分數。
 * 分母用「正確英文文章」的自我相似度當滿分基準。
 */
const PERFECT_FIT = ENGLISH_FREQ.reduce((s, v) => s + v * v, 0);

function matchScore(text) {
  if (!normalize(text)) return 0;
  return Math.max(0, Math.min(100, Math.round((fitness(text) / PERFECT_FIT) * 100)));
}
