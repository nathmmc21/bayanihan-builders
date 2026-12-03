import { getApps, initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, User } from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, getDoc, getFirestore, onSnapshot, runTransaction, serverTimestamp, setDoc, Unsubscribe } from 'firebase/firestore';
import { GameState } from '../types/game';

export interface OnlineBuilder {
  uid: string;
  name: string;
  token: string;
}

export interface OnlineRoom {
  roomCode: string;
  players: OnlineBuilder[];
  playerLimit: number;
  allowBuildAnyTurn: boolean;
  serializedState: string | null;
}

export interface OnlineRoomSession {
  roomCode: string;
  playerIndex: number;
  players: OnlineBuilder[];
  playerLimit: number;
  allowBuildAnyTurn: boolean;
  initialState: GameState | null;
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const app = isFirebaseConfigured ? getApps()[0] ?? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;

export async function ensureSignedIn(): Promise<User | null> {
  if (!auth) return null;
  if (auth.currentUser) return auth.currentUser;
  const cred = await signInAnonymously(auth);
  return cred.user;
}

function makeRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 5 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
}

function requireFirebase() {
  if (!db) throw new Error('Firebase is not configured. Add your Firebase web app values to .env and restart the app.');
  return db;
}

export async function createOnlineRoom(name: string, token: string, playerLimit = 2, allowBuildAnyTurn = true): Promise<OnlineRoomSession> {
  const firestore = requireFirebase();
  const user = await ensureSignedIn();
  if (!user) throw new Error('Could not sign in to Firebase. Enable Anonymous sign-in in Firebase Authentication.');
  const host = { uid: user.uid, name: name.trim(), token };
  const capacity = Math.max(2, Math.min(4, Math.floor(playerLimit)));

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const roomCode = makeRoomCode();
    const roomRef = doc(firestore, 'bayanihan_rooms', roomCode);
    try {
      await runTransaction(firestore, async (transaction) => {
        const existing = await transaction.get(roomRef);
        if (existing.exists()) throw new Error('ROOM_CODE_TAKEN');
        transaction.set(roomRef, {
          roomCode,
          hostUid: user.uid,
          guestUid: null,
          host,
          guest: null,
          players: [host],
          playerUids: [user.uid],
          playerLimit: capacity,
          allowBuildAnyTurn,
          serializedState: null,
          updatedAt: Date.now(),
        });
      });
      return { roomCode, playerIndex: 0, players: [host], playerLimit: capacity, allowBuildAnyTurn, initialState: null };
    } catch (error) {
      if (error instanceof Error && error.message === 'ROOM_CODE_TAKEN') continue;
      throw error;
    }
  }
  throw new Error('Could not create a room. Please try again.');
}

export async function joinOnlineRoom(roomCodeInput: string, name: string, token: string): Promise<OnlineRoomSession> {
  const firestore = requireFirebase();
  const user = await ensureSignedIn();
  if (!user) throw new Error('Could not sign in to Firebase. Enable Anonymous sign-in in Firebase Authentication.');
  const roomCode = roomCodeInput.trim().toUpperCase();
  const roomRef = doc(firestore, 'bayanihan_rooms', roomCode);

  const participants = await runTransaction(firestore, async (transaction) => {
    const room = await transaction.get(roomRef);
    if (!room.exists()) throw new Error('Room code not found. Check the code and try again.');
    const data = room.data();
    const initialState = typeof data.serializedState === 'string' ? JSON.parse(data.serializedState) as GameState : null;
    const host = data.host as OnlineBuilder;
    if (!host) throw new Error('This room is missing its host information.');
    const players = (Array.isArray(data.players)
      ? data.players
      : [host, data.guest].filter(Boolean)) as OnlineBuilder[];
    const playerUids = Array.isArray(data.playerUids)
      ? data.playerUids as string[]
      : players.map((player) => player.uid);
    const playerLimit = Number.isInteger(data.playerLimit) ? data.playerLimit as number : 2;
    const allowBuildAnyTurn = data.allowBuildAnyTurn === true;
    const existingIndex = players.findIndex((player) => player.uid === user.uid);
    const updatedBuilder = { uid: user.uid, name: name.trim(), token };

    if (existingIndex >= 0) {
      if (players.some((player, index) => index !== existingIndex && player.token === token)) {
        throw new Error('Choose a token that no one else in the room is using.');
      }
      const updatedPlayers = [...players];
      updatedPlayers[existingIndex] = updatedBuilder;
      transaction.update(roomRef, {
        players: updatedPlayers,
        host: existingIndex === 0 ? updatedBuilder : host,
        ...(existingIndex === 1 ? { guest: updatedBuilder } : {}),
        updatedAt: Date.now(),
      });
      return { playerIndex: existingIndex, players: updatedPlayers, playerLimit, allowBuildAnyTurn, initialState };
    }

    if (players.length >= playerLimit) throw new Error('This room is full.');
    if (players.some((player) => player.token === token)) {
      throw new Error('Choose a token that no one else in the room is using.');
    }
    const updatedPlayers = [...players, updatedBuilder];
    const updatedUids = [...playerUids, user.uid];
    transaction.update(roomRef, {
      playerUids: updatedUids,
      players: updatedPlayers,
      ...(updatedPlayers.length === 2 ? { guestUid: user.uid, guest: updatedBuilder } : {}),
      updatedAt: Date.now(),
    });
    return { playerIndex: updatedPlayers.length - 1, players: updatedPlayers, playerLimit, allowBuildAnyTurn, initialState };
  });

  return { roomCode, ...participants };
}

export function subscribeToOnlineRoom(roomCode: string, onRoom: (room: OnlineRoom) => void, onError?: (error: Error) => void): Unsubscribe {
  const firestore = requireFirebase();
  return onSnapshot(doc(firestore, 'bayanihan_rooms', roomCode.toUpperCase()), (snapshot) => {
    if (!snapshot.exists()) return;
    const data = snapshot.data();
    if (!data.host) return;
    const players = (Array.isArray(data.players)
      ? data.players
      : [data.host, data.guest].filter(Boolean)) as OnlineBuilder[];
    onRoom({
      roomCode: data.roomCode,
      players,
      playerLimit: Number.isInteger(data.playerLimit) ? data.playerLimit as number : 2,
      allowBuildAnyTurn: data.allowBuildAnyTurn === true,
      serializedState: (data.serializedState as string | null) ?? null,
    });
  }, (error) => onError?.(error));
}

export async function saveRoomState(roomCode: string, state: GameState): Promise<void> {
  const firestore = requireFirebase();
  await ensureSignedIn();
  await setDoc(doc(firestore, 'bayanihan_rooms', roomCode.toUpperCase()), {
    roomCode: roomCode.toUpperCase(),
    updatedAt: Date.now(),
    serializedState: JSON.stringify(state),
  }, { merge: true });
}

export async function fetchRoomState(roomCode: string): Promise<GameState | null> {
  if (!db) return null;
  await ensureSignedIn();
  const snap = await getDoc(doc(db, 'bayanihan_rooms', roomCode.toUpperCase()));
  if (!snap.exists()) return null;
  const data = snap.data();
  if (!data?.serializedState) return null;
  return JSON.parse(data.serializedState as string) as GameState;
}

export function subscribeToRoomState(
  roomCode: string,
  onState: (state: GameState) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  if (!db) return () => {};
  let unsub: Unsubscribe = () => {};
  let cancelled = false;

  void ensureSignedIn().then(() => {
    if (cancelled || !db) return;
    unsub = onSnapshot(
      doc(db, 'bayanihan_rooms', roomCode.toUpperCase()),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        if (data?.serializedState) {
          try {
            onState(JSON.parse(data.serializedState as string) as GameState);
          } catch {
            // Ignore malformed snapshot
          }
        }
      },
      (err) => {
        console.error('Room sync error:', err);
        onError?.(err);
      }
    );
  }).catch((error: unknown) => {
    if (error instanceof Error) onError?.(error);
  });

  return () => {
    cancelled = true;
    unsub();
  };
}

export interface OnlineVoicePresence {
  uid: string;
  sessionId: string;
  active: boolean;
  updatedAt: number;
}

export interface OnlineVoiceSignal<T> {
  id: string;
  from: string;
  to: string;
  fromSession: string;
  toSession: string;
  payload: T;
}

function voicePath(roomCode: string, ...segments: string[]) {
  return ['bayanihan_rooms', roomCode.toUpperCase(), ...segments] as [string, ...string[]];
}

export function subscribeToVoicePresence(roomCode: string, onPresence: (presence: OnlineVoicePresence[]) => void, onError?: (error: Error) => void): Unsubscribe {
  const firestore = requireFirebase();
  return onSnapshot(collection(firestore, ...voicePath(roomCode, 'voice_presence')), (snapshot) => {
    onPresence(snapshot.docs.map((presenceDoc) => {
      const data = presenceDoc.data({ serverTimestamps: 'estimate' });
      const timestamp = data.updatedAt?.toMillis?.();
      return {
        uid: presenceDoc.id,
        sessionId: typeof data.sessionId === 'string' ? data.sessionId : '',
        active: data.active === true,
        updatedAt: typeof timestamp === 'number' ? timestamp : 0,
      };
    }));
  }, (error) => onError?.(error));
}

export async function setVoicePresence(roomCode: string, uid: string, sessionId: string, active: boolean): Promise<void> {
  const firestore = requireFirebase();
  const presenceRef = doc(firestore, ...voicePath(roomCode, 'voice_presence', uid));
  if (!active) {
    await deleteDoc(presenceRef);
    return;
  }
  await setDoc(presenceRef, { uid, sessionId, active: true, updatedAt: serverTimestamp() });
}

export function subscribeToVoiceOffers(roomCode: string, recipientUid: string, onSignals: (signals: OnlineVoiceSignal<RTCSessionDescriptionInit>[]) => void, onError?: (error: Error) => void): Unsubscribe {
  const firestore = requireFirebase();
  const offers = collection(firestore, ...voicePath(roomCode, 'voice', recipientUid, 'offers'));
  return onSnapshot(offers, (snapshot) => onSignals(snapshot.docChanges().map((change) => {
    const data = change.doc.data();
    return { id: change.doc.id, from: data.from, to: data.to, fromSession: data.fromSession, toSession: data.toSession, payload: data.offer };
  }).filter((signal) => signal && typeof signal.from === 'string')), (error) => onError?.(error));
}

export function subscribeToVoiceAnswers(roomCode: string, recipientUid: string, onSignals: (signals: OnlineVoiceSignal<RTCSessionDescriptionInit>[]) => void, onError?: (error: Error) => void): Unsubscribe {
  const firestore = requireFirebase();
  const answers = collection(firestore, ...voicePath(roomCode, 'voice', recipientUid, 'answers'));
  return onSnapshot(answers, (snapshot) => onSignals(snapshot.docChanges().map((change) => {
    const data = change.doc.data();
    return { id: change.doc.id, from: data.from, to: data.to, fromSession: data.fromSession, toSession: data.toSession, payload: data.answer };
  }).filter((signal) => signal && typeof signal.from === 'string')), (error) => onError?.(error));
}

export function subscribeToVoiceCandidates(roomCode: string, recipientUid: string, senderUid: string, onSignals: (signals: OnlineVoiceSignal<RTCIceCandidateInit>[]) => void, onError?: (error: Error) => void): Unsubscribe {
  const firestore = requireFirebase();
  const candidates = collection(firestore, ...voicePath(roomCode, 'voice', recipientUid, 'candidates', senderUid, 'items'));
  return onSnapshot(candidates, (snapshot) => onSignals(snapshot.docChanges()
    .filter((change) => change.type === 'added')
    .map((change) => {
      const data = change.doc.data();
      return { id: change.doc.id, from: data.from, to: data.to, fromSession: data.fromSession, toSession: data.toSession, payload: data.candidate };
    })), (error) => onError?.(error));
}

export async function publishVoiceOffer(roomCode: string, recipientUid: string, senderUid: string, fromSession: string, toSession: string, offer: RTCSessionDescriptionInit): Promise<void> {
  const firestore = requireFirebase();
  await setDoc(doc(firestore, ...voicePath(roomCode, 'voice', recipientUid, 'offers', senderUid)), {
    from: senderUid, to: recipientUid, fromSession, toSession, offer, createdAt: Date.now(),
  });
}

export async function publishVoiceAnswer(roomCode: string, recipientUid: string, senderUid: string, fromSession: string, toSession: string, answer: RTCSessionDescriptionInit): Promise<void> {
  const firestore = requireFirebase();
  await setDoc(doc(firestore, ...voicePath(roomCode, 'voice', recipientUid, 'answers', senderUid)), {
    from: senderUid, to: recipientUid, fromSession, toSession, answer, createdAt: Date.now(),
  });
}

export async function publishVoiceCandidate(roomCode: string, recipientUid: string, senderUid: string, fromSession: string, toSession: string, candidate: RTCIceCandidateInit): Promise<string> {
  const firestore = requireFirebase();
  const candidateRef = await addDoc(collection(firestore, ...voicePath(roomCode, 'voice', recipientUid, 'candidates', senderUid, 'items')), {
    from: senderUid, to: recipientUid, fromSession, toSession, candidate, createdAt: Date.now(),
  });
  return candidateRef.id;
}

export async function deleteVoiceOffer(roomCode: string, recipientUid: string, senderUid: string): Promise<void> {
  await deleteDoc(doc(requireFirebase(), ...voicePath(roomCode, 'voice', recipientUid, 'offers', senderUid)));
}

export async function deleteVoiceAnswer(roomCode: string, recipientUid: string, senderUid: string): Promise<void> {
  await deleteDoc(doc(requireFirebase(), ...voicePath(roomCode, 'voice', recipientUid, 'answers', senderUid)));
}

export async function deleteVoiceCandidate(roomCode: string, recipientUid: string, senderUid: string, candidateId: string): Promise<void> {
  await deleteDoc(doc(requireFirebase(), ...voicePath(roomCode, 'voice', recipientUid, 'candidates', senderUid, 'items', candidateId)));
}
