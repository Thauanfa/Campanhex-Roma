const THEME_STORAGE_KEY = 'campanhex-theme';

function getCurrentTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function applyTheme(theme) {
  const root = document.documentElement;
  const isDark = theme === 'dark';
  root.classList.toggle('dark', isDark);
  root.style.colorScheme = isDark ? 'dark' : 'light';

  const button = document.getElementById('theme-toggle');
  if (button) {
    button.setAttribute('aria-pressed', String(isDark));
    button.setAttribute(
      'aria-label',
      isDark ? 'Ativar modo claro' : 'Ativar modo noturno',
    );
    const label = button.querySelector('[data-theme-label]');
    if (label) {
      label.textContent = isDark ? 'Modo claro' : 'Modo noturno';
    }
    const sunIcon = button.querySelector('[data-icon-sun]');
    const moonIcon = button.querySelector('[data-icon-moon]');
    if (sunIcon && moonIcon) {
      sunIcon.classList.toggle('hidden', !isDark);
      moonIcon.classList.toggle('hidden', isDark);
    }
  }
}

function initThemeToggle() {
  let saved = null;
  try {
    saved = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    saved = null;
  }

  const initial = saved === 'light' || saved === 'dark' ? saved : 'dark';

  applyTheme(initial);

  const button = document.getElementById('theme-toggle');
  if (!button) return;

  button.addEventListener('click', () => {
    const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  });
}

function initCursorExperience() {
  const outerOrb = document.getElementById('cursor-aura-outer');
  const innerOrb = document.getElementById('cursor-aura-inner');
  const canvas = document.getElementById('cursor-stardust');
  const ctx = canvas ? canvas.getContext('2d') : null;

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const target = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
  };
  const outerPos = { x: target.x, y: target.y };
  const innerPos = { x: target.x, y: target.y };

  function setOrbTransform(el, x, y, scale = 1) {
    if (!el) return;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
  }

  setOrbTransform(outerOrb, outerPos.x, outerPos.y, 1);
  setOrbTransform(innerOrb, innerPos.x, innerPos.y, 1);

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();

  // Estrelas ambientes sutis distribuídas pelo fundo (densidade adaptada à tela)
  const ambientStars = Array.from({ length: 56 }, (_, idx) => ({
    x: ((idx * 173) % 1000) / 1000,
    y: ((idx * 317 + 89) % 1000) / 1000,
    size: 0.75 + ((idx * 29) % 13) / 10,
    baseAlpha: 0.16 + ((idx * 17) % 24) / 100,
    phase: idx * 0.85,
    speed: 1.1 + ((idx * 11) % 9) * 0.18,
    driftX: (((idx % 5) - 2) * 3.5),
    driftY: (((idx % 3) - 1) * 2.5),
    tone: idx % 3 === 0 ? 'crimson' : 'ivory',
    desktopOnly: idx >= 28,
  }));

  let trailSparks = [];
  let pointerSpeed = 0;
  let lastPointer = { x: target.x, y: target.y };

  function spawnGlitter(x, y, count) {
    for (let i = 0; i < count; i += 1) {
      if (trailSparks.length >= 75) {
        trailSparks.shift();
      }
      const angle = Math.random() * Math.PI * 2;
      const speed = 10 + Math.random() * 26;
      const jitterRadius = Math.random() * 22;
      trailSparks.push({
        x: x + Math.cos(angle) * jitterRadius,
        y: y + Math.sin(angle) * jitterRadius,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 6,
        size: 0.9 + Math.random() * 1.45,
        alpha: 0.45 + Math.random() * 0.4,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        tone: Math.random() < 0.62 ? 'crimson' : 'ivory',
      });
    }
  }

  function drawStar(x, y, size, alpha, tone, isDark, isFourPoint) {
    if (!ctx || alpha <= 0.01) return;

    let fill;
    if (isDark) {
      fill =
        tone === 'crimson'
          ? `rgba(228, 86, 78, ${alpha.toFixed(3)})`
          : `rgba(244, 239, 230, ${(alpha * 0.85).toFixed(3)})`;
    } else {
      fill =
        tone === 'crimson'
          ? `rgba(142, 46, 51, ${(alpha * 0.65).toFixed(3)})`
          : `rgba(105, 96, 94, ${(alpha * 0.42).toFixed(3)})`;
    }

    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();

    if (isFourPoint && size > 1.25) {
      ctx.strokeStyle = fill;
      ctx.lineWidth = 0.7;
      const ray = size * 2.4;
      ctx.beginPath();
      ctx.moveTo(x - ray, y);
      ctx.lineTo(x + ray, y);
      ctx.moveTo(x, y - ray);
      ctx.lineTo(x, y + ray);
      ctx.stroke();
    }
  }

  function renderFrame(dt, nowSec) {
    const isDark = getCurrentTheme() === 'dark';

    if (ctx) {
      ctx.clearRect(0, 0, width, height);

      for (const star of ambientStars) {
        if (star.desktopOnly && width < 640) continue;
        const sx =
          ((star.x * width + nowSec * star.driftX) % width + width) % width;
        const sy =
          ((star.y * height + nowSec * star.driftY) % height + height) % height;

        const dist = Math.hypot(sx - innerPos.x, sy - innerPos.y);
        const proximityBoost = dist < 210 ? (1 - dist / 210) * 0.45 : 0;
        const pulse = 0.55 + 0.45 * Math.sin(star.phase + nowSec * star.speed);
        const alpha = Math.min(1, (star.baseAlpha + proximityBoost) * pulse);
        drawStar(sx, sy, star.size, alpha, star.tone, isDark, proximityBoost > 0.2);
      }

      const nextSparks = [];
      for (const spark of trailSparks) {
        const life = spark.life + dt;
        if (life >= spark.maxLife) continue;
        const damping = Math.pow(0.92, dt * 60);
        const updated = {
          ...spark,
          x: spark.x + spark.vx * dt,
          y: spark.y + spark.vy * dt,
          vx: spark.vx * damping,
          vy: spark.vy * damping,
          life,
          phase: spark.phase + dt * 7.5,
        };
        nextSparks.push(updated);

        const lifeRatio = 1 - life / spark.maxLife;
        const twinkle = 0.55 + 0.45 * Math.sin(updated.phase);
        const alpha = updated.alpha * lifeRatio * twinkle;
        drawStar(
          updated.x,
          updated.y,
          updated.size * (0.7 + 0.3 * lifeRatio),
          alpha,
          updated.tone,
          isDark,
          updated.size > 1.4,
        );
      }
      trailSparks = nextSparks;
    }
  }

  if (prefersReducedMotion) {
    renderFrame(0, 0);
    return;
  }

  let lastTime = performance.now();
  let rafId = null;

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    outerPos.x += (target.x - outerPos.x) * 0.08;
    outerPos.y += (target.y - outerPos.y) * 0.08;
    innerPos.x += (target.x - innerPos.x) * 0.18;
    innerPos.y += (target.y - innerPos.y) * 0.18;

    pointerSpeed *= 0.9;
    const outerScale = 1 + Math.sin(now * 0.0012) * 0.035 + Math.min(0.12, pointerSpeed * 0.002);
    const innerScale = 1 + Math.min(0.18, pointerSpeed * 0.003);

    setOrbTransform(outerOrb, outerPos.x, outerPos.y, outerScale);
    setOrbTransform(innerOrb, innerPos.x, innerPos.y, innerScale);

    renderFrame(dt, now / 1000);

    if (!document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  window.addEventListener('resize', resizeCanvas, { passive: true });

  window.addEventListener(
    'pointermove',
    (event) => {
      const dx = event.clientX - lastPointer.x;
      const dy = event.clientY - lastPointer.y;
      const dist = Math.hypot(dx, dy);
      pointerSpeed = Math.min(60, pointerSpeed * 0.5 + dist * 0.5);
      lastPointer = { x: event.clientX, y: event.clientY };

      target.x = event.clientX;
      target.y = event.clientY;

      if (dist > 6) {
        spawnGlitter(event.clientX, event.clientY, dist > 28 ? 3 : 2);
      }
    },
    { passive: true },
  );

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && rafId === null) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  });

  rafId = window.requestAnimationFrame(tick);
}

initThemeToggle();
initCursorExperience();
