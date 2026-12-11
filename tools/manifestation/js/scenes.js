/**
 * Manifestation — the five canvas scenes.
 *
 * Each export returns a draw function for canvas.js's scene(). Scenes that
 * follow the scroll take a getter for their progress (0→1) so main.js owns
 * all scroll measuring and the scenes stay pure drawing.
 */

import { colors, alpha, lerp, smooth, reducedMotion } from './canvas.js';

const TAU = Math.PI * 2;

/** A deterministic 0→1 value per index, so "random" layouts don't jump. */
const hash = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function gradientStroke(ctx, w) {
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, alpha(colors.accent, 0));
  g.addColorStop(0.18, colors.accent);
  g.addColorStop(0.5, colors.accent2);
  g.addColorStop(0.82, colors.accent);
  g.addColorStop(1, alpha(colors.accent, 0));
  return g;
}

/** Draw y = f(x) across the canvas as one path. */
function strokeWave(ctx, w, f, step = 3) {
  ctx.beginPath();
  for (let x = 0; x <= w + step; x += step) {
    const y = f(Math.min(x, w));
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

// ---------- 1. The balance: a string that settles ----------
// "Good with it, good without it": the line starts out shaking and comes
// to rest, level, with only a faint breath left in it.

export function balance() {
  return (ctx, { w, h, t }) => {
    const mid = h / 2;
    const pad = Math.min(48, w * 0.08);
    const span = w - pad * 2;
    const settle = reducedMotion.matches ? 0 : Math.exp(-t * 0.55);
    const amp = h * 0.3 * settle + h * 0.025;

    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = gradientStroke(ctx, w);
    ctx.shadowColor = colors.accent;
    ctx.shadowBlur = 12;
    strokeWave(ctx, w, (x) => {
      if (x < pad || x > w - pad) return mid;
      const u = (x - pad) / span;
      const env = Math.sin(Math.PI * u);
      return mid + amp * env * Math.sin(TAU * u * 1.5 - t * 4.2) * Math.cos(t * 1.1);
    });

    // The two ends and the fulcrum.
    ctx.shadowBlur = 16;
    ctx.fillStyle = colors.accent2;
    for (const x of [pad, w - pad]) {
      ctx.beginPath();
      ctx.arc(x, mid, 5, 0, TAU);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = alpha(colors.dim, 0.7);
    ctx.beginPath();
    ctx.moveTo(w / 2, mid + 10);
    ctx.lineTo(w / 2 - 9, mid + 24);
    ctx.lineTo(w / 2 + 9, mid + 24);
    ctx.closePath();
    ctx.fill();
  };
}

// ---------- 2. Frequency: the wave that gains energy ----------

export function frequency(getProgress, getMid = () => 0.5) {
  return (ctx, { w, h, t }) => {
    const p = getProgress();
    const energy = 0.18 + 0.82 * smooth(0, 0.75, p);
    const mid = h * getMid();
    const layers = [
      { amp: 1, k: 0, speed: 1.4, width: 2.6, a: 0.95, glow: 22 },
      { amp: 0.7, k: 0.9, speed: 2.1, width: 1.6, a: 0.45, glow: 0 },
      { amp: 0.45, k: 1.9, speed: 2.9, width: 1, a: 0.3, glow: 0 },
    ];
    ctx.lineCap = 'round';
    layers.forEach((l, i) => {
      const amp = Math.min(h, w * 0.55) * (0.05 + 0.17 * energy) * l.amp;
      const cycles = 1.6 + 5.5 * energy + l.k;
      ctx.lineWidth = l.width;
      ctx.globalAlpha = l.a;
      ctx.strokeStyle = gradientStroke(ctx, w);
      ctx.shadowColor = colors.accent;
      ctx.shadowBlur = l.glow * energy;
      strokeWave(ctx, w, (x) => {
        const u = x / w;
        const env = Math.pow(Math.sin(Math.PI * u), 0.9);
        return mid + amp * env * Math.sin(TAU * cycles * u - t * l.speed * (1 + energy) + i * 1.3);
      });
    });
    ctx.globalAlpha = 1;
  };
}

// ---------- 3. The seven keys: seven waves coming into phase ----------
// Each key is its own wave. Out of alignment they run at different speeds,
// wavelengths and phases, so their sum is interference. As each key
// aligns, it locks onto one shared wave, and the composite below clears up.

export function keys(getProgress, onAlign) {
  const COUNT = 7;
  const phase = Array.from({ length: COUNT }, (_, i) => hash(i) * TAU);

  return (ctx, { w, h, t, dt }) => {
    const p = getProgress();
    const aligned = [];
    const a = Array.from({ length: COUNT }, (_, i) => {
      const v = smooth(i / COUNT, (i + 0.55) / COUNT, p);
      if (v > 0.98) aligned.push(i);
      return v;
    });
    const active = Math.min(COUNT - 1, Math.floor(p * COUNT));
    onAlign(aligned.length, active);

    const baseCycles = 3;
    const baseSpeed = 1.8;
    const top = h * 0.36;
    const bottom = h * 0.78;
    const compAmp = h * 0.085;

    // Advance each key's own phase so changing speed never jumps.
    const params = a.map((ai, i) => {
      const r = hash(i + 11);
      const speed = lerp(baseSpeed * (0.35 + 1.5 * r), baseSpeed, ai);
      phase[i] += speed * dt;
      const sharedPhase = t * baseSpeed;
      return {
        cycles: lerp(baseCycles * (0.55 + 1.1 * hash(i + 23)), baseCycles, ai),
        phase: lerp(phase[i], sharedPhase, ai),
        wobble: (1 - ai) * 0.35 * Math.sin(t * (0.8 + r * 1.7) + i),
        ai,
      };
    });

    const wave = (pr, u) => Math.sin(TAU * pr.cycles * u - pr.phase + pr.wobble);
    const env = (u) => Math.pow(Math.sin(Math.PI * u), 0.8);

    // Seven key waves, overlaid in one band.
    ctx.lineCap = 'round';
    params.forEach((pr, i) => {
      const isActive = i === active && p < 0.999;
      ctx.lineWidth = isActive ? 2.4 : 1.2;
      ctx.strokeStyle = pr.ai > 0.5 ? colors.accent : colors.dim;
      ctx.globalAlpha = isActive ? 0.95 : 0.22 + 0.35 * pr.ai;
      ctx.shadowColor = colors.accent;
      ctx.shadowBlur = isActive ? 14 : 0;
      strokeWave(ctx, w, (x) => top + compAmp * env(x / w) * wave(pr, x / w), 4);
    });

    // The composite: their average, plus noise that fades as they align.
    const mean = a.reduce((s, v) => s + v, 0) / COUNT;
    ctx.globalAlpha = 1;
    ctx.lineWidth = 2 + 1.5 * mean;
    ctx.strokeStyle = gradientStroke(ctx, w);
    ctx.shadowColor = colors.accent;
    ctx.shadowBlur = 24 * mean * mean;
    strokeWave(ctx, w, (x) => {
      const u = x / w;
      let sum = 0;
      for (const pr of params) sum += wave(pr, u);
      const noise = (1 - mean) * 0.55 * Math.sin(x * 0.21 + t * 9) * Math.sin(x * 0.047 - t * 3.3);
      return bottom + compAmp * 1.6 * env(u) * (sum / COUNT + noise);
    }, 2);

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = colors.dim;
    ctx.font = '600 11px Inter, system-ui, sans-serif';
    ctx.letterSpacing = '1.5px';
    ctx.fillText('THE SEVEN KEYS', 4, top - compAmp - 18);
    ctx.fillText('YOUR FREQUENCY', 4, bottom - compAmp * 1.6 - 18);
    ctx.globalAlpha = 1;
  };
}

// ---------- 4. The chain: attention → vibration → frequency → reality ----------
// One continuous scene driven by a stage value s from 0 to 3:
//   0  attention: light converging on a single point
//   1  vibration: irregular ripples leaving that point
//   2  frequency: the ripples settle into a steady rhythm
//   3  reality:   the energy condenses into a solid form (steam → ice)

export function chain(getStage) {
  const N = 320;
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));
  const particles = Array.from({ length: N }, (_, j) => ({
    angle: hash(j) * TAU,
    ring: hash(j + 500),
    target: { r: Math.sqrt((j + 0.5) / N), angle: j * GOLDEN },
    size: 1 + hash(j + 900) * 1.6,
  }));

  return (ctx, { w, h, t }) => {
    const s = getStage();
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) * 0.46;
    const solidR = R * 0.38;

    const focus = 1 - smooth(0.7, 1.4, s); // attention rays
    const ripple = smooth(0.45, 1.1, s) * (1 - smooth(2.35, 2.95, s));
    const regular = smooth(1.25, 2.05, s); // vibration → frequency
    const matter = smooth(2.05, 2.9, s); // → physical reality
    const solid = smooth(2.6, 3, s);

    // Attention: rays of light converging on one point.
    if (focus > 0.01) {
      const RAYS = 22;
      for (let i = 0; i < RAYS; i++) {
        const ang = (i / RAYS) * TAU + 0.2 * hash(i);
        const ox = cx + Math.cos(ang) * R * 1.25;
        const oy = cy + Math.sin(ang) * R * 1.25;
        const g = ctx.createLinearGradient(ox, oy, cx, cy);
        g.addColorStop(0, alpha(colors.accent, 0));
        g.addColorStop(1, alpha(colors.accent2, 0.55 * focus));
        ctx.strokeStyle = g;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        // A spark of light travelling inward along each ray.
        const k = 1 - ((t * 0.45 + hash(i + 40)) % 1);
        ctx.fillStyle = alpha(colors.accent2, focus * (1 - k) * 0.9);
        ctx.beginPath();
        ctx.arc(cx + (ox - cx) * k, cy + (oy - cy) * k, 1.8, 0, TAU);
        ctx.fill();
      }
    }

    // Vibration and frequency: ripples, irregular at first, then rhythmic.
    if (ripple > 0.01) {
      const RINGS = 10;
      const visible = lerp(2.5, RINGS, regular);
      for (let j = 0; j < RINGS; j++) {
        if (j > visible) break;
        const jitter = (1 - regular) * (hash(j + 70) - 0.5) * 0.5;
        const u = (t * lerp(0.16, 0.22, regular) + j / RINGS + jitter + 10) % 1;
        const r = u * R;
        const fade = (1 - u) * ripple * (j + 1 > visible ? visible - j : 1);
        ctx.strokeStyle = alpha(j % 2 ? colors.accent2 : colors.accent, 0.75 * fade);
        ctx.lineWidth = lerp(1, 2.2, regular) * (1 - u * 0.6);
        ctx.beginPath();
        if (regular < 0.99) {
          // An irregular ring wobbles; a regular one is a clean circle.
          const wob = (1 - regular) * 6;
          for (let k = 0; k <= 64; k++) {
            const a = (k / 64) * TAU;
            const rr = r + wob * Math.sin(a * (3 + (j % 3)) + t * 2 + j);
            const x = cx + Math.cos(a) * rr;
            const y = cy + Math.sin(a) * rr;
            if (k === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        } else {
          ctx.arc(cx, cy, r, 0, TAU);
        }
        ctx.stroke();
      }
    }

    // Physical reality: particles leave the rings and condense into a form.
    if (matter > 0.01) {
      for (const pt of particles) {
        const u = (t * 0.2 + pt.ring) % 1;
        const fx = cx + Math.cos(pt.angle) * u * R;
        const fy = cy + Math.sin(pt.angle) * u * R;
        const tx = cx + Math.cos(pt.target.angle) * pt.target.r * solidR;
        const ty = cy + Math.sin(pt.target.angle) * pt.target.r * solidR;
        const e = matter * matter * (3 - 2 * matter);
        ctx.fillStyle = alpha(colors.accent2, matter * (1 - solid * 0.6));
        ctx.beginPath();
        ctx.arc(lerp(fx, tx, e), lerp(fy, ty, e), pt.size, 0, TAU);
        ctx.fill();
      }
    }
    if (solid > 0.01) {
      const g = ctx.createRadialGradient(cx - solidR * 0.35, cy - solidR * 0.4, solidR * 0.1, cx, cy, solidR);
      g.addColorStop(0, alpha(colors.accent2, 0.95 * solid));
      g.addColorStop(0.55, alpha(colors.accent, 0.85 * solid));
      g.addColorStop(1, alpha(colors.accent, 0.25 * solid));
      ctx.fillStyle = g;
      ctx.shadowColor = colors.accent;
      ctx.shadowBlur = 40 * solid;
      ctx.beginPath();
      ctx.arc(cx, cy, solidR, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // The point of attention itself, always there at the centre.
    const core = lerp(4, 9, smooth(0, 1, s)) * (1 - solid);
    if (core > 0.2) {
      const pulse = 1 + 0.15 * Math.sin(t * 3);
      ctx.fillStyle = colors.accent2;
      ctx.shadowColor = colors.accent2;
      ctx.shadowBlur = 26;
      ctx.beginPath();
      ctx.arc(cx, cy, core * pulse, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  };
}

// ---------- 5. Outro: a calm line, with light travelling along it ----------

export function calm() {
  return (ctx, { w, h, t }) => {
    const mid = h / 2;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = gradientStroke(ctx, w);
    strokeWave(ctx, w, (x) => mid + 1.5 * Math.sin((x / w) * TAU * 2 - t * 0.8), 6);
    const x = ((t * 0.08) % 1.2 - 0.1) * w;
    const g = ctx.createRadialGradient(x, mid, 0, x, mid, 60);
    g.addColorStop(0, alpha(colors.accent2, 0.55));
    g.addColorStop(1, alpha(colors.accent2, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - 60, mid - 60, 120, 120);
  };
}

