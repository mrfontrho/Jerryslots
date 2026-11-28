/**
 * Every sound is synthesized with WebAudio (no audio files): reel ticks and stops,
 * win jingles, Jerry's bark, munching, hearts and a little bonus tune.
 */
type Wave = OscillatorType;

class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicTimer: number | null = null;
  muted = false;

  constructor() {
    try { this.muted = localStorage.getItem('jhb-muted') === '1'; } catch { /* storage unavailable */ }
  }

  /** Must be called from a user gesture (browsers block audio until then). */
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') void this.ctx.resume(); return; }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
  }

  setMuted(m: boolean) {
    this.muted = m;
    try { localStorage.setItem('jhb-muted', m ? '1' : '0'); } catch { /* ignore */ }
    if (this.master) this.master.gain.value = m ? 0 : 0.5;
  }

  private tone(freq: number, dur: number, opts: { type?: Wave; vol?: number; at?: number; slideTo?: number; attack?: number } = {}) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + (opts.at ?? 0);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t + dur);
    const v = opts.vol ?? 0.3;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (opts.attack ?? 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private noise(dur: number, opts: { at?: number; vol?: number; freq?: number; q?: number; type?: BiquadFilterType } = {}) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + (opts.at ?? 0);
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = opts.type ?? 'bandpass';
    f.frequency.value = opts.freq ?? 1000;
    f.Q.value = opts.q ?? 1;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(opts.vol ?? 0.3, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t);
  }

  click() { this.tone(900, 0.05, { type: 'square', vol: 0.06 }); }
  spinStart() { this.noise(0.25, { freq: 600, q: 0.7, vol: 0.12 }); }
  reelStop(i: number) {
    this.tone(160 - i * 8, 0.09, { type: 'triangle', vol: 0.35 });
    this.noise(0.05, { freq: 2400, vol: 0.08 });
  }
  tease() { this.tone(440, 0.6, { type: 'sawtooth', vol: 0.05, slideTo: 880 }); }
  special() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.18, { type: 'triangle', vol: 0.18, at: i * 0.06 })); }

  win(size: 'small' | 'medium' | 'big') {
    const notes = size === 'small' ? [659, 784] : size === 'medium' ? [523, 659, 784, 1047] : [523, 659, 784, 1047, 1319, 1568];
    notes.forEach((f, i) => this.tone(f, 0.22, { type: 'triangle', vol: 0.22, at: i * 0.09 }));
    if (size === 'big') notes.forEach((f, i) => this.tone(f / 2, 0.3, { type: 'square', vol: 0.05, at: i * 0.09 }));
  }

  /** A small-dog "yip": a quick falling pitch through a vocal-ish filter. */
  bark(at = 0, pitch = 1) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(720 * pitch, t);
    osc.frequency.exponentialRampToValueAtTime(1100 * pitch, t + 0.03);
    osc.frequency.exponentialRampToValueAtTime(420 * pitch, t + 0.14);
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 2.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(f).connect(g).connect(this.master);
    osc.start(t); osc.stop(t + 0.2);
    this.noise(0.08, { at, freq: 1800, q: 1.5, vol: 0.12 });
  }

  /** Mama calling from offscreen, using the device's speech voice when it has one. */
  call(text: string) {
    if (this.muted) return;
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      const u = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices();
      const female = voices.find((v) => /en/i.test(v.lang) && /female|samantha|victoria|karen|moira|tessa|zira|google us english/i.test(v.name));
      if (female) u.voice = female;
      u.pitch = 1.25;
      u.rate = 0.85;
      u.volume = 1;
      synth.cancel();
      synth.speak(u);
    } catch { /* speech not available */ }
  }

  /** Warm up speech on a user gesture (iOS only speaks after one). */
  primeSpeech() {
    try {
      const synth = window.speechSynthesis;
      if (!synth || this.spoke) return;
      this.spoke = true;
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      synth.speak(u);
    } catch { /* ignore */ }
  }
  private spoke = false;

  munch() { for (let i = 0; i < 3; i++) this.noise(0.06, { at: i * 0.12, freq: 900 + i * 200, q: 3, vol: 0.25 }); }
  step() { this.tone(300, 0.06, { type: 'triangle', vol: 0.12 }); }
  heart() { this.tone(880, 0.12, { type: 'sine', vol: 0.2 }); this.tone(1320, 0.18, { type: 'sine', vol: 0.15, at: 0.07 }); }
  plate() { this.tone(1568, 0.1, { type: 'triangle', vol: 0.15 }); this.tone(2093, 0.15, { type: 'triangle', vol: 0.1, at: 0.05 }); }
  link() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.2, { type: 'sine', vol: 0.2, at: i * 0.08 })); }
  tick() { this.tone(1200, 0.03, { type: 'square', vol: 0.04 }); }

  /** Simple looping bonus melody. */
  startMusic(kind: 'walk' | 'heart') {
    this.stopMusic();
    if (!this.ctx) return;
    const walk = [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784, 659, 587, 523, 494];
    const heart = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 880, 784, 698, 659];
    const seq = kind === 'walk' ? walk : heart;
    const beat = kind === 'walk' ? 0.2 : 0.26;
    let i = 0;
    const play = () => {
      const f = seq[i % seq.length];
      this.tone(f, beat * 0.9, { type: 'triangle', vol: 0.07 });
      if (i % 4 === 0) this.tone(f / 4, beat * 1.8, { type: 'sine', vol: 0.09 });
      i++;
    };
    play();
    this.musicTimer = window.setInterval(play, beat * 1000);
  }
  stopMusic() {
    if (this.musicTimer !== null) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }
}

export const sound = new Sound();
