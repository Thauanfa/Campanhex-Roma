import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { buildAppInfo } from './src/appInfo';
import {
  CAMPAIGN_NPCS,
  CAMPAIGN_SESSIONS,
  LORE_CODICES,
} from './src/campaignData';
import { SESSION_DAYS, normalizeSessionDays } from './src/sessionsData';
import { NPCS_LIST, getNpcById, normalizeNpcEntries } from './src/npcsData';
import { isValidNpcCommentId } from './src/npcCommentsData';
import { NpcCommentsFileStore } from './src/npcCommentsStore';
import {
  PLAYER_NOTE_CHARACTERS,
  getPlayerNoteCharacterById,
  isValidPlayerNoteId,
} from './src/playerNotesData';
import { PlayerNotesFileStore } from './src/playerNotesStore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

function loadReadme(): string {
  try {
    return fs.readFileSync(path.join(__dirname, 'README.md'), 'utf-8');
  } catch {
    return '# Campanhex';
  }
}

const app = express();
const publicDir = path.join(__dirname, 'public');
const imagesDir = path.join(__dirname, 'src', 'assets', 'images');
const rootIndexPath = path.join(__dirname, 'index.html');
const sessoesPath = path.join(__dirname, 'sessoes.html');
const npcsPath = path.join(__dirname, 'npcs.html');
const anotacoesPath = path.join(__dirname, 'anotacoes.html');
const commentsStore = new NpcCommentsFileStore(
  path.join(__dirname, 'data', 'npc-comments.json'),
);
const notesStore = new PlayerNotesFileStore(
  path.join(__dirname, 'data', 'player-notes.json'),
);

app.use(express.json());

app.get('/api/health', (_req, res) => {
  const info = buildAppInfo(loadReadme());
  res.json({ status: 'ok', app: info.name });
});

app.get('/api/info', (_req, res) => {
  res.json(buildAppInfo(loadReadme()));
});

app.get('/api/campaign', (_req, res) => {
  res.json({
    sessions: CAMPAIGN_SESSIONS,
    npcs: CAMPAIGN_NPCS,
    lore: LORE_CODICES,
  });
});

app.get('/api/sessions', (_req, res) => {
  res.json({ sessions: normalizeSessionDays(SESSION_DAYS) });
});

app.get('/api/npcs', async (_req, res) => {
  const npcs = normalizeNpcEntries(NPCS_LIST);
  const commentsMap = await commentsStore.readAll();
  res.json({
    npcs: npcs.map((npc) => ({
      ...npc,
      comment: commentsMap[npc.id]?.content || '',
      commentUpdatedAt: commentsMap[npc.id]?.updatedAt || '',
      commentAuthor: commentsMap[npc.id]?.updatedByName || '',
    })),
  });
});

app.get('/api/npcs/:id/comments', async (req, res) => {
  const npcId = req.params.id;
  if (!isValidNpcCommentId(npcId)) {
    res.status(400).json({ error: 'Identificador de NPC inválido.' });
    return;
  }
  const npcs = normalizeNpcEntries(NPCS_LIST);
  if (!getNpcById(npcs, npcId)) {
    res.status(404).json({ error: 'NPC não encontrado.' });
    return;
  }
  const record = await commentsStore.getByNpcId(npcId);
  res.json(record);
});

app.put('/api/npcs/:id/comments', async (req, res) => {
  const npcId = req.params.id;
  if (!isValidNpcCommentId(npcId)) {
    res.status(400).json({ error: 'Identificador de NPC inválido.' });
    return;
  }
  const npcs = normalizeNpcEntries(NPCS_LIST);
  if (!getNpcById(npcs, npcId)) {
    res.status(404).json({ error: 'NPC não encontrado.' });
    return;
  }
  if (!req.body || typeof req.body.content !== 'string') {
    res.status(400).json({ error: 'Campo content deve ser uma string.' });
    return;
  }
  const saved = await commentsStore.saveByNpcId(
    npcId,
    req.body.content,
    req.body.authorName,
  );
  res.json(saved);
});

app.get('/api/notes', async (_req, res) => {
  const notesMap = await notesStore.readAll();
  res.json({
    notes: PLAYER_NOTE_CHARACTERS.map((char) => ({
      ...char,
      contentHtml: notesMap[char.id]?.contentHtml || '',
      updatedAt: notesMap[char.id]?.updatedAt || '',
    })),
  });
});

app.get('/api/notes/:id', async (req, res) => {
  const noteId = req.params.id;
  if (!isValidPlayerNoteId(noteId)) {
    res.status(400).json({ error: 'Identificador de anotação inválido.' });
    return;
  }
  if (!getPlayerNoteCharacterById(noteId)) {
    res.status(404).json({ error: 'Personagem não encontrado.' });
    return;
  }
  const record = await notesStore.getByNoteId(noteId);
  res.json(record);
});

app.put('/api/notes/:id', async (req, res) => {
  const noteId = req.params.id;
  if (!isValidPlayerNoteId(noteId)) {
    res.status(400).json({ error: 'Identificador de anotação inválido.' });
    return;
  }
  if (!getPlayerNoteCharacterById(noteId)) {
    res.status(404).json({ error: 'Personagem não encontrado.' });
    return;
  }
  if (!req.body || typeof req.body.contentHtml !== 'string') {
    res.status(400).json({ error: 'Campo contentHtml deve ser uma string.' });
    return;
  }
  const saved = await notesStore.saveByNoteId(noteId, req.body.contentHtml);
  res.json(saved);
});

app.use('/public', express.static(publicDir));
app.use('/src/assets/images', express.static(imagesDir));

app.get(['/', '/index.html'], (_req, res) => {
  res.sendFile(rootIndexPath);
});

app.get(['/sessoes', '/sessoes.html'], (_req, res) => {
  res.sendFile(sessoesPath);
});

app.get(['/npcs', '/npcs.html'], (_req, res) => {
  res.sendFile(npcsPath);
});

app.get(['/anotacoes', '/anotacoes.html'], (_req, res) => {
  res.sendFile(anotacoesPath);
});

app.get(['/lore', '/lore.html'], (_req, res) => {
  const pageTitle = 'Lore';
  res.status(200).send(`<!doctype html>
<html lang="pt-BR" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${pageTitle} · Campanhex</title>
    <script>
      try {
        if (localStorage.getItem('campanhex-theme') === 'light') {
          document.documentElement.classList.remove('dark');
        }
      } catch (e) {}
    </script>
    <link rel="stylesheet" href="/public/styles.css" />
  </head>
  <body class="min-h-dvh flex items-center justify-center bg-[#EDEAE4] dark:bg-[#120F0E] text-[#242021] dark:text-[#F4EFE6] p-4 sm:p-6">
    <main class="max-w-md w-full bg-[#F5F3EF] dark:bg-[#1A1414] border border-[#D5CFC7] dark:border-[#3A2322] rounded-lg p-6 sm:p-8 text-center space-y-4">
      <h1 class="font-display text-2xl sm:text-3xl font-bold">${pageTitle}</h1>
      <p class="text-sm text-[#5E5758] dark:text-[#C5BBB3]">Página dedicada em preparação.</p>
      <a href="/" class="inline-block px-5 py-2.5 text-xs font-semibold text-[#FCFBF8] bg-[#8B1E1E] rounded-md hover:bg-[#6E1616] transition-colors touch-manipulation">Voltar à página inicial</a>
    </main>
  </body>
</html>`);
});

app.get('/{*splat}', (_req, res) => {
  res.sendFile(rootIndexPath);
});

app.listen(PORT, HOST, () => {
  console.log(`Campanhex server listening on http://${HOST}:${PORT}`);
});
