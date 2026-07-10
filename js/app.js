/* 遊戲外殼：畫面切換、關卡解鎖、進度儲存 */

const SAVE_KEY = 'enigma-lab:v1';

const store = {
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      const data = raw ? JSON.parse(raw) : null;
      return { done: new Set(data?.done || []) };
    } catch {
      /* 無痕模式或關掉了儲存權限，就當作全新開始，不要讓遊戲壞掉 */
      return { done: new Set() };
    }
  },
  save(state) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ done: [...state.done] }));
    } catch { /* 存不進去也沒關係，這一輪還是玩得下去 */ }
  }
};

const state = store.load();

/* 第一關永遠開著；其他關卡要前一關過了才開 */
function isUnlocked(index) {
  if (index === 0) return true;
  return state.done.has(STAGES[index - 1].id);
}

function firstUnfinished() {
  const i = STAGES.findIndex(s => !state.done.has(s.id));
  return i === -1 ? STAGES.length - 1 : i;
}

const screen = document.getElementById('screen');
const homeBtn = document.getElementById('home-btn');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');

function refreshProgress() {
  const done = STAGES.filter(s => state.done.has(s.id)).length;
  const pct = Math.round((done / STAGES.length) * 100);
  progressBar.style.width = `${pct}%`;
  progressText.textContent = `${done} / ${STAGES.length}`;
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ------------------------------------------------------------------ */

function renderHome() {
  homeBtn.hidden = true;
  screen.innerHTML = '';
  screen.className = 'screen screen--home';

  screen.appendChild(el(`
    <div class="hero">
      <div class="hero-badge">⚙️</div>
      <h1 class="hero-title">密碼機實驗室</h1>
      <p class="hero-sub">從凱撒的轉盤，到二戰的 Enigma。<br>三個章節，親手學會加密與破解。</p>
    </div>
  `));

  const allDone = STAGES.every(s => state.done.has(s.id));
  const resumeIndex = firstUnfinished();
  const hasProgress = state.done.size > 0;

  const cta = el(`
    <button class="btn btn--primary btn--big">
      ${allDone ? '🏆 重新玩一次' : hasProgress ? '▶ 繼續遊戲' : '▶ 開始遊戲'}
    </button>
  `);
  cta.addEventListener('click', () => renderStage(allDone ? 0 : resumeIndex));
  screen.appendChild(cta);

  CHAPTERS.forEach(ch => {
    const stages = STAGES.filter(s => s.chapter === ch.number);
    const card = el(`
      <section class="chapter-card">
        <header class="chapter-head">
          <span class="chapter-icon">${ch.icon}</span>
          <div>
            <h2 class="chapter-name">第 ${ch.number} 章 · ${ch.name}</h2>
            <p class="chapter-blurb">${ch.blurb}</p>
          </div>
        </header>
        <ol class="stage-list"></ol>
      </section>
    `);

    const list = card.querySelector('.stage-list');
    stages.forEach(stage => {
      const index = STAGES.indexOf(stage);
      const unlocked = isUnlocked(index);
      const done = state.done.has(stage.id);

      const item = el(`
        <li class="stage-item ${unlocked ? '' : 'is-locked'} ${done ? 'is-done' : ''}">
          <button class="stage-btn" ${unlocked ? '' : 'disabled'}>
            <span class="stage-mark">${done ? '✓' : unlocked ? '●' : '🔒'}</span>
            <span class="stage-name">${stage.title}</span>
          </button>
        </li>
      `);
      if (unlocked) {
        item.querySelector('.stage-btn').addEventListener('click', () => renderStage(index));
      }
      list.appendChild(item);
    });

    screen.appendChild(card);
  });

  if (hasProgress) {
    const reset = el('<button class="btn btn--quiet">清除進度，從頭開始</button>');
    reset.addEventListener('click', () => {
      if (!confirm('確定要清除所有進度嗎？')) return;
      state.done.clear();
      store.save(state);
      refreshProgress();
      renderHome();
    });
    screen.appendChild(reset);
  }

  refreshProgress();
  scrollToTop();
}

/* ------------------------------------------------------------------ */

function renderStage(index) {
  const stage = STAGES[index];
  homeBtn.hidden = false;
  screen.innerHTML = '';
  screen.className = 'screen';

  screen.appendChild(el(`
    <div class="stage-head">
      <span class="stage-chapter">第 ${stage.chapter} 章</span>
      <h1 class="stage-title">${stage.title}</h1>
    </div>
  `));

  const body = el('<div class="stage-body"></div>');
  screen.appendChild(body);

  const nav = el(`
    <nav class="stage-nav">
      <button class="btn btn--ghost" data-nav="prev" ${index === 0 ? 'disabled' : ''}>← 上一關</button>
      <button class="btn btn--primary" data-nav="next" disabled>下一關 →</button>
    </nav>
  `);
  const nextBtn = nav.querySelector('[data-nav="next"]');
  const prevBtn = nav.querySelector('[data-nav="prev"]');

  const isLast = index === STAGES.length - 1;
  if (isLast) nextBtn.textContent = '🏆 回到目錄';

  const api = {
    complete() {
      if (!state.done.has(stage.id)) {
        state.done.add(stage.id);
        store.save(state);
        refreshProgress();
      }
      nextBtn.disabled = false;
      nextBtn.classList.add('is-ready');
    }
  };

  /* 已經破過的關卡，重玩時不要再把「下一關」鎖起來 */
  if (state.done.has(stage.id)) {
    nextBtn.disabled = false;
  }

  stage.render(body, api);

  screen.appendChild(nav);

  prevBtn.addEventListener('click', () => renderStage(index - 1));
  nextBtn.addEventListener('click', () => {
    if (isLast) renderHome();
    else renderStage(index + 1);
  });

  refreshProgress();
  scrollToTop();
}

/* ------------------------------------------------------------------ */

homeBtn.addEventListener('click', renderHome);
renderHome();
