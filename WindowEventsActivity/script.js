// ── STATE ──
let score = 0;
let bossBannerShown = false;

// ── THROTTLE (for scroll) ──
function throttle(fn, delay) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= delay) {
      last = now;
      fn.apply(this, args);
    }
  };
}

// ── DEBOUNCE (for resize) ──
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// ── SCORE ──
function setScore(val) {
  score = val;
  document.getElementById('hud-score').textContent = score;
}

// ── SPAWN FLOATING COIN ──
function spawnCoin(x, y) {
  const el = document.createElement('div');
  el.className = 'floating-coin';
  el.textContent = '🪙';
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

// ── SPAWN STAR BURST ──
function spawnStars(x, y) {
  const emojis = ['⭐', '✨', '🌟', '💫'];
  for (let i = 0; i < 6; i++) {
    const el = document.createElement('div');
    el.className = 'star-particle';
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    const angle = (i / 6) * 360;
    const dist = 60 + Math.random() * 40;
    el.style.setProperty('--tx', Math.cos((angle * Math.PI) / 180) * dist + 'px');
    el.style.setProperty('--ty', Math.sin((angle * Math.PI) / 180) * dist + 'px');
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }
}

// ── SCREEN FLASH ──
function doFlash() {
  const el = document.createElement('div');
  el.className = 'unlock-flash';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 450);
}

// ── UNLOCK A LEVEL SECTION ──
function unlockSection(section) {
  if (section.classList.contains('unlocked')) return;
  section.classList.remove('locked-dim');
  section.classList.add('unlocked');
  doFlash();
  setScore(score + 100);
  const rect = section.getBoundingClientRect();
  spawnStars(rect.left + rect.width / 2, rect.top + rect.height / 2);
  spawnCoin(rect.left + rect.width / 2, rect.top + 80);
}

// ── QUESTION BLOCKS ──
function initQuestionBlocks() {
  document.querySelectorAll('.question-block').forEach((block) => {
    block.addEventListener('click', function (e) {
      spawnCoin(e.clientX, e.clientY);
      setScore(score + 10);
      this.textContent = '✓';
      this.style.background = '#888';
      this.style.cursor = 'default';
    });
  });
}

// ── SCROLL TO LEVEL 1 ──
function scrollToLevel() {
  document.getElementById('level-1').scrollIntoView({ behavior: 'smooth' });
}

// ── UPDATE HUD ──
function updateHUD() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  document.getElementById('hud-w').textContent = w + 'px';
  document.getElementById('hud-h').textContent = h + 'px';

  const badge = document.getElementById('device-badge');
  if (w < 640) {
    badge.textContent = '📱 MOBILE';
    badge.className = 'device-badge badge-mobile';
  } else if (w < 1024) {
    badge.textContent = '📟 TABLET';
    badge.className = 'device-badge badge-tablet';
  } else {
    badge.textContent = '🖥 DESKTOP';
    badge.className = 'device-badge badge-desktop';
  }
}

// ══════════════════════════════════════════
//  window.addEventListener("load", ...)
//  Fades loading screen, unlocks Level 1
// ══════════════════════════════════════════
window.addEventListener('load', function () {
  const overlay = document.getElementById('loading-overlay');
  setTimeout(() => {
    overlay.classList.add('fade-out');
    setTimeout(() => {
      unlockSection(document.getElementById('level-1'));
      updateHUD();
    }, 400);
  }, 2200);
  updateHUD();
  initQuestionBlocks();
});

// ══════════════════════════════════════════
//  window.addEventListener("resize", ...)
//  Debounced — updates HUD + device label
// ══════════════════════════════════════════
function handleResize() {
  updateHUD();
  const hud = document.getElementById('hud');
  hud.classList.add('resize-pulse');
  clearTimeout(hud._pulseTimer);
  hud._pulseTimer = setTimeout(() => hud.classList.remove('resize-pulse'), 400);
}

window.addEventListener('resize', debounce(handleResize, 120));

// ══════════════════════════════════════════
//  window.addEventListener("scroll", ...)
//  Throttled — progress bar + level unlocks
// ══════════════════════════════════════════
function handleScroll() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

  // Fill progress bar
  document.getElementById('progress-bar').style.width = scrollPct + '%';
  document.getElementById('progress-coins').style.width = scrollPct + '%';

  // Boss banner at 70%
  const banner = document.getElementById('boss-banner');
  if (scrollPct >= 70 && !bossBannerShown) {
    bossBannerShown = true;
    banner.classList.add('show');
    setTimeout(() => banner.classList.remove('show'), 4000);
  }

  // Unlock sections by scroll threshold
  document.querySelectorAll('.level-section').forEach((section) => {
    const threshold = parseFloat(section.dataset.unlock) || 0;
    if (scrollPct >= threshold) {
      unlockSection(section);
      const lvl = section.dataset.level;
      if (lvl && lvl !== 'boss') {
        document.getElementById('hud-level').textContent = lvl;
      } else if (lvl === 'boss') {
        document.getElementById('hud-level').textContent = '👑';
      }
    } else {
      if (!section.classList.contains('unlocked')) {
        section.classList.add('locked-dim');
      }
    }
  });
}

window.addEventListener('scroll', throttle(handleScroll, 50));