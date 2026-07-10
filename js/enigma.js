/*
 * 簡化版 Enigma 密碼機
 *
 * 使用二戰德軍 Enigma I 的真實轉子接線與 B 型反射板。
 * 為了讓小朋友好理解，這裡省略了「插線板 (Plugboard)」與「環位設定 (Ringstellung)」，
 * 只保留最能表現機器精神的部分：三個會旋轉的轉子 + 一個反射板。
 */

const ROTOR_DEFS = [
  { name: 'I',   wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notch: 'Q' },
  { name: 'II',  wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notch: 'E' },
  { name: 'III', wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notch: 'V' }
];

const REFLECTOR_B = 'YRUHQSLDPXNGOKMIEBFZCWVJAT';

class Rotor {
  constructor(def) {
    this.name = def.name;
    this.forwardMap = [...def.wiring].map(c => ALPHABET.indexOf(c));
    this.backwardMap = [];
    this.forwardMap.forEach((v, i) => { this.backwardMap[v] = i; });
    this.notch = ALPHABET.indexOf(def.notch);
    this.pos = 0;
  }
  atNotch() { return this.pos === this.notch; }
  step() { this.pos = (this.pos + 1) % 26; }
  forward(i) { return (this.forwardMap[(i + this.pos) % 26] - this.pos + 26) % 26; }
  backward(i) { return (this.backwardMap[(i + this.pos) % 26] - this.pos + 26) % 26; }
}

class Enigma {
  /* order: 三個轉子的編號 [左, 中, 右]，例如 [0,1,2] 代表 I II III
     positions: 三個轉子的起始位置 [左, 中, 右]，0 代表 A */
  constructor(order = [0, 1, 2], positions = [0, 0, 0]) {
    this.configure(order, positions);
  }

  configure(order, positions) {
    this.order = order.slice();
    this.rotors = order.map(i => new Rotor(ROTOR_DEFS[i]));
    this.startPositions = positions.slice();
    this.setPositions(positions);
  }

  setPositions(positions) {
    positions.forEach((p, i) => { this.rotors[i].pos = ((p % 26) + 26) % 26; });
    this.startPositions = positions.slice();
  }

  getPositions() { return this.rotors.map(r => r.pos); }

  /* 回到起始位置，讓同樣的設定可以重來一次 */
  reset() { this.startPositions.forEach((p, i) => { this.rotors[i].pos = p; }); }

  /*
   * 轉子推進。右轉子每按一鍵就轉一格；當它轉過缺口時會帶動中轉子。
   * 中轉子停在缺口上時，下一次按鍵它自己也會再轉一格 —— 這就是有名的「雙重推進」。
   */
  step() {
    const [left, middle, right] = this.rotors;
    if (middle.atNotch()) {
      middle.step();
      left.step();
    } else if (right.atNotch()) {
      middle.step();
    }
    right.step();
  }

  /* 加密一個字母。電流：鍵盤 → 右 → 中 → 左 → 反射板 → 左 → 中 → 右 → 燈泡 */
  encryptChar(ch) {
    const start = ALPHABET.indexOf((ch || '').toUpperCase());
    if (start < 0) return null;

    this.step();
    const [left, middle, right] = this.rotors;

    let i = right.forward(start);
    i = middle.forward(i);
    i = left.forward(i);
    i = ALPHABET.indexOf(REFLECTOR_B[i]);
    i = left.backward(i);
    i = middle.backward(i);
    i = right.backward(i);

    return ALPHABET[i];
  }

  encrypt(text) {
    return normalize(text).split('').map(c => this.encryptChar(c)).join('');
  }
}

/* 一次性計算：用指定設定加密一段文字，不影響任何現有的機器 */
function enigmaProcess(order, positions, text) {
  return new Enigma(order, positions).encrypt(text);
}

/* 位置陣列 [0,1,2] → 'ABC' */
function posToLetters(positions) {
  return positions.map(p => ALPHABET[p]).join('');
}
