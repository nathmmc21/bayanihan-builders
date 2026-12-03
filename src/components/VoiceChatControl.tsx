import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, Mic, MicOff, PhoneOff, Volume2 } from 'lucide-react';
import type { OnlineBuilder } from '../services/firebase';
import type { RoomVoiceChat } from '../services/roomVoiceChat';

type VoiceState = 'off' | 'connecting' | 'active' | 'error';

export function VoiceChatControl({ roomCode, participants }: { roomCode: string; participants: OnlineBuilder[] }) {
  const [voiceState, setVoiceState] = useState<VoiceState>('off');
  const [muted, setMuted] = useState(false);
  const [activePeers, setActivePeers] = useState(0);
  const [connectedPeers, setConnectedPeers] = useState(0);
  const [audioPlaybackBlocked, setAudioPlaybackBlocked] = useState(false);
  const [message, setMessage] = useState('');
  const controllerRef = useRef<RoomVoiceChat | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const participantsRef = useRef(participants);
  const mountedRef = useRef(true);
  participantsRef.current = participants;

  useEffect(() => {
    controllerRef.current?.setParticipants(participants.map((participant) => participant.uid));
  }, [participants]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const controller = controllerRef.current;
      controllerRef.current = null;
      void controller?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      const audioContext = audioContextRef.current;
      audioContextRef.current = null;
      if (audioContext && audioContext.state !== 'closed') void audioContext.close();
    };
  }, []);

  const joinVoice = async () => {
    if (voiceState === 'connecting' || voiceState === 'active') return;
    setVoiceState('connecting');
    setMessage('');
    setActivePeers(0);
    setConnectedPeers(0);
    setAudioPlaybackBlocked(false);
    let stream: MediaStream | null = null;
    let audioContext: AudioContext | null = null;
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Voice chat needs the game’s secure HTTPS link and a microphone.');
      }
      audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const permissionRequest = navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: false,
      }).then((approvedStream) => {
        stream = approvedStream;
        return approvedStream;
      });
      const [approvedStream, , firebaseService, voiceService] = await Promise.all([
        permissionRequest,
        audioContext.resume(),
        import('../services/firebase'),
        import('../services/roomVoiceChat'),
      ]);
      stream = approvedStream;
      const signedInUser = await firebaseService.ensureSignedIn();
      if (!signedInUser) throw new Error('Could not connect to the voice room. Please refresh and try again.');
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        if (audioContext.state !== 'closed') await audioContext.close();
        return;
      }
      const sessionId = window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      streamRef.current = stream;
      const controller = new voiceService.RoomVoiceChat(
        roomCode,
        signedInUser.uid,
        sessionId,
        stream,
        audioContext,
        ({ activePeers: activeCount, connectedPeers: connectedCount, audioPlaybackBlocked: playbackBlocked }) => {
          if (!mountedRef.current) return;
          setActivePeers(activeCount);
          setConnectedPeers(connectedCount);
          setAudioPlaybackBlocked(playbackBlocked);
        },
        (error) => {
          if (mountedRef.current) setMessage(error.message);
        },
      );
      controllerRef.current = controller;
      controller.setParticipants(participantsRef.current.map((participant) => participant.uid));
      await controller.start();
      if (mountedRef.current) {
        setMuted(false);
        setVoiceState('active');
      } else {
        void controller.stop();
      }
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      const controller = controllerRef.current;
      controllerRef.current = null;
      if (controller) await controller.stop();
      if (audioContext && audioContext.state !== 'closed') await audioContext.close().catch(() => {});
      audioContextRef.current = null;
      if (!mountedRef.current) return;
      setMessage(error instanceof Error ? error.message : 'Could not start voice chat. Check microphone access and try again.');
      setVoiceState('error');
    }
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    streamRef.current?.getAudioTracks().forEach((track) => { track.enabled = !nextMuted; });
    setMuted(nextMuted);
  };

  const leaveVoice = () => {
    const controller = controllerRef.current;
    controllerRef.current = null;
    void controller?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    const audioContext = audioContextRef.current;
    audioContextRef.current = null;
    if (audioContext && audioContext.state !== 'closed') void audioContext.close();
    setVoiceState('off');
    setMuted(false);
    setActivePeers(0);
    setConnectedPeers(0);
    setAudioPlaybackBlocked(false);
    setMessage('');
  };

  const connectionText = activePeers === 0
    ? 'Join voice on each device to talk.'
    : `${connectedPeers} of ${activePeers} ${activePeers === 1 ? 'builder is' : 'builders are'} connected`;

  return (
    <section className="voice-chat-card" aria-label="Room voice chat">
      <div className="voice-chat-heading">
        <span className={'voice-chat-icon' + (voiceState === 'active' && !muted ? ' is-live' : '')} aria-hidden="true">
          {voiceState === 'active' && !muted ? <Mic size={17} /> : <MicOff size={17} />}
        </span>
        <div><strong>Voice chat</strong><small>{voiceState === 'active' ? (muted ? 'Microphone muted' : 'Microphone on') : 'Online room only'}</small></div>
        {voiceState === 'active' && !muted && <span className="voice-live-dot" aria-label="Microphone is live" />}
      </div>
      {voiceState === 'active' ? (
        <div className="voice-chat-controls">
          <button className={'game-secondary voice-chat-button' + (muted ? '' : ' voice-chat-button-live')} onClick={toggleMute} type="button" aria-pressed={!muted}>
            {muted ? <Mic size={15} /> : <MicOff size={15} />}{muted ? 'Unmute' : 'Mute'}
          </button>
          <button className="game-secondary voice-chat-button" onClick={leaveVoice} type="button"><PhoneOff size={15} />Leave</button>
        </div>
      ) : (
        <button className="game-secondary voice-chat-button" onClick={() => void joinVoice()} type="button" disabled={voiceState === 'connecting'}>
          {voiceState === 'connecting' ? <LoaderCircle size={15} className="voice-chat-spinner" /> : <Mic size={15} />}
          {voiceState === 'connecting' ? 'Connecting…' : 'Join voice'}
        </button>
      )}
      {voiceState === 'active' && audioPlaybackBlocked && (
        <button className="game-secondary voice-chat-button voice-enable-audio" onClick={() => void controllerRef.current?.enableAudio()} type="button">
          <Volume2 size={15} />Enable audio
        </button>
      )}
      <p className="voice-chat-status" aria-live="polite">{voiceState === 'active' ? connectionText : 'Your mic turns on after you join. Each player joins separately.'}</p>
      {message && <p className="voice-chat-message" role="status">{message}</p>}
    </section>
  );
}
