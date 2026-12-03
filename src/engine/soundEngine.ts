/**
 * Lightweight Web Audio Synthesizer for wooden dice clacks, pawn hops,
 * card flip swooshes, kulintang pentatonic coin chimes, clay pops, and victory fanfare.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private backgroundMusic: HTMLAudioElement | null = null;
  private musicEnabled = false;
  public muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.backgroundMusic?.pause();
    else if (this.musicEnabled) this.playBackgroundMusic();
  }

  public startBahayKuboMusic(): void {
    this.musicEnabled = true;
    this.playBackgroundMusic();
  }

  public stopBahayKuboMusic(): void {
    this.musicEnabled = false;
    if (!this.backgroundMusic) return;
    this.backgroundMusic.pause();
    this.backgroundMusic.currentTime = 0;
  }

  private playBackgroundMusic(): void {
    if (!this.musicEnabled || this.muted || typeof window === 'undefined') return;
    if (!this.backgroundMusic) {
      this.backgroundMusic = new Audio('/audio/bahay-kubo-instrumental.mp3');
      this.backgroundMusic.loop = true;
      this.backgroundMusic.preload = 'auto';
      this.backgroundMusic.volume = 0.3;
    }
    if (this.backgroundMusic.paused) void this.backgroundMusic.play().catch(() => {});
  }

  private playTone(
    freq: number,
    duration = 0.12,
    type: OscillatorType = 'sine',
    gainVal = 0.12,
    delay = 0
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public diceRoll(): void {
    [0, 0.06, 0.13, 0.21, 0.3].forEach((d, i) => {
      this.playTone(220 + i * 35 + Math.random() * 50, 0.05, 'triangle', 0.11, d);
    });
  }

  public pawnHop(step = 0): void {
    this.playTone(300 + (step % 6) * 28, 0.07, 'triangle', 0.12);
  }

  public cardFlip(): void {
    this.playTone(520, 0.06, 'sine', 0.08, 0);
    this.playTone(740, 0.08, 'sine', 0.07, 0.04);
  }

  public gainMoney(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 0.18, 'triangle', 0.12, i * 0.06);
    });
  }

  public loseMoney(): void {
    this.playTone(330, 0.14, 'sawtooth', 0.07, 0);
    this.playTone(247, 0.22, 'sawtooth', 0.07, 0.12);
  }

  public clayPop(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public jackpot(): void {
    [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach((f, i) => {
      this.playTone(f, 0.25, 'triangle', 0.14, i * 0.07);
    });
  }

  public defeat(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const notes = [
      { delay: 0, from: 392, to: 294, duration: 0.24 },
      { delay: 0.29, from: 370, to: 247, duration: 0.29 },
      { delay: 0.65, from: 349, to: 174, duration: 0.72 },
    ];

    notes.forEach(({ delay, from, to, duration }) => {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const vibrato = ctx.createOscillator();
      const vibratoDepth = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(from, start);
      osc.frequency.exponentialRampToValueAtTime(to, start + duration);
      vibrato.type = 'sine';
      vibrato.frequency.setValueAtTime(5.5, start);
      vibratoDepth.gain.setValueAtTime(5, start);
      vibrato.connect(vibratoDepth);
      vibratoDepth.connect(osc.frequency);
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(1.4, start);
      filter.frequency.setValueAtTime(1150, start);
      filter.frequency.exponentialRampToValueAtTime(520, start + duration * 0.42);
      filter.frequency.exponentialRampToValueAtTime(880, start + duration * 0.76);
      filter.frequency.exponentialRampToValueAtTime(390, start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.13, start + 0.025);
      gain.gain.setValueAtTime(0.1, start + duration * 0.58);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.03);
      vibrato.start(start);
      vibrato.stop(start + duration + 0.03);
    });
  }
  public victory(): void {
    [523.25, 659.25, 783.99, 659.25, 1046.5, 1174.66, 1318.5].forEach((f, i) => {
      this.playTone(f, 0.28, 'triangle', 0.15, i * 0.11);
    });
  }
}

export const sfx = new SoundEngine();
