import {useEffect, useRef} from 'react';

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  color: string;
  hasCross: boolean;
}

export function StarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = 0;
    let height = 0;
    let stars: Star[] = [];

    const createStars = (w: number, h: number): Star[] => {
      const count = Math.min(130, Math.max(55, Math.round((w * h) / 6800)));
      const palette = ['#fff8e6', '#f7f2e3', '#d7e4fb', '#ffebc2'];

      return Array.from({length: count}, (_, i) => {
        const isBright = i % 15 === 0;
        return {
          x: Math.random() * w,
          y: Math.random() * h * 0.92,
          radius: isBright ? 1.55 + Math.random() * 0.9 : 0.65 + Math.random() * 1.15,
          baseAlpha: isBright ? 0.65 + Math.random() * 0.3 : 0.28 + Math.random() * 0.5,
          twinkleSpeed: 0.45 + Math.random() * 1.1,
          phase: Math.random() * Math.PI * 2,
          color: palette[i % palette.length],
          hasCross: isBright,
        };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = createStars(width, height);
    };

    const draw = (timeMs: number) => {
      const t = timeMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        const pulse = prefersReducedMotion
          ? 0.82
          : 0.5 + 0.5 * Math.sin(t * star.twinkleSpeed + star.phase);
        const alpha = star.baseAlpha * (0.35 + 0.65 * pulse);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();

        if (star.hasCross) {
          const glow = ctx.createRadialGradient(
            star.x,
            star.y,
            0,
            star.x,
            star.y,
            star.radius * 4.5,
          );
          glow.addColorStop(0, star.color);
          glow.addColorStop(1, 'transparent');
          ctx.globalAlpha = alpha * 0.32;
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius * 4.5, 0, Math.PI * 2);
          ctx.fill();

          const arm = star.radius * (3.2 + pulse * 1.4);
          ctx.globalAlpha = alpha * 0.55;
          ctx.strokeStyle = star.color;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(star.x - arm, star.y);
          ctx.lineTo(star.x + arm, star.y);
          ctx.moveTo(star.x, star.y - arm);
          ctx.lineTo(star.x, star.y + arm);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        animationId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    draw(0);

    window.addEventListener('resize', resize);
    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}
