import {
  deleteVoiceAnswer,
  deleteVoiceCandidate,
  deleteVoiceOffer,
  OnlineVoicePresence,
  OnlineVoiceSignal,
  publishVoiceAnswer,
  publishVoiceCandidate,
  publishVoiceOffer,
  setVoicePresence,
  subscribeToVoiceAnswers,
  subscribeToVoiceCandidates,
  subscribeToVoiceOffers,
  subscribeToVoicePresence,
} from './firebase';

type PeerConnectionEntry = {
  connection: RTCPeerConnection;
  sessionId: string;
  audioElement: HTMLAudioElement | null;
  audioSource: MediaStreamAudioSourceNode | null;
};

type CandidateSubscription = { sessionId: string; unsubscribe: () => void };

export type VoiceChatStatus = { activePeers: number; connectedPeers: number; audioPlaybackBlocked: boolean };

const PRESENCE_TIMEOUT_MS = 30_000;
const PRESENCE_REFRESH_MS = 8_000;

export class RoomVoiceChat {
  private readonly connections = new Map<string, PeerConnectionEntry>();
  private readonly candidateSubscriptions = new Map<string, CandidateSubscription>();
  private readonly sentCandidateIds = new Map<string, string[]>();
  private readonly pendingCandidates = new Map<string, { sessionId: string; values: RTCIceCandidateInit[] }>();
  private readonly activePresence = new Map<string, OnlineVoicePresence>();
  private readonly pendingOffers = new Map<string, OnlineVoiceSignal<RTCSessionDescriptionInit>>();
  private readonly unsubscriptions: Array<() => void> = [];
  private readonly handledOffers = new Set<string>();
  private participantUids = new Set<string>();
  private heartbeatTimer: number | null = null;
  private audioPlaybackBlocked = false;
  private started = false;
  private stopped = false;

  constructor(
    private readonly roomCode: string,
    private readonly uid: string,
    private readonly sessionId: string,
    private readonly localStream: MediaStream,
    private readonly audioContext: AudioContext,
    private readonly onStatus: (status: VoiceChatStatus) => void,
    private readonly onError: (error: Error) => void,
  ) {}

  setParticipants(uids: string[]) {
    this.participantUids = new Set([...uids, this.uid]);
    void this.reconcilePeers();
  }

  async start() {
    if (this.started) return;
    this.started = true;
    this.stopped = false;
    this.unsubscriptions.push(
      subscribeToVoicePresence(this.roomCode, (presence) => this.updatePresence(presence), (error) => this.onError(error)),
      subscribeToVoiceOffers(this.roomCode, this.uid, (signals) => {
        signals.forEach((signal) => void this.handleOffer(signal));
      }, (error) => this.onError(error)),
      subscribeToVoiceAnswers(this.roomCode, this.uid, (signals) => {
        signals.forEach((signal) => void this.handleAnswer(signal));
      }, (error) => this.onError(error)),
    );
    await setVoicePresence(this.roomCode, this.uid, this.sessionId, true);
    this.heartbeatTimer = window.setInterval(() => {
      if (!this.stopped) void setVoicePresence(this.roomCode, this.uid, this.sessionId, true).catch(this.onError);
      this.pruneExpiredPresence();
    }, PRESENCE_REFRESH_MS);
  }

  async stop() {
    if (this.stopped) return;
    this.stopped = true;
    this.started = false;
    if (this.heartbeatTimer !== null) window.clearInterval(this.heartbeatTimer);
    this.heartbeatTimer = null;
    this.unsubscriptions.splice(0).forEach((unsubscribe) => unsubscribe());
    this.candidateSubscriptions.forEach(({ unsubscribe }) => unsubscribe());
    this.candidateSubscriptions.clear();
    const peerUids = [...new Set([...this.connections.keys(), ...this.participantUids])].filter((uid) => uid !== this.uid);
    this.connections.forEach((entry) => {
      entry.connection.onicecandidate = null;
      entry.connection.ontrack = null;
      entry.connection.close();
      entry.audioElement?.pause();
      if (entry.audioElement) entry.audioElement.srcObject = null;
      entry.audioSource?.disconnect();
    });
    this.connections.clear();
    this.audioPlaybackBlocked = false;
    this.onStatus({ activePeers: 0, connectedPeers: 0, audioPlaybackBlocked: false });
    await Promise.allSettled([
      setVoicePresence(this.roomCode, this.uid, this.sessionId, false),
      ...peerUids.flatMap((peerUid) => [
        deleteVoiceOffer(this.roomCode, peerUid, this.uid),
        deleteVoiceAnswer(this.roomCode, peerUid, this.uid),
        deleteVoiceOffer(this.roomCode, this.uid, peerUid),
        deleteVoiceAnswer(this.roomCode, this.uid, peerUid),
        ...(this.sentCandidateIds.get(peerUid) ?? []).map((candidateId) =>
          deleteVoiceCandidate(this.roomCode, peerUid, this.uid, candidateId)),
      ]),
    ]);
    this.sentCandidateIds.clear();
    this.pendingCandidates.clear();
    this.pendingOffers.clear();
    this.activePresence.clear();
  }

  private updatePresence(presence: OnlineVoicePresence[]) {
    const now = Date.now();
    this.activePresence.clear();
    presence.forEach((entry) => {
      if (entry.active && entry.sessionId && entry.updatedAt > 0 && now - entry.updatedAt <= PRESENCE_TIMEOUT_MS) {
        this.activePresence.set(entry.uid, entry);
      }
    });
    void this.reconcilePeers();
    this.pendingOffers.forEach((signal, key) => {
      const senderPresence = this.activePresence.get(signal.from);
      if (senderPresence?.sessionId === signal.fromSession) {
        this.pendingOffers.delete(key);
        void this.handleOffer(signal);
      } else if (senderPresence && senderPresence.sessionId !== signal.fromSession) {
        this.pendingOffers.delete(key);
      }
    });
  }

  private pruneExpiredPresence() {
    const now = Date.now();
    let changed = false;
    this.activePresence.forEach((entry, uid) => {
      if (now - entry.updatedAt > PRESENCE_TIMEOUT_MS) {
        this.activePresence.delete(uid);
        changed = true;
      }
    });
    if (changed) void this.reconcilePeers();
  }

  private async reconcilePeers() {
    if (!this.started || this.stopped || !this.uid) return;
    const freshPeers = new Map<string, OnlineVoicePresence>();
    this.activePresence.forEach((entry, peerUid) => {
      if (peerUid !== this.uid && this.participantUids.has(peerUid) && Date.now() - entry.updatedAt <= PRESENCE_TIMEOUT_MS) {
        freshPeers.set(peerUid, entry);
      }
    });

    this.connections.forEach((entry, peerUid) => {
      if (freshPeers.get(peerUid)?.sessionId !== entry.sessionId) this.closePeer(peerUid);
    });
    this.candidateSubscriptions.forEach(({ sessionId, unsubscribe }, peerUid) => {
      if (freshPeers.get(peerUid)?.sessionId !== sessionId) {
        unsubscribe();
        this.candidateSubscriptions.delete(peerUid);
      }
    });

    for (const [peerUid, presence] of freshPeers) {
      this.watchCandidates(peerUid, presence.sessionId);
      if (this.uid.localeCompare(peerUid) < 0 && !this.connections.has(peerUid)) {
        void this.createOffer(peerUid, presence.sessionId);
      }
    }
    this.notifyStatus(freshPeers.size);
  }

  private watchCandidates(peerUid: string, peerSessionId: string) {
    const existing = this.candidateSubscriptions.get(peerUid);
    if (existing?.sessionId === peerSessionId) return;
    existing?.unsubscribe();
    const unsubscribe = subscribeToVoiceCandidates(this.roomCode, this.uid, peerUid, (signals) => {
      signals.forEach((signal) => void this.handleCandidate(signal));
    }, (error) => this.onError(error));
    this.candidateSubscriptions.set(peerUid, { sessionId: peerSessionId, unsubscribe });
  }

  private makePeerConnection(peerUid: string, peerSessionId: string): PeerConnectionEntry {
    const existing = this.connections.get(peerUid);
    if (existing?.sessionId === peerSessionId) return existing;
    if (existing) this.closePeer(peerUid);
    const connection = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    const entry: PeerConnectionEntry = { connection, sessionId: peerSessionId, audioElement: null, audioSource: null };
    this.connections.set(peerUid, entry);
    this.localStream.getAudioTracks().forEach((track) => connection.addTrack(track, this.localStream));
    connection.onicecandidate = (event) => {
      if (!event.candidate || this.stopped || this.connections.get(peerUid) !== entry) return;
      void this.sendCandidate(peerUid, peerSessionId, event.candidate.toJSON());
    };
    connection.ontrack = (event) => {
      if (this.connections.get(peerUid) !== entry) return;
      const remoteStream = event.streams[0] ?? new MediaStream([event.track]);
      if (entry.audioElement) entry.audioElement.srcObject = remoteStream;
      else {
        const audio = new Audio();
        audio.autoplay = true;
        audio.setAttribute('playsinline', '');
        audio.volume = 1;
        audio.srcObject = remoteStream;
        entry.audioElement = audio;
      }
      void this.playRemoteAudio(entry);
    };
    connection.onconnectionstatechange = () => {
      if (this.connections.get(peerUid) !== entry) return;
      this.notifyStatus();
      if (connection.connectionState === 'failed') {
        this.closePeer(peerUid);
        window.setTimeout(() => void this.reconcilePeers(), 1800);
      }
    };
    this.notifyStatus();
    return entry;
  }

  async enableAudio() {
    try {
      if (this.audioContext.state !== 'running') await this.audioContext.resume();
      const audioElements = [...this.connections.values()]
        .map((entry) => entry.audioElement)
        .filter((audio): audio is HTMLAudioElement => Boolean(audio));
      await Promise.all(audioElements.map((audio) => audio.play()));
      this.audioPlaybackBlocked = false;
    } catch {
      this.audioPlaybackBlocked = true;
    }
    this.notifyStatus();
  }

  private async playRemoteAudio(entry: PeerConnectionEntry) {
    if (!entry.audioElement) return;
    try {
      await entry.audioElement.play();
      this.audioPlaybackBlocked = false;
    } catch {
      try {
        if (this.audioContext.state !== 'running') await this.audioContext.resume();
        if (!entry.audioSource && entry.audioElement.srcObject instanceof MediaStream) {
          entry.audioSource = this.audioContext.createMediaStreamSource(entry.audioElement.srcObject);
          entry.audioSource.connect(this.audioContext.destination);
        }
        this.audioPlaybackBlocked = this.audioContext.state !== 'running';
      } catch {
        this.audioPlaybackBlocked = true;
      }
    }
    this.notifyStatus();
  }

  private async createOffer(peerUid: string, peerSessionId: string) {
    if (this.stopped || this.connections.has(peerUid)) return;
    const entry = this.makePeerConnection(peerUid, peerSessionId);
    try {
      const offer = await entry.connection.createOffer();
      await entry.connection.setLocalDescription(offer);
      if (this.stopped || this.connections.get(peerUid) !== entry) return;
      const description = entry.connection.localDescription ?? offer;
      await publishVoiceOffer(this.roomCode, peerUid, this.uid, this.sessionId, peerSessionId, { type: description.type, sdp: description.sdp ?? '' });
    } catch (error) {
      if (!this.stopped) this.onError(error instanceof Error ? error : new Error('Could not connect the microphone.'));
      this.closePeer(peerUid);
    }
  }

  private async handleOffer(signal: OnlineVoiceSignal<RTCSessionDescriptionInit>) {
    const presence = this.activePresence.get(signal.from);
    if (signal.to !== this.uid || signal.toSession !== this.sessionId || !this.participantUids.has(signal.from)) return;
    if (presence?.sessionId !== signal.fromSession) {
      if (!presence) this.pendingOffers.set(signal.from + ':' + signal.id, signal);
      return;
    }
    const offerKey = signal.from + ':' + signal.fromSession + ':' + signal.id;
    if (this.handledOffers.has(offerKey)) return;
    this.handledOffers.add(offerKey);
    const entry = this.makePeerConnection(signal.from, signal.fromSession);
    try {
      await entry.connection.setRemoteDescription(signal.payload);
      await this.flushCandidates(signal.from, signal.fromSession, entry.connection);
      const answer = await entry.connection.createAnswer();
      await entry.connection.setLocalDescription(answer);
      if (this.stopped || this.connections.get(signal.from) !== entry) return;
      const description = entry.connection.localDescription ?? answer;
      await publishVoiceAnswer(this.roomCode, signal.from, this.uid, this.sessionId, signal.fromSession, { type: description.type, sdp: description.sdp ?? '' });
      await deleteVoiceOffer(this.roomCode, this.uid, signal.from).catch(() => {});
    } catch (error) {
      this.handledOffers.delete(offerKey);
      if (!this.stopped) this.onError(error instanceof Error ? error : new Error('Could not answer a voice connection.'));
      this.closePeer(signal.from);
    }
  }

  private async handleAnswer(signal: OnlineVoiceSignal<RTCSessionDescriptionInit>) {
    const presence = this.activePresence.get(signal.from);
    const entry = this.connections.get(signal.from);
    if (signal.to !== this.uid || signal.toSession !== this.sessionId || presence?.sessionId !== signal.fromSession || !entry || entry.sessionId !== signal.fromSession) return;
    try {
      if (entry.connection.currentRemoteDescription) return;
      await entry.connection.setRemoteDescription(signal.payload);
      await this.flushCandidates(signal.from, signal.fromSession, entry.connection);
      await deleteVoiceAnswer(this.roomCode, this.uid, signal.from).catch(() => {});
    } catch (error) {
      if (!this.stopped) this.onError(error instanceof Error ? error : new Error('Could not finish a voice connection.'));
      this.closePeer(signal.from);
    }
  }

  private async handleCandidate(signal: OnlineVoiceSignal<RTCIceCandidateInit>) {
    const presence = this.activePresence.get(signal.from);
    if (signal.to !== this.uid || signal.toSession !== this.sessionId || presence?.sessionId !== signal.fromSession) {
      await deleteVoiceCandidate(this.roomCode, this.uid, signal.from, signal.id).catch(() => {});
      return;
    }
    const entry = this.connections.get(signal.from);
    if (!entry || entry.sessionId !== signal.fromSession || !entry.connection.remoteDescription) {
      const pending = this.pendingCandidates.get(signal.from);
      if (!pending || pending.sessionId !== signal.fromSession) this.pendingCandidates.set(signal.from, { sessionId: signal.fromSession, values: [signal.payload] });
      else pending.values.push(signal.payload);
      await deleteVoiceCandidate(this.roomCode, this.uid, signal.from, signal.id).catch(() => {});
      return;
    }
    await entry.connection.addIceCandidate(signal.payload).catch(() => {});
    await deleteVoiceCandidate(this.roomCode, this.uid, signal.from, signal.id).catch(() => {});
  }

  private async flushCandidates(peerUid: string, peerSessionId: string, connection: RTCPeerConnection) {
    const pending = this.pendingCandidates.get(peerUid);
    if (!pending || pending.sessionId !== peerSessionId) return;
    this.pendingCandidates.delete(peerUid);
    await Promise.all(pending.values.map((candidate) => connection.addIceCandidate(candidate).catch(() => {})));
  }

  private async sendCandidate(peerUid: string, peerSessionId: string, candidate: RTCIceCandidateInit) {
    try {
      const cleanCandidate: RTCIceCandidateInit = {
        candidate: candidate.candidate ?? '',
        sdpMid: candidate.sdpMid ?? null,
        sdpMLineIndex: candidate.sdpMLineIndex ?? null,
        usernameFragment: candidate.usernameFragment ?? null,
      };
      const id = await publishVoiceCandidate(this.roomCode, peerUid, this.uid, this.sessionId, peerSessionId, cleanCandidate);
      const ids = this.sentCandidateIds.get(peerUid) ?? [];
      ids.push(id);
      this.sentCandidateIds.set(peerUid, ids);
    } catch (error) {
      if (!this.stopped) this.onError(error instanceof Error ? error : new Error('Could not send voice connection details.'));
    }
  }

  private closePeer(peerUid: string) {
    const entry = this.connections.get(peerUid);
    if (entry) {
      this.connections.delete(peerUid);
      entry.connection.onicecandidate = null;
      entry.connection.ontrack = null;
      entry.connection.close();
      entry.audioElement?.pause();
      if (entry.audioElement) entry.audioElement.srcObject = null;
      entry.audioSource?.disconnect();
    }
    this.pendingCandidates.delete(peerUid);
    this.notifyStatus();
  }

  private notifyStatus(activePeers?: number) {
    const activeCount = activePeers ?? [...this.activePresence.keys()].filter((uid) => uid !== this.uid && this.participantUids.has(uid)).length;
    const connectedCount = [...this.connections.values()].filter((entry) => entry.connection.connectionState === 'connected').length;
    this.onStatus({ activePeers: activeCount, connectedPeers: connectedCount, audioPlaybackBlocked: this.audioPlaybackBlocked });
  }
}
