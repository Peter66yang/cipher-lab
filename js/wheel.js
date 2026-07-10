/* 凱撒密碼轉盤：外圈是明文，內圈是密文，轉動內圈就改變位移量 */

const STEP_DEG = 360 / 26;

function createCipherWheel(container, options = {}) {
  let shift = options.shift || 0;
  const onChange = options.onChange || (() => {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const CX = 100, CY = 100;

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('class', 'wheel');

  function ring(radius, cls) {
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', CX); c.setAttribute('cy', CY);
    c.setAttribute('r', radius); c.setAttribute('class', cls);
    return c;
  }

  function letterRing(radius, cls) {
    const g = document.createElementNS(SVG_NS, 'g');
    for (let i = 0; i < 26; i++) {
      const t = document.createElementNS(SVG_NS, 'text');
      const angle = i * STEP_DEG;
      t.setAttribute('x', CX);
      t.setAttribute('y', CY - radius);
      t.setAttribute('transform', `rotate(${angle} ${CX} ${CY})`);
      t.setAttribute('class', cls);
      t.setAttribute('data-letter-index', i);
      t.textContent = ALPHABET[i];
      g.appendChild(t);
    }
    return g;
  }

  svg.appendChild(ring(94, 'wheel-rim'));
  svg.appendChild(ring(74, 'wheel-rim wheel-rim--inner'));
  /* 外圈字母縮到半徑 81，才不會被頂端的指針蓋住 —— A 正好在指針正下方 */
  svg.appendChild(letterRing(81, 'wheel-letter wheel-letter--outer'));

  const innerDisc = document.createElementNS(SVG_NS, 'g');
  innerDisc.setAttribute('class', 'wheel-disc');
  innerDisc.appendChild(ring(66, 'wheel-face'));
  innerDisc.appendChild(letterRing(62, 'wheel-letter wheel-letter--inner'));
  svg.appendChild(innerDisc);

  const hub = document.createElementNS(SVG_NS, 'circle');
  hub.setAttribute('cx', CX); hub.setAttribute('cy', CY);
  hub.setAttribute('r', 20); hub.setAttribute('class', 'wheel-hub');
  svg.appendChild(hub);

  const hubText = document.createElementNS(SVG_NS, 'text');
  hubText.setAttribute('x', CX); hubText.setAttribute('y', CY);
  hubText.setAttribute('class', 'wheel-hub-text');
  svg.appendChild(hubText);

  /* 頂端的指針，標示「對齊看這裡」 */
  const marker = document.createElementNS(SVG_NS, 'path');
  marker.setAttribute('d', 'M 100 3 L 105.5 12 L 94.5 12 Z');
  marker.setAttribute('class', 'wheel-marker');
  svg.appendChild(marker);

  container.innerHTML = '';
  container.appendChild(svg);

  const controls = document.createElement('div');
  controls.className = 'wheel-controls';
  controls.innerHTML = `
    <button class="round-btn" data-dir="-1" aria-label="位移減一">−</button>
    <div class="wheel-readout">
      <span class="wheel-readout-label">位移量</span>
      <strong class="wheel-readout-value">0</strong>
    </div>
    <button class="round-btn" data-dir="1" aria-label="位移加一">＋</button>
  `;
  container.appendChild(controls);

  const readout = controls.querySelector('.wheel-readout-value');

  function render() {
    innerDisc.style.transform = `rotate(${-shift * STEP_DEG}deg)`;
    readout.textContent = shift;
    hubText.textContent = `A→${ALPHABET[shift % 26]}`;
    onChange(shift);
  }

  function setShift(v) {
    shift = ((v % 26) + 26) % 26;
    render();
  }

  controls.querySelectorAll('.round-btn').forEach(btn => {
    btn.addEventListener('click', () => setShift(shift + Number(btn.dataset.dir)));
  });

  /* 讓孩子可以直接用手指把內圈轉盤轉動 */
  let dragging = false, startAngle = 0, startShift = 0;

  function angleAt(evt) {
    const rect = svg.getBoundingClientRect();
    const x = evt.clientX - (rect.left + rect.width / 2);
    const y = evt.clientY - (rect.top + rect.height / 2);
    return Math.atan2(y, x) * 180 / Math.PI;
  }

  svg.addEventListener('pointerdown', evt => {
    dragging = true;
    startAngle = angleAt(evt);
    startShift = shift;
    svg.setPointerCapture(evt.pointerId);
    svg.classList.add('is-dragging');
  });

  svg.addEventListener('pointermove', evt => {
    if (!dragging) return;
    evt.preventDefault();
    const delta = angleAt(evt) - startAngle;
    setShift(startShift - Math.round(delta / STEP_DEG));
  });

  function endDrag() {
    dragging = false;
    svg.classList.remove('is-dragging');
  }
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);

  setShift(shift);
  return { setShift, getShift: () => shift };
}
