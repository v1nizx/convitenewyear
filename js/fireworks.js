/**
 * Céu estrelado e fogos de artifício dourados em Canvas (leve para mobile).
 */
export class SkyEffects {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.stars = [];
    this.particles = [];
    this.rafId = null;

    this.#resize();
    window.addEventListener("resize", () => this.#resize(), { passive: true });

    if (this.reducedMotion) {
      this.#drawStaticStars();
    } else {
      this.#loop(0);
    }
  }

  /**
   * Dispara uma sequência de fogos dourados ao abrir o envelope.
   */
  celebrate() {
    if (this.reducedMotion) return;
    const bursts = [
      { delay: 0, x: this.width * 0.5, y: this.height * 0.32, count: 44 },
      { delay: 260, x: this.width * 0.24, y: this.height * 0.22, count: 32 },
      { delay: 520, x: this.width * 0.78, y: this.height * 0.25, count: 34 },
    ];

    bursts.forEach(({ delay, x, y, count }) => {
      setTimeout(() => this.#spawnBurst(x, y, count), delay);
    });
  }

  #resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const starCount = Math.min(75, Math.floor((this.width * this.height) / 6500));
    this.stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: Math.random() * 1.45 + 0.45,
      baseAlpha: Math.random() * 0.55 + 0.2,
      speed: Math.random() * 0.0022 + 0.0008,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.55,
    }));

    if (this.reducedMotion) {
      this.#drawStaticStars();
    }
  }

  #spawnBurst(cx, cy, count) {
    const palette = ["#f6e19b", "#d4af37", "#fff6d6", "#ffcf70", "#f4b860"];
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = Math.random() * 3.2 + 1.1;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        radius: Math.random() * 2.2 + 1.1,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: Math.random() * 0.015 + 0.011,
      });
    }
  }

  #drawStaticStars() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    for (const s of this.stars) {
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      this.ctx.fillStyle = s.gold
        ? `rgba(246, 225, 155, ${s.baseAlpha})`
        : `rgba(255, 255, 255, ${s.baseAlpha})`;
      this.ctx.fill();
    }
  }

  #loop(time) {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Estrelas cintilantes
    for (const s of this.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
      const alpha = s.baseAlpha * twinkle;
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      this.ctx.fillStyle = s.gold
        ? `rgba(246, 225, 155, ${alpha})`
        : `rgba(255, 255, 255, ${alpha})`;
      this.ctx.fill();
    }

    // Partículas dos fogos
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 0.045;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.alpha);
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color;
      this.ctx.shadowColor = p.color;
      this.ctx.shadowBlur = 8;
      this.ctx.fill();
      this.ctx.restore();
    }

    this.rafId = requestAnimationFrame((t) => this.#loop(t));
  }
}
