import {useEffect, useRef} from 'react';

type ParticleKind = 'heart' | 'star' | 'spark';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  swayPhase: number;
  swayAmp: number;
  kind: ParticleKind;
  color: string;
}

interface CelebrationCanvasProps {
  burstKey: number;
  originRef: React.RefObject<HTMLElement | null>;
}

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  const s = size * 0.5;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.65);
  ctx.bezierCurveTo(-s * 1.15, s * 0.05, -s * 1.2, -s * 0.95, 0, -s * 0.3);
  ctx.bezierCurveTo(s * 1.2, -s * 0.95, s * 1.15, s * 0.05, 0, s * 0.65);
  ctx.closePath();
  ctx.fill();
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, size: number) {
  const outer = size * 0.58;
  const inner = outer * 0.28;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outer : inner;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

export function CelebrationCanvas({burstKey, originRef}: CelebrationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (burstKey === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rect = originRef.current?.getBoundingClientRect();
    const ox = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5;
    const oy = rect ? rect.top + rect.height * 0.28 : window.innerHeight * 0.46;

    const heartColors = ['#f6b1b8', '#ffd8b0', '#f79da6', '#ffe3a3'];
    const starColors = ['#fff6cc', '#f6d573', '#ffe599', '#e5b646'];

    const burstCount = prefersReducedMotion ? 16 : 44;
    for (let i = 0; i < burstCount; i++) {
      const roll = Math.random();
      const kind: ParticleKind = roll < 0.36 ? 'heart' : roll < 0.72 ? 'star' : 'spark';
      const spreadAngle = -Math.PI / 2 + (Math.random() - 0.5) * 1.15;
      const speed =
        kind === 'spark'
          ? 70 + Math.random() * 145
          : 52 + Math.random() * 118;

      particlesRef.current.push({
        x: ox + (Math.random() - 0.5) * 34,
        y: oy + (Math.random() - 0.5) * 10,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - 22,
        size:
          kind === 'heart'
            ? 14 + Math.random() * 11
            : kind === 'star'
              ? 12 + Math.random() * 12
              : 2.5 + Math.random() * 3.5,
        alpha: 1,
        life: 0,
        maxLife: 2.1 + Math.random() * 1.8,
        rotation: (Math.random() - 0.5) * 0.7,
        vRot: (Math.random() - 0.5) * 1.4,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 12 + Math.random() * 20,
        kind,
        color:
          kind === 'heart'
            ? heartColors[i % heartColors.length]
            : starColors[i % starColors.length],
      });
    }

    let lastTime = performance.now();
    window.cancelAnimationFrame(rafRef.current);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;

        const progress = p.life / p.maxLife;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 - 12 * dt;
        p.x += p.vx * dt + Math.sin(p.life * 2.4 + p.swayPhase) * p.swayAmp * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;

        const fadeIn = Math.min(1, progress / 0.12);
        const fadeOut = 1 - Math.pow(Math.max(0, (progress - 0.45) / 0.55), 1.8);
        const alpha = fadeIn * fadeOut;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;

        if (p.kind === 'heart') {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          drawHeart(ctx, p.size);
        } else if (p.kind === 'star') {
          ctx.shadowColor = '#ffe8a3';
          ctx.shadowBlur = 12;
          drawFourPointStar(ctx, p.size);
        } else {
          ctx.shadowColor = '#fff0b3';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        alive.push(p);
      }

      particlesRef.current = alive;
      if (alive.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [burstKey, originRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}
