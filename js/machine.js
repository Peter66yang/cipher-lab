/* Enigma 機器的畫面：轉子窗、燈泡板、鍵盤 */

/* 真實 Enigma 使用德文鍵盤配置，不是我們熟悉的 QWERTY */
const KEY_ROWS = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'];

function createMachine(container, options = {}) {
  const onKey = options.onKey || (() => {});
  const startOrder = options.order || [0, 1, 2];
  const startPositions = options.positions || [0, 0, 0];

  const machine = new Enigma(startOrder, startPositions);
  let order = startOrder.slice();

  container.innerHTML = `
    <div class="machine">
      <div class="machine-rotors">
        ${[0, 1, 2].map(i => {
          const slotName = ['左', '中', '右'][i];
          return `
          <div class="rotor" data-slot="${i}">
            <button class="rotor-name" data-slot="${i}" aria-label="更換${slotName}轉子">I</button>
            <button class="rotor-step" data-slot="${i}" data-dir="1" aria-label="${slotName}轉子往前">▲</button>
            <div class="rotor-window">
              <span class="rotor-letter">A</span>
              <select class="rotor-picker" data-slot="${i}" aria-label="直接選擇${slotName}轉子的位置">
                ${[...ALPHABET].map(c => `<option value="${c}">${c}</option>`).join('')}
              </select>
            </div>
            <button class="rotor-step" data-slot="${i}" data-dir="-1" aria-label="${slotName}轉子往後">▼</button>
            <span class="rotor-slot-label">${slotName}</span>
          </div>`;
        }).join('')}
      </div>

      <div class="machine-lamps">
        ${KEY_ROWS.map(row => `
          <div class="lamp-row">
            ${[...row].map(ch => `<div class="lamp" data-lamp="${ch}">${ch}</div>`).join('')}
          </div>
        `).join('')}
      </div>

      <div class="machine-keys">
        ${KEY_ROWS.map(row => `
          <div class="key-row">
            ${[...row].map(ch => `<button class="key" data-key="${ch}">${ch}</button>`).join('')}
          </div>
        `).join('')}
      </div>

      <div class="machine-tape">
        <div class="tape-line">
          <span class="tape-label">輸入</span>
          <output class="tape-text" data-tape="in"></output>
        </div>
        <div class="tape-line tape-line--out">
          <span class="tape-label">輸出</span>
          <output class="tape-text" data-tape="out"></output>
        </div>
      </div>

      <div class="machine-actions">
        <button class="btn btn--ghost" data-action="reset">回到起始位置</button>
        <button class="btn btn--ghost" data-action="clear">清除紙帶</button>
      </div>
    </div>
  `;

  const rotorLetters = [...container.querySelectorAll('.rotor-letter')];
  const rotorNames = [...container.querySelectorAll('.rotor-name')];
  const rotorPickers = [...container.querySelectorAll('.rotor-picker')];
  const tapeIn = container.querySelector('[data-tape="in"]');
  const tapeOut = container.querySelector('[data-tape="out"]');

  let typedIn = '';
  let typedOut = '';

  function refreshRotors() {
    const positions = machine.getPositions();
    rotorLetters.forEach((el, i) => {
      const letter = ALPHABET[positions[i]];
      if (el.textContent !== letter) {
        el.textContent = letter;
        el.classList.remove('is-turning');
        void el.offsetWidth; /* 重新觸發動畫 */
        el.classList.add('is-turning');
      }
    });
    rotorNames.forEach((el, i) => { el.textContent = ROTOR_DEFS[order[i]].name; });
    rotorPickers.forEach((el, i) => { el.value = ALPHABET[positions[i]]; });
  }

  function refreshTape() {
    tapeIn.textContent = group5(typedIn) || '—';
    tapeOut.textContent = group5(typedOut) || '—';
  }

  let lampTimer = null;
  function lightLamp(letter) {
    container.querySelectorAll('.lamp.is-lit').forEach(l => l.classList.remove('is-lit'));
    const lamp = container.querySelector(`[data-lamp="${letter}"]`);
    if (!lamp) return;
    lamp.classList.add('is-lit');
    clearTimeout(lampTimer);
    lampTimer = setTimeout(() => lamp.classList.remove('is-lit'), 550);
  }

  function press(letter) {
    const cipher = machine.encryptChar(letter);
    if (!cipher) return;
    typedIn += letter;
    typedOut += cipher;
    lightLamp(cipher);
    refreshRotors();
    refreshTape();
    onKey({ plain: letter, cipher, input: typedIn, output: typedOut, machine });
  }

  container.querySelectorAll('.key').forEach(btn => {
    btn.addEventListener('click', () => press(btn.dataset.key));
  });

  /* 電腦上也能直接用實體鍵盤打字 */
  function handlePhysicalKey(evt) {
    if (!container.isConnected) {
      document.removeEventListener('keydown', handlePhysicalKey);
      return;
    }
    if (evt.metaKey || evt.ctrlKey || evt.altKey) return;
    /* evt.target 有可能是 document 而不是元素，document 沒有 matches() */
    if (evt.target instanceof Element && evt.target.matches('input, textarea, select')) return;
    const letter = evt.key.toUpperCase();
    if (!/^[A-Z]$/.test(letter)) return;
    const btn = container.querySelector(`[data-key="${letter}"]`);
    if (btn) {
      btn.classList.add('is-pressed');
      setTimeout(() => btn.classList.remove('is-pressed'), 120);
    }
    press(letter);
  }
  document.addEventListener('keydown', handlePhysicalKey);

  /* 手動轉動轉子 */
  container.querySelectorAll('.rotor-step').forEach(btn => {
    btn.addEventListener('click', () => {
      const slot = Number(btn.dataset.slot);
      const dir = Number(btn.dataset.dir);
      const positions = machine.getPositions();
      positions[slot] = (positions[slot] + dir + 26) % 26;
      machine.setPositions(positions);
      refreshRotors();
      if (options.onSettingsChange) options.onSettingsChange({ order, positions });
    });
  });

  /* 直接點轉子窗，跳出字母清單。要轉到 K 不必按十次箭頭 */
  rotorPickers.forEach(select => {
    select.addEventListener('change', () => {
      const slot = Number(select.dataset.slot);
      const positions = machine.getPositions();
      positions[slot] = ALPHABET.indexOf(select.value);
      machine.setPositions(positions);
      refreshRotors();
      if (options.onSettingsChange) options.onSettingsChange({ order, positions });
    });
  });

  /*
   * 點轉子名稱可以換裝不同的轉子。
   * 三個轉子剛好填滿三個插槽，所以不能「換成沒用到的那個」—— 那樣永遠找不到。
   * 正確的做法是跟目前拿著下一號轉子的插槽「對調」。
   */
  container.querySelectorAll('.rotor-name').forEach(btn => {
    btn.addEventListener('click', () => {
      if (options.lockRotorOrder) return;
      const slot = Number(btn.dataset.slot);
      const positions = machine.getPositions();

      const wanted = (order[slot] + 1) % ROTOR_DEFS.length;
      const other = order.indexOf(wanted);
      [order[slot], order[other]] = [order[other], order[slot]];

      machine.configure(order, positions);
      refreshRotors();
      if (options.onSettingsChange) options.onSettingsChange({ order, positions });
    });
  });

  container.querySelector('[data-action="reset"]').addEventListener('click', () => {
    machine.reset();
    refreshRotors();
  });

  container.querySelector('[data-action="clear"]').addEventListener('click', () => {
    typedIn = '';
    typedOut = '';
    refreshTape();
  });

  if (options.lockRotorOrder) {
    container.querySelectorAll('.rotor-name').forEach(b => b.classList.add('is-locked'));
  }

  refreshRotors();
  refreshTape();

  return {
    machine,
    getOutput: () => typedOut,
    getInput: () => typedIn,
    clearTape() { typedIn = ''; typedOut = ''; refreshTape(); },
    destroy() { document.removeEventListener('keydown', handlePhysicalKey); }
  };
}
