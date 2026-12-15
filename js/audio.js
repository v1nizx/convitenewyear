/**
 * Gerenciador de áudio compatível com WebViews mobile (iOS Safari / Android).
 * - Tenta tocar o arquivo MP3 configurado (ex.: ./assets/music.mp3) com fade-in.
 * - Se o MP3 ainda não existir ou falhar ao carregar, ativa uma trilha ambiente
 *   festiva gerada via Web Audio API para funcionar imediatamente.
 * - Pausa automaticamente quando o usuário sai da aba (ex.: ao abrir o Spotify).
 */
export class AudioManager {
  constructor({ src, volume = 0.18, fadeInSeconds = 3.5, onStateChange } = {}) {
    this.src = src;
    this.targetVolume = Math.max(0.02, Math.min(1, volume));
    this.fadeInSeconds = Math.max(0.3, fadeInSeconds);
    this.onStateChange = onStateChange || (() => {});

    this.mode = "idle"; // "mp3" | "synth" | "idle"
    this.isPlaying = false;
    this.wasPausedByVisibility = false;
    this.fadeRaf = null;

    // Elemento HTML5 Audio (para o MP3 do usuário)
    this.audioEl = null;
    this.mp3Failed = false;
    this.mp3Source = null;
    this.mp3Gain = null;

    if (this.src) {
      this.audioEl = new Audio(this.src);
      this.audioEl.loop = true;
      this.audioEl.preload = "auto";
      this.audioEl.volume = 0;
      this.audioEl.addEventListener("error", () => {
        this.mp3Failed = true;
      });
    } else {
      this.mp3Failed = true;
    }

    // Web Audio API (GainNode para controle real de volume/fade no iOS + fallback sintetizado)
    this.ctx = null;
    this.masterGain = null;
    this.synthInterval = null;
    this.chordIndex = 0;

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.isPlaying) {
        this.wasPausedByVisibility = true;
        this.pause();
      } else if (!document.hidden && this.wasPausedByVisibility) {
        this.wasPausedByVisibility = false;
        this.play();
      }
    });
  }

  /**
   * Deve ser chamado diretamente dentro de um evento de toque/clique do usuário
   * para desbloquear o áudio em navegadores mobile.
   */
  async start() {
    if (this.isPlaying) return;

    if (this.audioEl && !this.mp3Failed) {
      try {
        this.#connectMp3Gain();
        this.#prepareFadeStart();
        await this.audioEl.play();
        this.mode = "mp3";
        this.isPlaying = true;
        this.#fadeInMp3(this.fadeInSeconds);
        this.onStateChange(true);
        return;
      } catch {
        this.mp3Failed = true;
      }
    }

    this.#startSynth();
  }

  async play() {
    if (this.isPlaying) return;
    if (this.mode === "mp3" && this.audioEl && !this.mp3Failed) {
      try {
        this.#connectMp3Gain();
        this.#prepareFadeStart();
        await this.audioEl.play();
        this.isPlaying = true;
        this.#fadeInMp3(Math.min(1.5, this.fadeInSeconds));
        this.onStateChange(true);
        return;
      } catch {
        // Fallback se necessário
      }
    }
    this.#startSynth();
  }

  pause() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    cancelAnimationFrame(this.fadeRaf);

    if (this.mode === "mp3" && this.audioEl) {
      this.audioEl.pause();
      if (this.mp3Gain && this.ctx) {
        const now = this.ctx.currentTime;
        this.mp3Gain.gain.cancelScheduledValues(now);
        this.mp3Gain.gain.setValueAtTime(0, now);
      } else {
        this.audioEl.volume = 0;
      }
    } else if (this.mode === "synth") {
      this.#stopSynthLoop();
      if (this.ctx && this.ctx.state === "running") {
        this.ctx.suspend().catch(() => {});
      }
    }

    this.onStateChange(false);
  }

  toggle() {
    this.wasPausedByVisibility = false;
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  /**
   * Conecta o <audio> a um GainNode do Web Audio API para que o controle de volume
   * e o fade-in funcionem inclusive no iOS Safari / WebViews (onde audio.volume é fixo).
   */
  #connectMp3Gain() {
    if (this.mp3Gain || !this.audioEl) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      this.mp3Source = this.ctx.createMediaElementSource(this.audioEl);
      this.mp3Gain = this.ctx.createGain();
      this.mp3Gain.gain.value = 0;
      this.mp3Source.connect(this.mp3Gain);
      this.mp3Gain.connect(this.ctx.destination);
      this.audioEl.volume = 1;
    } catch {
      this.mp3Gain = null;
    }
  }

  #prepareFadeStart() {
    cancelAnimationFrame(this.fadeRaf);
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (this.mp3Gain && this.ctx) {
      const now = this.ctx.currentTime;
      this.mp3Gain.gain.cancelScheduledValues(now);
      this.mp3Gain.gain.setValueAtTime(0, now);
    } else if (this.audioEl) {
      this.audioEl.volume = 0;
    }
  }

  #fadeInMp3(durationSec) {
    cancelAnimationFrame(this.fadeRaf);
    if (!this.audioEl) return;

    // Caminho principal (Web Audio GainNode — funciona em iOS, Android e Desktop)
    if (this.mp3Gain && this.ctx) {
      const now = this.ctx.currentTime;
      const steps = 64;
      const curve = new Float32Array(steps);
      for (let i = 0; i < steps; i += 1) {
        const t = i / (steps - 1);
        curve[i] = this.targetVolume * (t * t); // curva suave ease-in
      }
      this.mp3Gain.gain.cancelScheduledValues(now);
      this.mp3Gain.gain.setValueAtTime(0, now);
      this.mp3Gain.gain.setValueCurveAtTime(curve, now, durationSec);
      return;
    }

    // Fallback (HTMLAudioElement.volume via requestAnimationFrame)
    const startTime = performance.now();
    const durationMs = durationSec * 1000;
    const tick = (now) => {
      if (!this.audioEl || !this.isPlaying) return;
      const t = Math.min(1, (now - startTime) / durationMs);
      this.audioEl.volume = this.targetVolume * (t * t);
      if (t < 1) {
        this.fadeRaf = requestAnimationFrame(tick);
      }
    };
    this.fadeRaf = requestAnimationFrame(tick);
  }

  #startSynth() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(this.targetVolume * 0.32, now + 1.2);

    this.mode = "synth";
    this.isPlaying = true;
    this.onStateChange(true);

    // Progressão suave e festiva (Cmaj9 -> Fmaj7 -> Am9 -> G6)
    const chords = [
      [261.63, 329.63, 392.0, 493.88, 587.33],
      [174.61, 261.63, 329.63, 440.0, 523.25],
      [220.0, 261.63, 329.63, 392.0, 493.88],
      [196.0, 246.94, 293.66, 392.0, 493.88],
    ];

    const playChord = () => {
      if (!this.isPlaying || !this.ctx) return;
      const t0 = this.ctx.currentTime;
      const notes = chords[this.chordIndex % chords.length];
      this.chordIndex += 1;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === notes.length - 1 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, t0 + idx * 0.09);

        const noteStart = t0 + idx * 0.09;
        const peak = idx === 0 ? 0.18 : 0.11;
        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.linearRampToValueAtTime(peak, noteStart + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0008, noteStart + 3.4);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(noteStart);
        osc.stop(noteStart + 3.5);
      });
    };

    this.#stopSynthLoop();
    playChord();
    this.synthInterval = setInterval(playChord, 3200);
  }

  #stopSynthLoop() {
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
  }
}
