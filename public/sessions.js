// Fonte única dos pergaminhos: edite `SESSION_DAYS` em `src/sessionsData.ts`.
// Qualquer novo item adicionado lá será renderizado automaticamente em linhas de 5.

function normalizeClientSessionDays(entries) {
  return entries.map((entry, index) => {
    const dayNumber =
      typeof entry.dayNumber === 'number' && Number.isFinite(entry.dayNumber)
        ? entry.dayNumber
        : index + 1;
    const title = (entry.title && String(entry.title).trim()) || `Dia ${dayNumber}`;
    const id = (entry.id && String(entry.id).trim()) || `dia-${dayNumber}`;
    return {
      id,
      dayNumber,
      title,
      romanDate: (entry.romanDate && String(entry.romanDate).trim()) || `Dia ${dayNumber}`,
      chapterTitle:
        (entry.chapterTitle && String(entry.chapterTitle).trim()) || 'Registro da Sessão',
      location: (entry.location && String(entry.location).trim()) || 'Roma',
      paragraphs: Array.isArray(entry.paragraphs)
        ? entry.paragraphs.filter((p) => typeof p === 'string' && p.trim().length > 0)
        : [],
    };
  });
}

let sessionDays = [];
let currentDayIndex = -1;

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderSessionBlocks() {
  const grid = document.getElementById('sessions-grid');
  if (!grid) return;

  grid.innerHTML = sessionDays
    .map(
      (day) => `
      <button
        type="button"
        data-session-id="${escapeHtml(day.id)}"
        aria-label="${escapeHtml(day.title)} — ${escapeHtml(day.chapterTitle)}"
        class="parchment-block group text-left min-h-[156px] sm:min-h-[196px] lg:min-h-[216px] cursor-pointer touch-manipulation"
      >
        <span class="parchment-scroll-rod block shrink-0" aria-hidden="true"></span>

        <span class="parchment-sheet flex flex-col justify-between gap-3 sm:gap-4 px-4 xl:px-5 py-4 xl:py-5">
          <span class="space-y-1 sm:space-y-1.5 block">
            <span class="block text-[10px] sm:text-[11px] font-medium tracking-[0.14em] uppercase text-[#755844] dark:text-[#BA9B8E]">
              ${escapeHtml(day.romanDate)}
            </span>
            <h2 class="font-display text-xl sm:text-2xl font-bold tracking-[0.04em] text-[#2A211B] dark:text-[#F4EDE2] group-hover:text-[#8E2E33] dark:group-hover:text-[#EE877E] transition-colors">
              ${escapeHtml(day.title)}
            </h2>
          </span>

          <span class="space-y-2.5 sm:space-y-3 block">
            <span class="block w-10 h-[1px] bg-[#8E2E33]/45 dark:bg-[#D95B54]/55" aria-hidden="true"></span>
            <span class="block text-xs font-medium text-[#524338] dark:text-[#CFC4BA] leading-relaxed line-clamp-2">
              ${escapeHtml(day.chapterTitle)}
            </span>
          </span>
        </span>

        <span class="parchment-scroll-rod block shrink-0" aria-hidden="true"></span>
      </button>
    `,
    )
    .join('');

  grid.querySelectorAll('[data-session-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-session-id');
      const index = sessionDays.findIndex((item) => item.id === id);
      if (index !== -1) openSessionDialog(index);
    });
  });
}

function updateModalNavButtons() {
  const prevBtn = document.getElementById('modal-prev-day');
  const nextBtn = document.getElementById('modal-next-day');
  if (prevBtn) {
    prevBtn.disabled = currentDayIndex <= 0;
  }
  if (nextBtn) {
    nextBtn.disabled = currentDayIndex < 0 || currentDayIndex >= sessionDays.length - 1;
  }
}

function populateModalDay(index) {
  const day = sessionDays[index];
  const titleEl = document.getElementById('modal-session-title');
  const metaEl = document.getElementById('modal-session-meta');
  const summaryEl = document.getElementById('modal-session-summary');

  if (!day || !titleEl || !metaEl || !summaryEl) return;

  currentDayIndex = index;
  titleEl.textContent = day.title;
  metaEl.textContent = `${day.romanDate} · ${day.chapterTitle} · ${day.location}`;
  summaryEl.innerHTML = day.paragraphs
    .map(
      (p) =>
        `<p class="text-sm sm:text-[15px] text-[#3F3A3A] dark:text-[#D9D1C9] leading-[1.75]">${escapeHtml(p)}</p>`,
    )
    .join('');

  summaryEl.scrollTop = 0;
  updateModalNavButtons();
}

function openSessionDialog(index) {
  const dialog = document.getElementById('session-modal');
  if (!dialog) return;

  populateModalDay(index);
  if (!dialog.open) {
    dialog.showModal();
  }
}

function stepModalDay(delta) {
  const nextIndex = currentDayIndex + delta;
  if (nextIndex >= 0 && nextIndex < sessionDays.length) {
    populateModalDay(nextIndex);
  }
}

function setupSessionDialog() {
  const dialog = document.getElementById('session-modal');
  const shell = document.getElementById('session-modal-shell');
  const closeBtn = document.getElementById('modal-close-x');
  const prevBtn = document.getElementById('modal-prev-day');
  const nextBtn = document.getElementById('modal-next-day');
  if (!dialog) return;

  if (closeBtn) {
    closeBtn.addEventListener('click', () => dialog.close());
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => stepModalDay(-1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => stepModalDay(1));
  }

  // Fecha automaticamente ao clicar fora da área do pergaminho e das setas
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target === shell) {
      dialog.close();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!dialog.open) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepModalDay(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepModalDay(1);
    }
  });
}

async function initSessionsPage() {
  setupSessionDialog();
  renderSessionBlocks();

  try {
    const response = await fetch('/api/sessions');
    if (response.ok) {
      const payload = await response.json();
      if (Array.isArray(payload.sessions) && payload.sessions.length > 0) {
        sessionDays = normalizeClientSessionDays(payload.sessions);
        renderSessionBlocks();
      }
    }
  } catch {
    // Fallback local mantém os blocos imediatamente disponíveis.
  }
}

initSessionsPage();
