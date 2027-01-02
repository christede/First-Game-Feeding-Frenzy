// Musik und Klänge, komplett selbst erzeugt (keine fremden Aufnahmen). Die Musik folgt dem Spiel:
// ruhig in der Stadt, treibend beim Tauchen, dichter bei Nova und Sternenregen, dunkel bei Gefahr.
const Sound = {
  ac: null, mode: 'city', heat: 0, danger: 0, step: 0, next: 0, beat: 0,
  wake() {
    try {
      if (!this.ac) { const a = this.ac = new (window.AudioContext || webkitAudioContext); this.out = a.createDynamicsCompressor(); this.out.connect(a.destination); this.mus = a.createGain(); this.mus.gain.value = 0; this.mus.connect(this.out); this.sfx = a.createGain(); this.sfx.gain.value = .9; this.sfx.connect(this.out);
        const d = a.createDelay(1), f = a.createGain(), w = a.createGain(); d.delayTime.value = .33; f.gain.value = .34; w.gain.value = .3; this.echo = d; d.connect(f).connect(d); d.connect(w).connect(this.mus);
        const n = this.noiseB = a.createBuffer(1, a.sampleRate, a.sampleRate), q = n.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; setInterval(() => this.run(), 60); }
      if (this.ac.state !== 'running' && !document.hidden) this.ac.resume().catch(() => { });
    } catch { }
  },
  ok() { return this.ac?.state === 'running'; },
  tone(f, t, d, type, v, bus, to) { const a = this.ac, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.012, d / 4)); g.gain.exponentialRampToValueAtTime(.0006, t + d); o.connect(g).connect(bus); o.start(t); o.stop(t + d + .03); return g; },
  noise(t, d, f0, f1, v, bus, type = 'bandpass', q = 1) { const a = this.ac, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.noiseB; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .15); g.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(b).connect(g).connect(bus); s.start(t, Math.random() * .8); s.stop(t + d + .03); },
  // Akkorde und Melodie als Stufen einer Molltonleiter, 8 Takte zu 16 Schritten
  CH: [0, 5, 2, 6, 0, 5, 3, 4], LEAD: '7--9--b-9---7---|4--5--7-----5---|9--b--9-7---5---|6---8---b-------|7--9--b-e---b---|c--b--9---7-----|a---8-a-c-a-8---|b-----9-8-------'.split('|'),
  ROOT: [220, 196, 233.08], hz(n, w) { const s = [0, 2, 3, 5, 7, 8, 10]; return this.ROOT[w] * 2 ** ((s[((n % 7) + 7) % 7] + 12 * Math.floor(n / 7)) / 12); },
  run() {
    if (!this.ok()) return; const a = this.ac, on = S.set.music && !document.hidden, dive = this.mode === 'dive', w = dive ? S.world : 0; this.mus.gain.setTargetAtTime(on ? (this.mode === 'dead' ? .05 : .5) : 0, a.currentTime, .25); if (!on) { this.next = 0; return; }
    if (this.next < a.currentTime) this.next = a.currentTime + .05; const hot = this.heat > .5, len = 60 / (dive ? hot ? 138 : 120 : 88) / 4;
    while (this.next < a.currentTime + .18) {
      const t = this.next, i = this.step % 16, bar = (this.step >> 4) % 8, c = this.CH[bar], M = this.mus;
      if (i === 0) for (const k of [0, 2, 4]) { const g = this.tone(this.hz(c + k, w), t, len * 17, 'triangle', .05, M); g.connect(this.echo); }
      if (i % (dive ? 2 : 4) === 0) { const n = [0, 2, 4, 7, 4, 2, 9, 4][(i / 2 | 0) % 8]; this.tone(this.hz(c + n + 7, w), t, .22, 'sine', dive ? .055 : .07, M).connect(this.echo); }
      const L = this.LEAD[bar][i]; if (L !== '-' && (dive || this.step >> 7 & 1)) { const f = this.hz(parseInt(L, 16), w); this.tone(f, t, len * 3.4, dive ? 'square' : 'sine', dive ? .028 : .06, M).connect(this.echo); if (hot) this.tone(f * 2, t, len * 2, 'triangle', .03, M); }
      if (dive) {
        if ([0, 3, 6, 8, 11, 14].includes(i)) this.tone(this.hz(c - 14, w), t, len * 2.1, 'sawtooth', .075, M);
        if (i % 4 === 0 && (hot || i % 8 === 0)) this.tone(150, t, .16, 'sine', .42, M, 42);
        if (i % 8 === 4) this.noise(t, .13, 1900, 900, .12, M); if (i % 2 || hot) this.noise(t, .035, 8000, 7000, hot ? .06 : .035, M, 'highpass');
        if (this.danger > .25 && i % 4 === 0) this.tone(this.hz(c - 14, w) * 1.06, t, len * 4, 'sawtooth', .05 * this.danger, M);
      }
      this.step++; this.next += len;
    }
    if (dive && this.danger > .2 && S.set.sound && a.currentTime > this.beat) { const t = a.currentTime; this.tone(68, t, .17, 'sine', .5 * this.danger, this.sfx, 40); this.tone(60, t + .19, .2, 'sine', .36 * this.danger, this.sfx, 36); this.beat = t + 1.05 - this.danger * .55; }
  },
  play(k, x = 0) {
    if (!S.set.sound || !this.ok()) return; const t = this.ac.currentTime, B = this.sfx, seq = (ns, d, type, v, len = 1.6) => ns.forEach((f, i) => this.tone(f, t + i * d, d * len, type, v, B));
    ({
      food: () => this.tone(440 * 2 ** ([0, 2, 4, 7, 9][x % 5] / 12 + Math.min(2, x / 20 | 0)), t, .09, 'sine', .1, B), eat: () => { this.noise(t, .12, 2400, 300, .5, B); this.tone(190, t, .16, 'square', .13, B, 70); this.tone(520, t + .07, .13, 'triangle', .14, B, 900); },
      star: () => seq([880, 1318, 1760], .07, 'triangle', .13, 2.6), coin: () => seq([990, 1320], .06, 'triangle', .13), chest: () => seq([523, 659, 784, 1046, 1318], .08, 'triangle', .15, 2), rain: () => seq([1760, 1480, 1318, 1100, 880, 1318, 1760], .07, 'sine', .12, 3),
      boost: () => { this.noise(t, .5, 350, 2600, .34, B, 'bandpass', .8); this.tone(120, t, .35, 'sawtooth', .05, B, 340); }, nova: () => { this.noise(t, .9, 200, 6000, .4, B); this.tone(80, t, .9, 'sawtooth', .14, B, 640); seq([523, 784, 1046, 1568], .09, 'square', .06, 3); }, novaEnd: () => this.tone(700, t, .5, 'triangle', .12, B, 140), warn: () => seq([311, 293], .12, 'sawtooth', .09),
      die: () => { this.noise(t, .5, 1800, 90, .6, B); this.tone(300, t, .6, 'sawtooth', .13, B, 50); [[440, .55], [415, .8], [349, 1.05], [329, 1.3], [220, 1.65]].forEach(([f, d], i) => { this.tone(f, t + d, i > 3 ? 1.3 : .36, 'triangle', .2, B); this.tone(f / 2, t + d, i > 3 ? 1.4 : .34, 'sine', .16, B); }); },
      build: () => { seq([180, 240, 360], .07, 'square', .07); this.noise(t, .1, 900, 300, .25, B); }, shake: () => seq([262, 311, 392, 466, 523, 622], .13, 'triangle', .11), wow: () => seq([523, 659, 784, 1046, 1318, 1568], .09, 'triangle', .15, 3), tap: () => this.tone(560, t, .05, 'sine', .07, B)
    })[k]?.();
  }};
const snd = (k, x) => Sound.play(k, x);
addEventListener('pointerup', () => Sound.wake(), true); addEventListener('keydown', () => Sound.wake(), true); document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.ac?.suspend().catch(() => { }); else if (Sound.ac) Sound.wake(); });
