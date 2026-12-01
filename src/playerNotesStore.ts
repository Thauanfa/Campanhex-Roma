import fs from 'node:fs/promises';
import path from 'node:path';
import {
  type StoredPlayerNote,
  getPlayerNoteCharacterById,
  isValidPlayerNoteId,
  normalizeStoredNotesMap,
  sanitizeRichNoteHtml,
} from './playerNotesData';

export class PlayerNotesFileStore {
  private readonly filePath: string;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  async readAll(): Promise<Record<string, StoredPlayerNote>> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      return normalizeStoredNotesMap(JSON.parse(raw));
    } catch {
      return {};
    }
  }

  async getByNoteId(noteId: string): Promise<StoredPlayerNote> {
    const profile = getPlayerNoteCharacterById(noteId);
    const all = await this.readAll();
    return (
      all[noteId] || {
        noteId,
        characterName: profile?.name || noteId,
        contentHtml: '',
        updatedAt: '',
      }
    );
  }

  async saveByNoteId(
    noteId: string,
    rawHtml: string,
  ): Promise<StoredPlayerNote> {
    if (!isValidPlayerNoteId(noteId)) {
      throw new Error('Identificador de anotação inválido.');
    }

    const profile = getPlayerNoteCharacterById(noteId);
    const contentHtml = sanitizeRichNoteHtml(rawHtml);
    const updatedAt = new Date().toISOString();

    let savedRecord: StoredPlayerNote = {
      noteId,
      characterName: profile?.name || noteId,
      contentHtml,
      updatedAt,
      updatedByName: 'Participante',
    };

    const run = this.writeQueue.then(async () => {
      const current = await this.readAll();
      current[noteId] = savedRecord;
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      await fs.writeFile(
        this.filePath,
        JSON.stringify(current, null, 2),
        'utf-8',
      );
    });

    this.writeQueue = run.catch(() => {});
    await run;
    return savedRecord;
  }
}
