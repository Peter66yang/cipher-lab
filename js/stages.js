/* 所有關卡的內容與互動邏輯 */

function el(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild;
}

/*
 * 任務面板：一個題目、一個輸入框、一顆檢查按鈕。
 * validate(value) 回傳 true 就算過關。
 */
function taskPanel(root, api, config) {
  const panel = el(`
    <section class="task">
      <h3 class="task-title">🎯 任務</h3>
      <p class="task-question">${config.question}</p>
      <div class="task-input">
        <input type="text" class="answer" placeholder="${config.placeholder || '在這裡作答'}"
               autocomplete="off" autocapitalize="characters" spellcheck="false"
               ${config.numeric ? 'inputmode="numeric"' : ''}>
        <button class="btn btn--primary check">檢查</button>
      </div>
      <p class="task-feedback" role="status"></p>
      ${config.hint ? `<details class="hint"><summary>需要提示嗎？</summary><p>${config.hint}</p></details>` : ''}
    </section>
  `);

  const input = panel.querySelector('.answer');
  const feedback = panel.querySelector('.task-feedback');
  const button = panel.querySelector('.check');

  function submit() {
    const value = input.value.trim();
    if (!value) return;

    if (config.validate(value)) {
      panel.classList.add('is-solved');
      feedback.textContent = config.success || '答對了！你可以進入下一關。';
      feedback.className = 'task-feedback is-correct';
      input.disabled = true;
      button.disabled = true;
      api.complete();
    } else {
      panel.classList.remove('is-solved');
      feedback.textContent = config.failure || '還不對喔，再檢查一次。';
      feedback.className = 'task-feedback is-wrong';
      input.select();
    }
  }

  button.addEventListener('click', submit);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });

  root.appendChild(panel);
  return { panel, input, feedback };
}

/* 把答案統一成「只有大寫字母」再比對，這樣空格和標點就不影響對錯 */
const sameLetters = (a, b) => normalize(a) === normalize(b);

/* ------------------------------------------------------------------ */

const CH2_ARTICLE = 'THE ENIGMA MACHINE WAS USED BY THE GERMAN ARMY TO SEND SECRET MESSAGES DURING THE SECOND WORLD WAR';
const CH2_SHIFT = 11;
const CH2_CIPHER = caesarEncrypt(CH2_ARTICLE, CH2_SHIFT);

const CH3_ENCRYPT_PLAIN = 'ENIGMA';
const CH3_ENCRYPT_ORDER = [0, 1, 2];
const CH3_ENCRYPT_POS = [0, 0, 0];
const CH3_ENCRYPT_CIPHER = enigmaProcess(CH3_ENCRYPT_ORDER, CH3_ENCRYPT_POS, CH3_ENCRYPT_PLAIN);

const CH3_DECRYPT_PLAIN = 'MEETMEATTHEMUSEUM';
const CH3_DECRYPT_ORDER = [1, 0, 2];          /* II  I  III */
const CH3_DECRYPT_POS = [10, 11, 12];         /* K   L  M   */
const CH3_DECRYPT_CIPHER = enigmaProcess(CH3_DECRYPT_ORDER, CH3_DECRYPT_POS, CH3_DECRYPT_PLAIN);

/* ------------------------------------------------------------------ */

const STAGES = [

  /* ============ 第一章：凱撒的秘密 ============ */
  {
    id: 'c1-intro', chapter: 1, title: '兩千年前的秘密',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>兩千多年前，羅馬將軍<strong>凱撒</strong>要送信給前線的軍隊。他很擔心信被敵人攔截，於是想到一個聰明的辦法。</p>
          <p>他把信裡的每一個字母，都往後推<strong>固定的格數</strong>。</p>
          <div class="demo-strip">
            <div class="demo-row"><span class="demo-tag">明文</span><span class="demo-letters">A B C D E</span></div>
            <div class="demo-arrow">往後推 3 格 ↓</div>
            <div class="demo-row"><span class="demo-tag demo-tag--cipher">密文</span><span class="demo-letters">D E F G H</span></div>
          </div>
          <p>所以 <code>CAT</code> 會變成 <code>FDW</code>。看起來像亂碼，但是只要知道「往後推 3 格」這個秘密，就能把它變回來。</p>
          <p>這個「往後推幾格」的數字，我們叫做<strong>金鑰</strong>。凱撒和他的將軍們事先約定好金鑰，敵人就算搶到信也看不懂。</p>
          <p class="callout">🔑 <strong>金鑰</strong>就是打開密碼的鑰匙。加密和解密的人必須知道同一把鑰匙。</p>
        </div>
      `));
      api.complete();
    }
  },

  {
    id: 'c1-wheel', chapter: 1, title: '密碼轉盤',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>手算很麻煩，所以古人做了一個<strong>密碼轉盤</strong>。</p>
          <p>外圈是明文，內圈是密文。轉動內圈，就換了一把金鑰。用手指轉轉看，或按下面的按鈕。</p>
        </div>
      `));

      const wheelBox = el('<div class="wheel-box"></div>');
      root.appendChild(wheelBox);

      const preview = el(`
        <div class="wheel-preview">
          <div class="preview-row"><span class="demo-tag">HELLO</span></div>
          <div class="preview-row"><span class="demo-tag demo-tag--cipher preview-out">HELLO</span></div>
        </div>
      `);
      root.appendChild(preview);
      const out = preview.querySelector('.preview-out');

      createCipherWheel(wheelBox, {
        shift: 0,
        onChange: shift => { out.textContent = caesarEncrypt('HELLO', shift); }
      });

      taskPanel(root, api, {
        question: '把轉盤轉到<strong>位移 3</strong>，然後告訴我 <code>HELLO</code> 加密後長什麼樣子？',
        placeholder: '五個字母',
        validate: v => sameLetters(v, caesarEncrypt('HELLO', 3)),
        hint: '轉盤上找到外圈的 H，看看它正下方的內圈是哪個字母。',
        success: '沒錯，HELLO 變成了 KHOOR。'
      });
    }
  },

  {
    id: 'c1-encrypt', chapter: 1, title: '換你來加密',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>你在<strong>倫敦科學博物館</strong>看到了那台神秘的機器，想把這個地點偷偷告訴朋友。</p>
          <p>你們約定好的金鑰是 <strong>5</strong>。</p>
        </div>
      `));

      const wheelBox = el('<div class="wheel-box"></div>');
      root.appendChild(wheelBox);
      const wheel = createCipherWheel(wheelBox, { shift: 5 });

      taskPanel(root, api, {
        question: `用位移 <strong>5</strong> 加密 <code>MUSEUM</code>（博物館）。`,
        placeholder: '六個字母',
        validate: v => sameLetters(v, caesarEncrypt('MUSEUM', 5)),
        hint: 'M 往後推 5 格是 R。一個字母一個字母慢慢來，不要急。',
        success: '完美！MUSEUM 加密後是 RZXJZR。'
      });

      wheel.setShift(5);
    }
  },

  {
    id: 'c1-decrypt', chapter: 1, title: '收到一封密信',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>你的朋友傳來一封密信。信上只有三個奇怪的字：</p>
          <div class="cipher-display">WKH VSB</div>
          <p>他偷偷告訴你，這次的金鑰是 <strong>3</strong>。</p>
          <p class="callout">💡 加密是「往後推」，那解密要往哪邊推呢？</p>
        </div>
      `));

      const wheelBox = el('<div class="wheel-box"></div>');
      root.appendChild(wheelBox);
      createCipherWheel(wheelBox, { shift: 3 });

      taskPanel(root, api, {
        question: '這封信在說什麼？（英文，三個字）',
        placeholder: '例如 THE CAT',
        validate: v => sameLetters(v, 'THESPY'),
        hint: '解密要<strong>往前</strong>推 3 格。在轉盤上先找到內圈的 W，再看它對應到外圈的哪個字母。',
        success: '答對了 —— THE SPY，間諜。'
      });
    }
  },

  {
    id: 'c1-brute', chapter: 1, title: '沒有金鑰怎麼辦',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>糟糕！你攔截到敵人的一封密信，但是<strong>你不知道金鑰</strong>。</p>
          <div class="cipher-display">THAO PZ MBU</div>
          <p>沒關係。凱撒密碼的金鑰只能是 0 到 25，總共<strong>只有 26 種可能</strong>。</p>
          <p>那就……全部都試一遍吧！下面列出了 26 種答案，找出唯一一個看得懂的英文句子。</p>
        </div>
      `));

      const cipher = 'THAO PZ MBU';
      const list = el('<div class="brute-list"></div>');
      for (let s = 0; s < 26; s++) {
        const row = el(`
          <div class="brute-row">
            <span class="brute-key">位移 ${String(s).padStart(2, ' ')}</span>
            <span class="brute-text">${caesarDecrypt(cipher, s)}</span>
          </div>
        `);
        list.appendChild(row);
      }
      root.appendChild(list);

      taskPanel(root, api, {
        question: '正確的金鑰是幾號？',
        placeholder: '輸入 0 到 25 的數字',
        numeric: true,
        validate: v => Number(v) === 7,
        hint: '從上往下慢慢看，只有一行是「MATH IS FUN」。它在位移幾號？',
        success: '找到了！金鑰是 7，訊息是 MATH IS FUN。'
      });

      root.appendChild(el(`
        <p class="callout callout--warn">
          ⚠️ 你剛剛做的事情叫做<strong>暴力破解</strong> —— 把所有鑰匙都試一遍。
          凱撒密碼只有 26 把鑰匙，實在太少了。這代表它其實<strong>一點都不安全</strong>。
        </p>
      `));
    }
  },

  /* ============ 第二章：破解者的眼睛 ============ */
  {
    id: 'c2-intro', chapter: 2, title: '字母也有個性',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>如果密信很長，一封一封試 26 次很累。有沒有更聰明的方法？</p>
          <p>有的。秘密藏在一個地方：<strong>英文字母出現的次數並不平均</strong>。</p>
          <p>隨便找一本英文書數一數，你會發現 <code>E</code> 出現得最多，大約每 8 個字母就有 1 個是 E。而 <code>Z</code>、<code>Q</code> 幾乎看不到。</p>
        </div>
      `));

      const chartBox = el('<div class="chart-box"><div class="chart-title">英文字母的標準頻率</div><div class="chart"></div></div>');
      root.appendChild(chartBox);
      const chart = createFreqChart(chartBox.querySelector('.chart'));
      chart.update(CH2_ARTICLE);

      root.appendChild(el(`
        <div class="prose">
          <p>關鍵來了：凱撒密碼只是把字母<strong>整排推過去</strong>。E 被推成了別的字母，但它<strong>還是出現最多次</strong>！</p>
          <p class="callout">🔍 所以只要找出密文裡出現最多次的字母，它<strong>八成就是 E 變的</strong>。倒推回去，金鑰就出來了。這招叫做<strong>頻率分析</strong>。</p>
        </div>
      `));
      api.complete();
    }
  },

  {
    id: 'c2-crack', chapter: 2, title: '當一次破解者',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>這是一封攔截到的長密信，金鑰不明。</p>
          <div class="cipher-display cipher-display--small">${CH2_CIPHER}</div>
          <p>拉動下面的滑桿改變位移量。長條圖是<strong>解出來的文字</strong>的字母頻率，虛線是<strong>英文的標準頻率</strong>。</p>
          <p>當兩者對齊、長條變綠、分數衝高的時候，你就找到金鑰了。</p>
        </div>
      `));

      const lab = el(`
        <div class="crack-lab">
          <div class="crack-controls">
            <label class="crack-label">位移量 <strong class="crack-shift">0</strong></label>
            <input type="range" class="slider" min="0" max="25" value="0" step="1">
            <div class="score">吻合度 <strong class="score-value">0</strong> 分</div>
          </div>
          <div class="chart"></div>
          <div class="crack-output">
            <span class="tape-label">解出來的文字</span>
            <output class="crack-text"></output>
          </div>
        </div>
      `);
      root.appendChild(lab);

      const chart = createFreqChart(lab.querySelector('.chart'));
      const slider = lab.querySelector('.slider');
      const shiftLabel = lab.querySelector('.crack-shift');
      const scoreValue = lab.querySelector('.score-value');
      const outText = lab.querySelector('.crack-text');
      const scoreBox = lab.querySelector('.score');

      function update() {
        const shift = Number(slider.value);
        const plain = caesarDecrypt(CH2_CIPHER, shift);
        const score = matchScore(plain);
        shiftLabel.textContent = shift;
        scoreValue.textContent = score;
        outText.textContent = plain;
        chart.update(plain);
        scoreBox.classList.toggle('is-hot', score >= 90);
      }

      slider.addEventListener('input', update);
      update();

      taskPanel(root, api, {
        question: '這封信用的金鑰是幾號？',
        placeholder: '輸入 0 到 25 的數字',
        numeric: true,
        validate: v => Number(v) === CH2_SHIFT,
        hint: '慢慢拉滑桿，注意「吻合度」什麼時候衝到 90 分以上，而且下面的文字讀得懂。',
        success: '破解成功！這封信在講 Enigma 密碼機 —— 也就是你在博物館看到的那一台。'
      });
    }
  },

  /* ============ 第三章：Enigma 的轉子 ============ */
  {
    id: 'c3-intro', chapter: 3, title: '會自己轉的轉盤',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>凱撒密碼被破解，是因為<strong>整封信從頭到尾都用同一把鑰匙</strong>。E 永遠變成同一個字母，破綻就露出來了。</p>
          <p>那……如果<strong>每按一個字母，轉盤就自己轉一格</strong>呢？</p>
          <p>第一個 E 變成 X，第二個 E 變成 P，第三個 E 變成 T……頻率分析就完全失效了！</p>
          <p>一百年前的德國工程師就是這樣想的。他們做出了 <strong>Enigma 密碼機</strong>。</p>
          <div class="prose-figure">
            <div class="figure-caption">電流跑一趟的路線</div>
            <div class="flow">
              <span class="flow-node">按下鍵盤</span><span class="flow-arrow">→</span>
              <span class="flow-node">右轉子</span><span class="flow-arrow">→</span>
              <span class="flow-node">中轉子</span><span class="flow-arrow">→</span>
              <span class="flow-node">左轉子</span><span class="flow-arrow">→</span>
              <span class="flow-node flow-node--reflect">反射板</span>
            </div>
            <div class="flow flow--back">
              <span class="flow-node flow-node--lamp">燈泡亮起</span><span class="flow-arrow">←</span>
              <span class="flow-node">右轉子</span><span class="flow-arrow">←</span>
              <span class="flow-node">中轉子</span><span class="flow-arrow">←</span>
              <span class="flow-node">左轉子</span><span class="flow-arrow">←</span>
            </div>
          </div>
          <p>裡面有三個會旋轉的<strong>轉子</strong>。每按一次鍵，右邊的轉子就轉一格；轉滿一圈，會推動中間的轉子；中間轉滿一圈，再推動左邊的 —— 就像時鐘的秒針、分針、時針。</p>
          <p class="callout">🔑 這台機器的金鑰，就是<strong>三個轉子的起始位置</strong>。收信的人必須把轉子轉到<strong>一模一樣</strong>的位置，才解得開。</p>
        </div>
      `));
      api.complete();
    }
  },

  {
    id: 'c3-machine', chapter: 3, title: '這就是那台機器',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>這就是你在博物館看到的機器。按下鍵盤上的字母，上面的燈泡就會亮起 —— 亮起來的那個字母，就是加密後的結果。</p>
          <p>試試看：<strong>連續按五次 A</strong>，盯著燈泡看。</p>
        </div>
      `));

      const machineBox = el('<div class="machine-box"></div>');
      root.appendChild(machineBox);

      const observation = el(`
        <div class="observation">
          <div class="obs-title">你按 A 得到的結果</div>
          <div class="obs-lamps"></div>
          <p class="obs-note">連按五次 A，看看會發生什麼事。</p>
        </div>
      `);
      root.appendChild(observation);

      const obsLamps = observation.querySelector('.obs-lamps');
      const obsNote = observation.querySelector('.obs-note');
      const results = [];
      let solved = false;

      createMachine(machineBox, {
        order: [0, 1, 2],
        positions: [0, 0, 0],
        onKey({ plain, cipher }) {
          if (plain !== 'A' || solved) return;
          results.push(cipher);
          obsLamps.appendChild(el(`<span class="obs-lamp">${cipher}</span>`));

          if (results.length >= 5) {
            const distinct = new Set(results).size;
            if (distinct >= 3) {
              solved = true;
              obsNote.innerHTML = `你按了五次<strong>同一個鍵</strong>，卻亮起了 <strong>${distinct}</strong> 個不同的燈泡！`;
              obsNote.classList.add('is-correct');
              api.complete();
            }
          }
        }
      });

      root.appendChild(el(`
        <div class="prose">
          <p class="callout">
            🎡 每按一次鍵，轉子就轉一格，整台機器的線路就完全變了樣。
            這代表<strong>同一個字母，每次加密的結果都不一樣</strong>。頻率分析在這裡完全派不上用場。
          </p>
          <p>看看螢幕上方的三個小窗口 —— 每按一次鍵，右邊那個字母就往前跳一格。那就是轉子在轉動。</p>
        </div>
      `));
    }
  },

  {
    id: 'c3-encrypt', chapter: 3, title: '發出你的第一封電報',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>現在你是通訊兵。今天的機器設定是：</p>
          <div class="settings-card">
            <div class="setting"><span class="setting-label">轉子順序</span><span class="setting-value">I &nbsp; II &nbsp; III</span></div>
            <div class="setting"><span class="setting-label">起始位置</span><span class="setting-value">A &nbsp; A &nbsp; A</span></div>
          </div>
          <p>機器已經幫你設定好了。請把 <code>ENIGMA</code> 這個字打進去，然後把<strong>輸出</strong>抄下來。</p>
        </div>
      `));

      const machineBox = el('<div class="machine-box"></div>');
      root.appendChild(machineBox);
      createMachine(machineBox, { order: CH3_ENCRYPT_ORDER, positions: CH3_ENCRYPT_POS });

      taskPanel(root, api, {
        question: `用這台機器加密 <code>ENIGMA</code>，密文是什麼？`,
        placeholder: '六個字母',
        validate: v => sameLetters(v, CH3_ENCRYPT_CIPHER),
        hint: '如果你不小心多按了幾個鍵，轉子就跑掉了。按「回到起始位置」再重打一次。',
        success: `正確！ENIGMA 加密後是 ${CH3_ENCRYPT_CIPHER}。`
      });

      root.appendChild(el(`
        <p class="callout callout--warn">
          ⚠️ 打錯字不能像電腦一樣backspace。轉子已經轉過去了，只能<strong>回到起始位置重打</strong>。
          真正的通訊兵也是這樣工作的。
        </p>
      `));
    }
  },

  {
    id: 'c3-decrypt', chapter: 3, title: '解開最後的密電',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>總部發來一封緊急密電：</p>
          <div class="cipher-display">${group5(CH3_DECRYPT_CIPHER)}</div>
          <p>密碼本上寫著今天的設定：</p>
          <div class="settings-card">
            <div class="setting"><span class="setting-label">轉子順序</span><span class="setting-value">II &nbsp; I &nbsp; III</span></div>
            <div class="setting"><span class="setting-label">起始位置</span><span class="setting-value">K &nbsp; L &nbsp; M</span></div>
          </div>
          <p>機器現在是<strong>錯誤</strong>的設定，要先把它調對。點轉子上方的<strong>名字</strong>可以更換轉子；點中間的<strong>小窗口</strong>可以直接挑字母。</p>
          <p class="callout">🔁 Enigma 有一個神奇的特性：<strong>加密和解密是同一個動作</strong>。只要設定一樣，把密文打進去，出來的就是明文。</p>
        </div>
      `));

      const machineBox = el('<div class="machine-box"></div>');
      root.appendChild(machineBox);
      createMachine(machineBox, { order: [0, 1, 2], positions: [0, 0, 0] });

      taskPanel(root, api, {
        question: '這封密電在說什麼？（英文，把字連在一起寫也可以）',
        placeholder: '解出來的英文',
        validate: v => sameLetters(v, CH3_DECRYPT_PLAIN),
        hint: '先點左邊轉子的名字，把它換成 II（中間會自動變成 I）。再點三個小窗口，分別選 K、L、M。全部設定好，才開始打密文。',
        success: '解開了 —— MEET ME AT THE MUSEUM，博物館見。'
      });
    }
  },

  {
    id: 'c3-finale', chapter: 3, title: '後來呢？',
    render(root, api) {
      root.appendChild(el(`
        <div class="prose">
          <p>德軍相信 Enigma <strong>永遠不可能被破解</strong>。它有一千萬兆種設定 —— 就算全世界的人一起試，試到太陽熄滅也試不完。</p>
          <p>但是它被破解了。</p>
          <p>在英國一個叫做 <strong>布萊切利園</strong> 的地方，一群數學家日夜工作。其中一位年輕人叫做 <strong>艾倫・圖靈</strong>。</p>
          <p>他們沒有硬試一千萬兆種可能，而是找到了機器的<strong>破綻</strong>：</p>
          <div class="weakness-card">
            <div class="weakness-title">Enigma 最大的弱點</div>
            <p>因為電流一定要經過<strong>反射板</strong>再折回來，所以<strong>任何一個字母，永遠不會加密成它自己</strong>。</p>
            <p class="weakness-demo">A 永遠不會變成 A。你可以回去試試看，一次也不會發生。</p>
          </div>
          <p>聽起來只是個小毛病，對吧？但圖靈就是靠這個小毛病，加上一台他設計的機器，把可能性一層一層刪掉，最後找出了每天的金鑰。</p>
          <p>歷史學家認為，破解 Enigma 讓第二次世界大戰<strong>提早了大約兩年結束</strong>，救了幾百萬人的性命。</p>
          <p class="callout callout--gold">
            🏆 你完成了整趟旅程。從兩千年前的凱撒轉盤，到頻率分析，再到會旋轉的 Enigma。
          </p>
          <div class="prose">
            <h3>再想想看</h3>
            <ul>
              <li>如果 Enigma 的設計者知道「字母不會變成自己」是個弱點，他們該怎麼修好它？</li>
              <li>你今天用的手機、你家的 Wi-Fi，其實每一秒都在加密。你覺得它們用的是哪一種方法？</li>
              <li>回到第三章的機器，自己設一組只有你和家人知道的轉子位置，寫一封密信吧。</li>
            </ul>
          </div>
        </div>
      `));

      root.appendChild(el(`
        <div class="task is-solved">
          <h3 class="task-title">🎡 自由玩耍</h3>
          <p class="task-question">這台機器現在完全屬於你了。想怎麼設定都可以。</p>
        </div>
      `));

      const machineBox = el('<div class="machine-box"></div>');
      root.appendChild(machineBox);
      createMachine(machineBox, { order: [0, 1, 2], positions: [0, 0, 0] });

      api.complete();
    }
  }
];

const CHAPTERS = [
  { number: 1, name: '凱撒的秘密', blurb: '兩千年前的加密術，只要一個轉盤。', icon: '🎡' },
  { number: 2, name: '破解者的眼睛', blurb: '字母會洩漏秘密。學會看穿它。', icon: '🔍' },
  { number: 3, name: 'Enigma 的轉子', blurb: '博物館裡那台會轉的機器。', icon: '⚙️' }
];
