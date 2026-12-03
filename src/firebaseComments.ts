import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  isValidNpcCommentId,
  sanitizeAuthorName,
  sanitizeNpcCommentContent,
} from './npcCommentsData';

const existingApps = getApps();
const app = existingApps.length > 0 ? getApp() : initializeApp(firebaseConfig);

function createFirestoreClient(): Firestore {
  if (typeof window !== 'undefined') {
    try {
      return initializeFirestore(
        app,
        {
          experimentalForceLongPolling: true,
        },
        firebaseConfig.firestoreDatabaseId,
      );
    } catch {
      return getFirestore(app, firebaseConfig.firestoreDatabaseId);
    }
  }
  return getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

export const db = createFirestoreClient();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      return;
    } catch (error) {
      const isOfflineError =
        error instanceof Error &&
        error.message.includes('the client is offline');

      if (!isOfflineError) {
        return;
      }

      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }

      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export interface RemoteNpcComment {
  npcId: string;
  content: string;
  updatedByName: string;
}

export function subscribeNpcComment(
  npcId: string,
  onUpdate: (comment: RemoteNpcComment | null) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  if (!isValidNpcCommentId(npcId)) {
    return () => {};
  }

  const path = `npcComments/${npcId}`;
  const ref = doc(db, 'npcComments', npcId);

  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate(null);
        return;
      }
      const data = snapshot.data();
      onUpdate({
        npcId,
        content: sanitizeNpcCommentContent(data?.content),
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

export async function saveNpcCommentToFirestore(
  npcId: string,
  rawContent: string,
): Promise<RemoteNpcComment> {
  if (!isValidNpcCommentId(npcId)) {
    throw new Error('Identificador de NPC inválido.');
  }

  const path = `npcComments/${npcId}`;
  const ref = doc(db, 'npcComments', npcId);
  const content = sanitizeNpcCommentContent(rawContent);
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
        content,
        updatedByName,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(ref, {
        npcId,
        content,
        updatedByName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  return {
    npcId,
    content,
    updatedByName,
  };
}
