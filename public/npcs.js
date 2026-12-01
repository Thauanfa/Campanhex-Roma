// Fonte única dos NPCs: edite `NPCS_LIST` em `src/npcsData.ts`.
// Qualquer novo personagem adicionado lá será renderizado automaticamente em linhas de 2 a 5 cards.

import {
  saveNpcCommentToFirestore,
  subscribeNpcComment,
} from '/public/firebaseComments.js';

let npcProfiles = [];
let activeNpcIndex = -1;
let isRelationshipPinned = false;
let isDescOpen = true;
let isCommentsOpen = true;
let isEditingComment = false;
let hasFirestoreSnapshotForActiveNpc = false;
let unsubscribeFirestoreComment = null;

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'NP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getStanceColorClass(stance) {
  if (stance === 'Amigável') return 'npc-stance-friendly';
  if (stance === 'Hostil') return 'npc-stance-hostile';
  return 'npc-stance-neutral';
}

function setStanceElement(el, stance) {
  if (!el) return;
  el.textContent = stance || 'Neutra';
  el.classList.remove(
    'npc-stance-friendly',
    'npc-stance-neutral',
    'npc-stance-hostile',
  );
  el.classList.add(getStanceColorClass(stance));
}

function setRelationshipExpanded(expanded) {
  const trigger = document.getElementById('npc-relationship-trigger');
  const details = document.getElementById('npc-relationship-details');
  const chevron = document.getElementById('npc-relationship-chevron');
  if (!trigger || !details) return;

  trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  details.classList.toggle('is-open', expanded);
  if (chevron) {
    chevron.classList.toggle('rotate-180', expanded);
  }
}

function syncCollapsibleSections() {
  const descSection = document.getElementById('npc-desc-section');
  const descBody = document.getElementById('npc-desc-body');
  const descToggle = document.getElementById('npc-desc-toggle');
  const descChevron = document.getElementById('npc-desc-chevron');

  const commentsSection = document.getElementById('npc-comments-section');
  const commentsBody = document.getElementById('npc-comments-body');
  const commentsToggle = document.getElementById('npc-comments-toggle');
  const commentsChevron = document.getElementById('npc-comments-chevron');

  if (descBody && descToggle && descSection) {
    descBody.classList.toggle('hidden', !isDescOpen);
    descToggle.setAttribute('aria-expanded', isDescOpen ? 'true' : 'false');
    descToggle.setAttribute(
      'aria-label',
      isDescOpen ? 'Recolher descrição' : 'Mostrar descrição',
    );
    descSection.classList.toggle('flex-1', isDescOpen);
    descSection.classList.toggle('min-h-0', isDescOpen);
    descSection.classList.toggle('shrink-0', !isDescOpen);
    if (descChevron) {
      descChevron.classList.toggle('rotate-180', isDescOpen);
    }
  }

  if (commentsBody && commentsToggle && commentsSection) {
    commentsBody.classList.toggle('hidden', !isCommentsOpen);
    commentsToggle.setAttribute(
      'aria-expanded',
      isCommentsOpen ? 'true' : 'false',
    );
    commentsToggle.setAttribute(
      'aria-label',
      isCommentsOpen ? 'Recolher comentários' : 'Mostrar comentários',
    );
    commentsSection.classList.toggle('flex-1', isCommentsOpen && !isDescOpen);
    commentsSection.classList.toggle(
      'flex-[0.85]',
      isCommentsOpen && isDescOpen,
    );
    commentsSection.classList.toggle('min-h-0', isCommentsOpen);
    commentsSection.classList.toggle('shrink-0', !isCommentsOpen);
    if (commentsChevron) {
      commentsChevron.classList.toggle('rotate-180', isCommentsOpen);
    }
  }
}

function renderCommentText(content) {
  const textEl = document.getElementById('npc-comments-text');
  if (!textEl) return;

  const trimmed = typeof content === 'string' ? content.trim() : '';
  if (trimmed.length > 0) {
    textEl.textContent = content;
    textEl.classList.remove(
      'text-[#756C68]',
      'dark:text-[#968A84]',
      'italic',
    );
    textEl.classList.add('text-[#3F3A3A]', 'dark:text-[#D9D1C9]');
  } else {
    textEl.textContent =
      'Nenhum comentário registrado. Clique no lápis para escrever notas sobre este personagem.';
    textEl.classList.remove('text-[#3F3A3A]', 'dark:text-[#D9D1C9]');
    textEl.classList.add('text-[#756C68]', 'dark:text-[#968A84]', 'italic');
  }
}

function setCommentEditMode(editing) {
  const viewEl = document.getElementById('npc-comments-view');
  const editorEl = document.getElementById('npc-comments-editor');
  const editBtn = document.getElementById('npc-comments-edit-btn');
  const textarea = document.getElementById('npc-comments-textarea');
  if (!viewEl || !editorEl || !editBtn || !textarea) return;

  isEditingComment = editing;

  if (editing && !isCommentsOpen) {
    isCommentsOpen = true;
    syncCollapsibleSections();
  }

  viewEl.classList.toggle('hidden', editing);
  editorEl.classList.toggle('hidden', !editing);
  editorEl.classList.toggle('flex', editing);
  editBtn.classList.toggle('hidden', editing);
  editBtn.classList.toggle('inline-flex', !editing);

  if (editing) {
    const npc = npcProfiles[activeNpcIndex];
    textarea.value = npc?.comment || '';
    textarea.focus();
    const len = textarea.value.length;
    textarea.setSelectionRange(len, len);
  }
}

function clearFirestoreListener() {
  if (typeof unsubscribeFirestoreComment === 'function') {
    unsubscribeFirestoreComment();
    unsubscribeFirestoreComment = null;
  }
}

function attachFirestoreListener(npcId) {
  clearFirestoreListener();
  hasFirestoreSnapshotForActiveNpc = false;
  if (!npcId) return;

  unsubscribeFirestoreComment = subscribeNpcComment(
    npcId,
    (remote) => {
      const targetNpc = npcProfiles.find((item) => item.id === npcId);
      if (!targetNpc || !remote) return;

      hasFirestoreSnapshotForActiveNpc = true;
      targetNpc.comment = remote.content || '';
      const activeNpc = npcProfiles[activeNpcIndex];
      if (activeNpc && activeNpc.id === npcId && !isEditingComment) {
        renderCommentText(targetNpc.comment);
      }
    },
    () => {
      // Erro estruturado registrado pelo módulo Firebase.
    },
  );
}

function attachPortraitFallbacks(container) {
  container.querySelectorAll('img[data-npc-portrait]').forEach((img) => {
    const fallback = img.nextElementSibling;
    const showFallback = () => {
      img.classList.add('hidden');
      if (fallback) {
        fallback.classList.remove('hidden');
        fallback.classList.add('flex');
      }
    };

    if (img.complete && img.naturalWidth === 0) {
      showFallback();
    } else {
      img.addEventListener('error', showFallback, { once: true });
    }
  });
}

function renderNpcCards() {
  const grid = document.getElementById('npcs-grid');
  if (!grid) return;

  grid.innerHTML = npcProfiles
    .map(
      (npc, index) => `
      <button
        type="button"
        data-npc-id="${escapeHtml(npc.id)}"
        data-npc-index="${index}"
        aria-label="${escapeHtml(npc.name)}"
        class="npc-card group flex flex-col text-left rounded-md overflow-hidden cursor-pointer touch-manipulation"
      >
        <span class="npc-portrait-frame relative block w-full aspect-[3/4] overflow-hidden bg-[#E3DDD3] dark:bg-[#1E1715]">
          <img
            data-npc-portrait
            src="${escapeHtml(npc.image)}"
            alt="Retrato de ${escapeHtml(npc.name)}"
            loading="lazy"
            referrerpolicy="no-referrer"
            class="npc-portrait-img w-full h-full object-cover object-top"
          />
          <span
            class="hidden w-full h-full items-center justify-center font-display text-2xl font-bold tracking-[0.08em] text-[#8E2E33] dark:text-[#D95B54]"
            aria-hidden="true"
          >
            ${escapeHtml(getInitials(npc.name))}
          </span>
        </span>

        <span class="npc-card-caption block w-full px-2.5 py-2 min-[380px]:px-3 min-[380px]:py-2.5 sm:px-3.5 sm:py-3">
          <h2 class="font-display text-xs min-[380px]:text-sm sm:text-[15px] font-bold tracking-[0.03em] text-[#242021] dark:text-[#F4EFE6] group-hover:text-[#8E2E33] dark:group-hover:text-[#EE877E] transition-colors leading-snug">
            ${escapeHtml(npc.name)}
          </h2>
        </span>
      </button>
    `,
    )
    .join('');

  attachPortraitFallbacks(grid);

  grid.querySelectorAll('[data-npc-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-npc-index'));
      if (Number.isInteger(idx) && idx >= 0 && idx < npcProfiles.length) {
        openNpcDialog(idx);
      }
    });
  });
}

function updateNpcModalNavButtons() {
  const prevBtn = document.getElementById('npc-modal-prev');
  const nextBtn = document.getElementById('npc-modal-next');
  if (prevBtn) {
    prevBtn.disabled = activeNpcIndex <= 0;
  }
  if (nextBtn) {
    nextBtn.disabled =
      activeNpcIndex < 0 || activeNpcIndex >= npcProfiles.length - 1;
  }
}

async function refreshServerCommentForNpc(npcId) {
  try {
    const response = await fetch(`/api/npcs/${encodeURIComponent(npcId)}/comments`);
    if (!response.ok) return;
    const record = await response.json();
    const target = npcProfiles.find((item) => item.id === npcId);
    if (!target || typeof record.content !== 'string') return;

    if (!hasFirestoreSnapshotForActiveNpc) {
      target.comment = record.content;
      const current = npcProfiles[activeNpcIndex];
      if (current && current.id === npcId && !isEditingComment) {
        renderCommentText(record.content);
      }
    }
  } catch {
    // Mantém o conteúdo já carregado em memória.
  }
}

function populateNpcModal(index, options = {}) {
  const npc = npcProfiles[index];
  const imgEl = document.getElementById('npc-modal-image');
  const fallbackEl = document.getElementById('npc-modal-fallback');
  const nameEl = document.getElementById('npc-modal-name');
  const roleEl = document.getElementById('npc-modal-role');
  const partyStanceEl = document.getElementById('npc-party-stance');
  const p1El = document.getElementById('npc-rel-p1');
  const p2El = document.getElementById('npc-rel-p2');
  const p3El = document.getElementById('npc-rel-p3');
  const descEl = document.getElementById('npc-modal-description');

  if (!npc || !imgEl || !nameEl || !descEl) return;

  activeNpcIndex = index;
  isRelationshipPinned = false;
  setRelationshipExpanded(false);

  if (options.resetSections !== false) {
    isDescOpen = true;
    isCommentsOpen = true;
  }
  setCommentEditMode(false);
  syncCollapsibleSections();

  if (fallbackEl) {
    fallbackEl.textContent = getInitials(npc.name);
    fallbackEl.classList.add('hidden');
    fallbackEl.classList.remove('flex');
  }

  imgEl.classList.remove('hidden');
  imgEl.onerror = () => {
    imgEl.classList.add('hidden');
    if (fallbackEl) {
      fallbackEl.classList.remove('hidden');
      fallbackEl.classList.add('flex');
    }
  };
  imgEl.src = npc.image || '';
  imgEl.alt = `Retrato de ${npc.name}`;

  nameEl.textContent = npc.name;
  if (roleEl) {
    roleEl.textContent = npc.role || '';
    roleEl.classList.toggle('hidden', !npc.role);
  }

  setStanceElement(partyStanceEl, npc.partyRelationship);
  setStanceElement(p1El, npc.relationships?.player1);
  setStanceElement(p2El, npc.relationships?.player2);
  setStanceElement(p3El, npc.relationships?.player3);

  const paragraphs = Array.isArray(npc.description) ? npc.description : [];
  descEl.innerHTML = paragraphs
    .map(
      (p) =>
        `<p class="text-sm sm:text-[15px] text-[#3F3A3A] dark:text-[#D9D1C9] leading-[1.75]">${escapeHtml(p)}</p>`,
    )
    .join('');

  descEl.scrollTop = 0;
  renderCommentText(npc.comment || '');
  updateNpcModalNavButtons();

  void refreshServerCommentForNpc(npc.id);
  attachFirestoreListener(npc.id);
}

function openNpcDialog(index) {
  const dialog = document.getElementById('npc-modal');
  if (!dialog) return;

  populateNpcModal(index, { resetSections: true });
  if (!dialog.open) {
    dialog.showModal();
  }
}

function stepNpcModal(delta) {
  const nextIndex = activeNpcIndex + delta;
  if (nextIndex >= 0 && nextIndex < npcProfiles.length) {
    populateNpcModal(nextIndex, { resetSections: true });
  }
}

async function saveCurrentComment() {
  const npc = npcProfiles[activeNpcIndex];
  const textarea = document.getElementById('npc-comments-textarea');
  const saveBtn = document.getElementById('npc-comments-save-btn');
  if (!npc || !textarea || !saveBtn) return;

  const content = textarea.value.slice(0, 8000);
  saveBtn.disabled = true;

  try {
    const [firestoreResult, serverResult] = await Promise.allSettled([
      saveNpcCommentToFirestore(npc.id, content),
      fetch(`/api/npcs/${encodeURIComponent(npc.id)}/comments`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      }),
    ]);

    let nextContent = content;
    if (
      firestoreResult.status === 'fulfilled' &&
      typeof firestoreResult.value?.content === 'string'
    ) {
      nextContent = firestoreResult.value.content;
    } else if (
      serverResult.status === 'fulfilled' &&
      serverResult.value.ok
    ) {
      const saved = await serverResult.value.json();
      if (typeof saved.content === 'string') {
        nextContent = saved.content;
      }
    }

    npc.comment = nextContent;
    renderCommentText(npc.comment);
    setCommentEditMode(false);
  } catch {
    renderCommentText(npc.comment || content);
    setCommentEditMode(false);
  } finally {
    saveBtn.disabled = false;
  }
}

function setupNpcDialog() {
  const dialog = document.getElementById('npc-modal');
  const shell = document.getElementById('npc-modal-shell');
  const closeBtn = document.getElementById('npc-modal-close-x');
  const prevBtn = document.getElementById('npc-modal-prev');
  const nextBtn = document.getElementById('npc-modal-next');
  const trigger = document.getElementById('npc-relationship-trigger');
  const descToggle = document.getElementById('npc-desc-toggle');
  const commentsToggle = document.getElementById('npc-comments-toggle');
  const editBtn = document.getElementById('npc-comments-edit-btn');
  const cancelBtn = document.getElementById('npc-comments-cancel-btn');
  const saveBtn = document.getElementById('npc-comments-save-btn');
  const textarea = document.getElementById('npc-comments-textarea');
  if (!dialog) return;

  if (closeBtn) {
    closeBtn.addEventListener('click', () => dialog.close());
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => stepNpcModal(-1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => stepNpcModal(1));
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target === shell) {
      dialog.close();
    }
  });

  dialog.addEventListener('cancel', (event) => {
    if (isEditingComment) {
      event.preventDefault();
      setCommentEditMode(false);
    }
  });

  dialog.addEventListener('close', () => {
    isRelationshipPinned = false;
    setRelationshipExpanded(false);
    setCommentEditMode(false);
    clearFirestoreListener();
  });

  document.addEventListener('keydown', (event) => {
    if (!dialog.open) return;
    if (document.activeElement === textarea) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setCommentEditMode(false);
      }
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepNpcModal(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepNpcModal(1);
    }
  });

  if (trigger) {
    trigger.addEventListener('click', () => {
      isRelationshipPinned = !isRelationshipPinned;
      setRelationshipExpanded(isRelationshipPinned);
    });

    trigger.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') {
        setRelationshipExpanded(true);
      }
    });

    trigger.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse' && !isRelationshipPinned) {
        setRelationshipExpanded(false);
      }
    });
  }

  if (descToggle) {
    descToggle.addEventListener('click', () => {
      isDescOpen = !isDescOpen;
      syncCollapsibleSections();
    });
  }

  if (commentsToggle) {
    commentsToggle.addEventListener('click', () => {
      isCommentsOpen = !isCommentsOpen;
      if (!isCommentsOpen && isEditingComment) {
        setCommentEditMode(false);
      }
      syncCollapsibleSections();
    });
  }

  if (editBtn) {
    editBtn.addEventListener('click', () => {
      setCommentEditMode(true);
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      setCommentEditMode(false);
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      void saveCurrentComment();
    });
  }
}

async function initNpcsPage() {
  setupNpcDialog();

  try {
    const response = await fetch('/api/npcs');
    if (response.ok) {
      const payload = await response.json();
      if (Array.isArray(payload.npcs)) {
        npcProfiles = payload.npcs;
        renderNpcCards();
      }
    }
  } catch {
    // Mantém a interface estável caso a rede falhe momentaneamente.
  }
}

initNpcsPage();
