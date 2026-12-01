import fs from 'node:fs/promises';
import path from 'node:path';
import {
  type StoredNpcComment,
  isValidNpcCommentId,
  normalizeStoredCommentsMap,
  sanitizeAuthorName,
  sanitizeNpcCommentContent,
} from './npcCommentsData';

export class NpcCommentsFileStore {
  private readonly filePath: string;
  private writeQueue: Promise<unknown> = Promise.resolve();

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  async readAll(): Promise<Record<string, StoredNpcComment>> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      const parsed = JSON.parse(raw) as unknown;
      return normalizeStoredCommentsMap(parsed);
    } catch (error) {
      const err = error as NodeJS.ErrnoException;
      if (err && err.code === 'ENOENT') {
        return {};
      }
      return {};
    }
  }

  async getByNpcId(npcId: string): Promise<StoredNpcComment> {
    if (!isValidNpcCommentId(npcId)) {
      throw new Error('Invalid NPC identifier');
    }
    const all = await this.readAll();
    return (
      all[npcId] || {
        npcId,
        content: '',
        updatedAt: '',
      }
    );
  }

  async saveByNpcId(
    npcId: string,
    rawContent: unknown,
    rawAuthor?: unknown,
  ): Promise<StoredNpcComment> {
    if (!isValidNpcCommentId(npcId)) {
      throw new Error('Invalid NPC identifier');
    }

    const task = this.writeQueue.then(async () => {
      const all = await this.readAll();
      const content = sanitizeNpcCommentContent(rawContent);
      const nextRecord: StoredNpcComment = {
        npcId,
        content,
        updatedAt: new Date().toISOString(),
        ...(typeof rawAuthor === 'string' && rawAuthor.trim()
          ? { updatedByName: sanitizeAuthorName(rawAuthor) }
          : {}),
      };

      all[npcId] = nextRecord;
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      await fs.writeFile(
        this.filePath,
        `${JSON.stringify(all, null, 2)}\n`,
        'utf-8',
      );
      return nextRecord;
    });

    this.writeQueue = task.catch(() => undefined);
    return task;
  }
}
