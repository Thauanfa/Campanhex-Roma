import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  handleFirestoreError,
} from './firebaseComments';
import { sanitizeAuthorName } from './npcCommentsData';
import {
  MAX_CHARACTER_NAME_LENGTH,
  extractPlainTextPreview,
  getPlayerNoteCharacterById,
  isValidPlayerNoteId,
  sanitizeRichNoteHtml,
} from './playerNotesData';

export { extractPlainTextPreview, sanitizeRichNoteHtml };

export interface RemotePlayerNote {
  noteId: string;
  characterName: string;
  contentHtml: string;
  updatedByName: string;
}

export function subscribePlayerNote(
  noteId: string,
  onUpdate: (note: RemotePlayerNote | null) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  if (!isValidPlayerNoteId(noteId)) {
    return () => {};
  }

  const path = `playerNotes/${noteId}`;
  const ref = doc(db, 'playerNotes', noteId);

  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate(null);
        return;
      }
      const data = snapshot.data();
      const profile = getPlayerNoteCharacterById(noteId);
      const characterName =
        typeof data?.characterName === 'string' && data.characterName.trim()
          ? data.characterName.trim().slice(0, MAX_CHARACTER_NAME_LENGTH)
          : profile?.name || noteId;

      onUpdate({
        noteId,
        characterName,
        contentHtml: sanitizeRichNoteHtml(data?.contentHtml),
        updatedByName: sanitizeAuthorName(data?.updatedByName),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function savePlayerNoteToFirestore(
  noteId: string,
  rawCharacterName: string,
  rawHtml: string,
): Promise<RemotePlayerNote> {
  if (!isValidPlayerNoteId(noteId)) {
    throw new Error('Identificador de anotação inválido.');
  }

  const path = `playerNotes/${noteId}`;
  const ref = doc(db, 'playerNotes', noteId);
  const profile = getPlayerNoteCharacterById(noteId);
  const characterName = (rawCharacterName || profile?.name || noteId)
    .trim()
    .slice(0, MAX_CHARACTER_NAME_LENGTH);
  const contentHtml = sanitizeRichNoteHtml(rawHtml);
  const updatedByName = sanitizeAuthorName('Participante');

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (existingSnap.exists()) {
    try {
      await updateDoc(ref, {
        characterName,
        contentHtml,
        updatedByName,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(ref, {
        noteId,
        characterName,
        contentHtml,
        updatedByName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  return {
    noteId,
    characterName,
    contentHtml,
    updatedByName,
  };
}
