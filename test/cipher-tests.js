/*
 * 加密邏輯的回歸測試。改過 js/ciphers.js 或 js/enigma.js 之後跑一次：
 *
 *   node test/cipher-tests.js
 *
 * 這裡不測畫面，只測數學。Enigma 的測試向量是密碼學界公認的標準答案，
 * 如果這些通過了，代表這台機器的行為跟 1940 年代的真品一致。
 */

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const source = ['js/ciphers.js', 'js/enigma.js']
  .map(f => fs.readFileSync(path.join(root, f), 'utf8'))
  .join('\n');

const lib = new Function(`${source}
  return { ALPHABET, normalize, group5, caesarEncrypt, caesarDecrypt, letterFreq, fitness,
           Enigma, enigmaProcess, posToLetters };
`)();

let passed = 0, failed = 0;

function check(name, got, want) {
  if (got === want) {
    passed++;
    console.log(`  ✓  ${name}`);
  } else {
    failed++;
    console.log(`  ✗  ${name}\n       得到 ${got}\n       應該 ${want}`);
  }
}

console.log('\nEnigma —— 對照歷史測試向量');
check('轉子 I II III，位置 AAA，輸入 AAAAA',
  lib.enigmaProcess([0, 1, 2], [0, 0, 0], 'AAAAA'), 'BDZGO');
check('連按 26 次 A（會推動中轉子）',
  lib.enigmaProcess([0, 1, 2], [0, 0, 0], 'A'.repeat(26)), 'BDZGOWCXLTKSBTMCDLPBMUQOFX');

const plain = 'THEQUICKBROWNFOX';
const cipher = lib.enigmaProcess([1, 0, 2], [10, 11, 12], plain);
check('互反性：同樣設定加密兩次會回到原文',
  lib.enigmaProcess([1, 0, 2], [10, 11, 12], cipher), plain);

let selfMapped = 0;
for (let i = 0; i < 26; i++) {
  const machine = new lib.Enigma([0, 1, 2], [0, 0, 0]);
  if (machine.encryptChar(lib.ALPHABET[i]) === lib.ALPHABET[i]) selfMapped++;
}
check('沒有任何字母會加密成自己（圖靈就是靠這個弱點破解的）', String(selfMapped), '0');

console.log('\nEnigma —— 轉子推進');
const stepper = new lib.Enigma([0, 1, 2], [0, 3, 21]);  // 左 A，中 D，右 V（缺口）
stepper.encryptChar('A');
check('右轉子經過缺口，推動中轉子', lib.posToLetters(stepper.getPositions()), 'AEW');
stepper.encryptChar('A');
check('中轉子停在缺口上，自己再轉一格並帶動左轉子（雙重推進）',
  lib.posToLetters(stepper.getPositions()), 'BFX');

const resettable = new lib.Enigma([0, 1, 2], [5, 5, 5]);
const firstRun = resettable.encrypt('HELLOWORLD');
resettable.reset();
check('reset() 之後可以重現一模一樣的密文', resettable.encrypt('HELLOWORLD'), firstRun);

console.log('\n凱撒密碼');
check('位移 7', lib.caesarEncrypt('MATH IS FUN', 7), 'THAO PZ MBU');
check('空格與標點保持原樣', lib.caesarEncrypt('AB CD', 1), 'BC DE');
check('Z 會繞回 A', lib.caesarEncrypt('XYZ', 3), 'ABC');
check('加密再解密回到原文', lib.caesarDecrypt(lib.caesarEncrypt('MUSEUM', 3), 3), 'MUSEUM');
check('負的位移量', lib.caesarEncrypt('ABC', -1), 'ZAB');

console.log('\n工具函式');
check('normalize 去掉標點與空白', lib.normalize('The Spy!'), 'THESPY');
check('group5 每五個字母一組', lib.group5('THESECRETISSAFE'), 'THESE CRETI SSAFE');
check('頻率加總是 100%', lib.letterFreq('HELLO WORLD').reduce((a, b) => a + b, 0).toFixed(4), '100.0000');

console.log('\n頻率分析真的找得出金鑰嗎');
const article = 'THE ENIGMA MACHINE WAS USED BY THE GERMAN ARMY TO SEND SECRET MESSAGES DURING THE SECOND WORLD WAR';
const secret = lib.caesarEncrypt(article, 11);
let best = 0, bestScore = -1;
for (let s = 0; s < 26; s++) {
  const score = lib.fitness(lib.caesarDecrypt(secret, s));
  if (score > bestScore) { bestScore = score; best = s; }
}
check('從密文自動找回位移量 11', String(best), '11');

console.log(`\n${passed} 項通過，${failed} 項失敗\n`);
process.exit(failed ? 1 : 0);
