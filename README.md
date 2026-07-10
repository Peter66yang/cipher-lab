# 密碼機實驗室

給國小高年級孩子的加密學習遊戲。從兩千年前的凱撒轉盤，到二戰的 Enigma 密碼機。

靈感來自倫敦科學博物館數學展廳裡那台 1934 年的三轉子 Enigma。

## 這個遊戲教什麼

三個章節，十二關，每一關都要動手做完才能進入下一關。

| 章節 | 內容 | 孩子學到什麼 |
|---|---|---|
| **1. 凱撒的秘密** | 密碼轉盤、加密、解密、暴力破解 | 什麼是金鑰；為什麼只有 26 把鑰匙不夠安全 |
| **2. 破解者的眼睛** | 字母頻率圖、互動式破解 | 統計可以看穿密碼；換位思考當破解者 |
| **3. Enigma 的轉子** | 真實的 Enigma 機器 | 為什麼會轉的轉子讓頻率分析失效；圖靈怎麼破解它 |

最後一關會告訴孩子：Enigma 的致命弱點是「任何字母都不會加密成它自己」，而這正是布萊切利園破解它的突破口。

## 加密邏輯是真的

第三章的機器不是模型，是**可運作的 Enigma**：

- 使用二戰德軍 Enigma I 的真實轉子接線（Rotor I、II、III）與 B 型反射板
- 完整實作了「雙重推進」（double-stepping）—— 這個細節連不少線上模擬器都做錯
- 通過密碼學界公認的測試向量：轉子 I-II-III、位置 AAA、輸入 `AAAAA` → 輸出 `BDZGO`

為了讓孩子好理解，省略了插線板（Plugboard）與環位設定（Ringstellung）。

改過加密程式後，跑一次回歸測試：

```bash
node test/cipher-tests.js
```

## 在自己電腦上打開

沒有編譯步驟，沒有相依套件。**直接用瀏覽器打開 `index.html` 就能玩。**

如果想模擬真實的網站環境（例如測試 PWA 安裝）：

```bash
npx serve .
```

## 部署到 GitHub Pages

1. 在 GitHub 上開一個新的 repository（例如 `cipher-lab`），可以是 Public 或 Private。

2. 在這個資料夾裡執行：

   ```bash
   git init
   git add .
   git commit -m "密碼機實驗室：初版"
   git branch -M main
   git remote add origin https://github.com/<你的帳號>/<repository 名稱>.git
   git push -u origin main
   ```

3. 到 GitHub 上這個 repository 的 **Settings → Pages**：
   - Source 選 **Deploy from a branch**
   - Branch 選 **main**，資料夾選 **/ (root)**
   - 按 Save

4. 等一兩分鐘，網址會出現在同一頁：
   `https://<你的帳號>.github.io/<repository 名稱>/`

> Private repository 需要 GitHub Pro 才能開 Pages。如果是免費帳號，把 repository 設成 Public。

### 手機／平板上像 App 一樣使用

用手機瀏覽器打開網址後：

- **iPhone / iPad**：Safari 的分享鈕 → 「加入主畫面」
- **Android**：Chrome 的選單 → 「安裝應用程式」或「加到主畫面」

之後從主畫面點開就是全螢幕，沒有網址列。

## 檔案結構

```
index.html               外殼
manifest.webmanifest     讓它可以被「加到主畫面」
icon.svg                 圖示
css/style.css            全部的樣式
js/
  ciphers.js             凱撒密碼、字母頻率
  enigma.js              Enigma 轉子與反射板（純邏輯，沒有畫面）
  wheel.js               可以用手指轉的密碼轉盤
  freqchart.js           字母頻率長條圖
  machine.js             Enigma 的鍵盤、燈泡、轉子窗
  stages.js              十二關的內容與答案
  app.js                 畫面切換、關卡解鎖、進度儲存
test/cipher-tests.js     加密邏輯的回歸測試
```

## 想改內容的話

所有題目、故事、答案都集中在 `js/stages.js`。

例如要換掉第三章解密關的訊息，改這幾行就好（密文會自動重新計算，不用手算）：

```js
const CH3_DECRYPT_PLAIN = 'MEETMEATTHEMUSEUM';
const CH3_DECRYPT_ORDER = [1, 0, 2];      // II  I  III
const CH3_DECRYPT_POS   = [10, 11, 12];   // K   L  M
```

## 隱私

進度存在瀏覽器自己的 localStorage 裡。不需要註冊、沒有後端、不蒐集任何資料。首頁最下方有「清除進度」。
