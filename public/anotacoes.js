import {
  extractPlainTextPreview,
  sanitizeRichNoteHtml,
  savePlayerNoteToFirestore,
  subscribePlayerNote,
} from '/public/firebaseNotes.js';

let playerNotes = [
  {
    id: 'ulrich-baltazar',
    name: 'Ulrich Baltazar',
    subtitle: 'Caderno de Campanha',
    contentHtml: '',
  },
  {
    id: 'aurelia-pazzi',
    name: 'Aurelia Pazzi',
    subtitle: 'Caderno de Campanha',
    contentHtml: '',
  },
];

let activeNoteId = '';
let isEditingNote = false;
const noteUnsubscribers = new Map();
const firestoreLoadedNotes = new Set();

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getActiveNote() {
  return playerNotes.find((entry) => entry.id === activeNoteId);
}

function renderNoteCards() {
  const grid = document.getElementById('notes-grid');
  if (!grid) return;

  if (grid.children.length === 0) {
    grid.innerHTML = playerNotes
      .map(
        (note) => `
          <button
            type="button"
            data-note-id="${escapeHtml(note.id)}"
            aria-label="${escapeHtml(note.name)} — Abrir anotações"
            class="parchment-block group text-left min-h-[250px] sm:min-h-[300px] lg:min-h-[320px] cursor-pointer touch-manipulation"
          >
            <span class="parchment-scroll-rod block shrink-0" aria-hidden="true"></span>

            <span class="parchment-sheet flex flex-col justify-between gap-6 px-6 sm:px-7 py-6 sm:py-8">
              <span class="space-y-2 block">
                <span class="block text-[11px] sm:text-xs font-medium tracking-[0.16em] uppercase text-[#755844] dark:text-[#BA9B8E]">
                  ${escapeHtml(note.subtitle)}
                </span>
                <h2 class="font-display text-2xl sm:text-[28px] font-bold tracking-[0.04em] text-[#2A211B] dark:text-[#F4EDE2] group-hover:text-[#8E2E33] dark:group-hover:text-[#EE877E] transition-colors leading-snug">
                  ${escapeHtml(note.name)}
                </h2>
              </span>

              <span class="space-y-3.5 block">
                <span class="block w-14 h-[1px] bg-[#8E2E33]/50 dark:bg-[#D95B54]/60" aria-hidden="true"></span>
                <span data-note-preview class="block text-xs sm:text-sm font-medium text-[#524338] dark:text-[#CFC4BA] leading-relaxed line-clamp-3"></span>
              </span>
            </span>

            <span class="parchment-scroll-rod block shrink-0" aria-hidden="true"></span>
          </button>
        `,
      )
      .join('');

    grid.querySelectorAll('[data-note-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const noteId = btn.getAttribute('data-note-id');
        if (noteId) openNoteDialog(noteId);
      });
    });
  }

  playerNotes.forEach((note) => {
    const previewEl = grid.querySelector(
      `[data-note-id="${note.id}"] [data-note-preview]`,
    );
    if (!previewEl) return;
    const preview = extractPlainTextPreview(note.contentHtml, 110);
    previewEl.textContent =
      preview || 'Clique para abrir o pergaminho e registrar anotações.';
  });
}

function renderActiveNoteView(rawHtml) {
  const richView = document.getElementById('note-rich-view');
  const emptyState = document.getElementById('note-empty-state');
  if (!richView || !emptyState) return;

  const cleanHtml = sanitizeRichNoteHtml(rawHtml);
  const hasText = extractPlainTextPreview(cleanHtml).length > 0;

  if (hasText) {
    richView.innerHTML = cleanHtml;
    richView.classList.remove('hidden');
    emptyState.classList.add('hidden');
  } else {
    richView.innerHTML = '';
    richView.classList.add('hidden');
    emptyState.classList.remove('hidden');
  }
}

function updateToolbarActiveStates() {
  const toolbar = document.getElementById('note-toolbar');
  const editor = document.getElementById('note-rich-editor');
  if (!toolbar || !editor || !isEditingNote) return;

  const selection = window.getSelection();
  if (!selection || !editor.contains(selection.anchorNode)) return;

  toolbar.querySelectorAll('[data-command]').forEach((btn) => {
    const cmd = btn.getAttribute('data-command');
    if (!cmd || cmd === 'removeFormat') return;
    let active = false;
    try {
      active = document.queryCommandState(cmd);
    } catch {
      active = false;
    }
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  let currentBlock = '';
  try {
    currentBlock = String(document.queryCommandValue('formatBlock') || '')
      .replace(/[<>]/g, '')
      .toUpperCase();
  } catch {
    currentBlock = '';
  }

  toolbar.querySelectorAll('[data-format-block]').forEach((btn) => {
    const block = btn.getAttribute('data-format-block');
    const active = block === currentBlock;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function setNoteEditMode(editing) {
  const viewEl = document.getElementById('note-view');
  const editorContainer = document.getElementById('note-editor');
  const richEditor = document.getElementById('note-rich-editor');
  const editBtn = document.getElementById('note-edit-btn');
  if (!viewEl || !editorContainer || !richEditor || !editBtn) return;

  isEditingNote = editing;

  viewEl.classList.toggle('hidden', editing);
  editorContainer.classList.toggle('hidden', !editing);
  editorContainer.classList.toggle('flex', editing);
  editBtn.classList.toggle('hidden', editing);
  editBtn.classList.toggle('inline-flex', !editing);

  if (editing) {
    richEditor.setAttribute(
      'data-placeholder',
      'Escreva suas anotações da campanha aqui...',
    );
    const note = getActiveNote();
    richEditor.innerHTML = sanitizeRichNoteHtml(note?.contentHtml || '');
    richEditor.focus();
    const range = document.createRange();
    range.selectNodeContents(richEditor);
    range.collapse(false);
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
    updateToolbarActiveStates();
  } else {
    richEditor.removeAttribute('data-placeholder');
  }
}

function openNoteDialog(noteId) {
  const dialog = document.getElementById('note-modal');
  const titleEl = document.getElementById('note-modal-title');
  const subtitleEl = document.getElementById('note-modal-subtitle');
  const viewEl = document.getElementById('note-view');
  const note = playerNotes.find((entry) => entry.id === noteId);

  if (!dialog || !titleEl || !note) return;

  activeNoteId = note.id;
  titleEl.textContent = note.name;
  if (subtitleEl) {
    subtitleEl.textContent = note.subtitle;
  }

  setNoteEditMode(false);
  renderActiveNoteView(note.contentHtml);
  if (viewEl) viewEl.scrollTop = 0;

  if (!dialog.open) {
    dialog.showModal();
  }
}

async function saveActiveNote() {
  const note = getActiveNote();
  const richEditor = document.getElementById('note-rich-editor');
  const saveBtn = document.getElementById('note-save-btn');
  if (!note || !richEditor || !saveBtn) return;

  const cleanHtml = sanitizeRichNoteHtml(richEditor.innerHTML);
  saveBtn.disabled = true;

  try {
    const [firestoreResult, serverResult] = await Promise.allSettled([
      savePlayerNoteToFirestore(note.id, note.name, cleanHtml),
      fetch(`/api/notes/${encodeURIComponent(note.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentHtml: cleanHtml }),
      }),
    ]);

    let nextHtml = cleanHtml;
    if (
      firestoreResult.status === 'fulfilled' &&
      typeof firestoreResult.value?.contentHtml === 'string'
    ) {
      nextHtml = firestoreResult.value.contentHtml;
    } else if (
      serverResult.status === 'fulfilled' &&
      serverResult.value.ok
    ) {
      const saved = await serverResult.value.json();
      if (typeof saved.contentHtml === 'string') {
        nextHtml = sanitizeRichNoteHtml(saved.contentHtml);
      }
    }

    note.contentHtml = nextHtml;
    renderNoteCards();
    renderActiveNoteView(note.contentHtml);
    setNoteEditMode(false);
  } catch {
    renderActiveNoteView(note.contentHtml);
    setNoteEditMode(false);
  } finally {
    saveBtn.disabled = false;
  }
}

function subscribeAllNotesToFirestore() {
  playerNotes.forEach((note) => {
    if (noteUnsubscribers.has(note.id)) return;
    const unsub = subscribePlayerNote(
      note.id,
      (remote) => {
        if (!remote) return;
        firestoreLoadedNotes.add(note.id);
        const target = playerNotes.find((item) => item.id === note.id);
        if (!target) return;

        target.contentHtml = remote.contentHtml || '';
        renderNoteCards();

        if (activeNoteId === note.id && !isEditingNote) {
          renderActiveNoteView(target.contentHtml);
        }
      },
      () => {
        // Erro estruturado registrado pelo módulo Firebase.
      },
    );
    noteUnsubscribers.set(note.id, unsub);
  });
}

function setupToolbar() {
  const toolbar = document.getElementById('note-toolbar');
  const richEditor = document.getElementById('note-rich-editor');
  if (!toolbar || !richEditor) return;

  try {
    document.execCommand('defaultParagraphSeparator', false, 'p');
  } catch {
    // Fallback para navegadores sem suporte ao comando.
  }

  toolbar.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('mousedown', (event) => {
      event.preventDefault();
    });

    btn.addEventListener('click', () => {
      richEditor.focus();
      const block = btn.getAttribute('data-format-block');
      const command = btn.getAttribute('data-command');

      if (block) {
        document.execCommand('formatBlock', false, block);
      } else if (command) {
        document.execCommand(command, false);
      }
      updateToolbarActiveStates();
    });
  });

  richEditor.addEventListener('keyup', updateToolbarActiveStates);
  richEditor.addEventListener('mouseup', updateToolbarActiveStates);
  document.addEventListener('selectionchange', () => {
    if (isEditingNote) updateToolbarActiveStates();
  });
}

function setupNoteDialog() {
  const dialog = document.getElementById('note-modal');
  const shell = document.getElementById('note-modal-shell');
  const closeBtn = document.getElementById('note-modal-close-x');
  const editBtn = document.getElementById('note-edit-btn');
  const cancelBtn = document.getElementById('note-cancel-btn');
  const saveBtn = document.getElementById('note-save-btn');
  if (!dialog) return;

  if (closeBtn) {
    closeBtn.addEventListener('click', () => dialog.close());
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target === shell) {
      dialog.close();
    }
  });

  dialog.addEventListener('cancel', (event) => {
    if (isEditingNote) {
      event.preventDefault();
      setNoteEditMode(false);
    }
  });

  dialog.addEventListener('close', () => {
    setNoteEditMode(false);
    activeNoteId = '';
  });

  if (editBtn) {
    editBtn.addEventListener('click', () => {
      setNoteEditMode(true);
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      setNoteEditMode(false);
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      void saveActiveNote();
    });
  }

  setupToolbar();
}

async function initNotesPage() {
  setupNoteDialog();
  renderNoteCards();
  subscribeAllNotesToFirestore();

  try {
    const response = await fetch('/api/notes');
    if (response.ok) {
      const payload = await response.json();
      if (Array.isArray(payload.notes)) {
        payload.notes.forEach((incoming) => {
          if (firestoreLoadedNotes.has(incoming.id)) return;
          const target = playerNotes.find((item) => item.id === incoming.id);
          if (target && typeof incoming.contentHtml === 'string') {
            target.contentHtml = sanitizeRichNoteHtml(incoming.contentHtml);
          }
        });
        renderNoteCards();
        const active = getActiveNote();
        if (active && !isEditingNote && !firestoreLoadedNotes.has(active.id)) {
          renderActiveNoteView(active.contentHtml);
        }
      }
    }
  } catch {
    // Mantém estado local + Firestore em tempo real.
  }
}

initNotesPage();
