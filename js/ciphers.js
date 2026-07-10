/* 凱撒密碼與字母頻率分析 */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/* 英文字母在一般文章中的出現頻率 (%)，用於頻率分析 */
const ENGLISH_FREQ = [
  8.17, 1.49, 2.78, 4.25, 12.70, 2.23, 2.02, 6.09, 6.97, 0.15,
  0.77, 4.03, 2.41, 6.75, 7.51, 1.93, 0.10, 5.99, 6.33, 9.06,
  2.76, 0.98, 2.36, 0.15, 1.97, 0.07
];

/* 只留下 A-Z 並轉大寫 */
function normalize(text) {
  return (text || '').toUpperCase().replace(/[^A-Z]/g, '');
}

/* 每五個字母一組，這是密碼電報的傳統寫法 */
function group5(text) {
  return normalize(text).replace(/(.{5})/g, '$1 ').trim();
}

function caesarShift(text, shift) {
  const s = ((shift % 26) + 26) % 26;
  return (text || '').toUpperCase().split('').map(ch => {
    const i = ALPHABET.indexOf(ch);
    return i < 0 ? ch : ALPHABET[(i + s) % 26];
  }).join('');
}

const caesarEncrypt = (text, shift) => caesarShift(text, shift);
const caesarDecrypt = (text, shift) => caesarShift(text, -shift);

/* 回傳 26 個數字，每個字母佔全部字母的百分比 */
function letterFreq(text) {
  const letters = normalize(text);
  const counts = new Array(26).fill(0);
  for (const ch of letters) counts[ALPHABET.indexOf(ch)]++;
  if (!letters.length) return counts;
  return counts.map(c => (c / letters.length) * 100);
}

/* 密文頻率與英文標準頻率的吻合程度，數值越大越像英文 */
function fitness(text) {
  const f = letterFreq(text);
  return f.reduce((sum, v, i) => sum + v * ENGLISH_FREQ[i], 0);
}
