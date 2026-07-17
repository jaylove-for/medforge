"use client";

import { useEffect, useRef, memo, useId } from 'react';
import './DotField.css';

const TWO_PI = Math.PI * 2;

const DotField = memo(({
  dotRadius = 1.2,
  dotSpacing = 16,
  cursorRadius = 400,
  bulgeStrength = 55,
  gradientFrom = 'rgba(52, 211, 153, 0.18)',
  gradientTo = 'rgba(16, 185, 129, 0.08)',
  glowColor = '#0a0f14',
  ...rest
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<SVGCircleElement>(null);
  const dotsRef = useRef<Array<{ax:number,sy:number,sx:number,ay:number}>>([]);
  const mouseRef = useRef({ x: -9999, y: -9999, prevX: -9999, prevY: -9999, speed: 0 });
  const rafRef = useRef<number | null>(null);
  const sizeRef = useRef({ w: 0, h: 0, offsetX: 0, offsetY: 0 });
  const glowOpacity = useRef(0);
  const engagement = useRef(0);
  const propsRef = useRef({ dotRadius, dotSpacing, cursorRadius, bulgeStrength, gradientFrom, gradientTo });
  propsRef.current = { dotRadius, dotSpacing, cursorRadius, bulgeStrength, gradientFrom, gradientTo };
  // Store velocity per dot for inertia
  const velRef = useRef<Float64Array>(new Float64Array(0));
  const glowId = `dot-field-glow-${useId()}`;

  useEffect(() => {
    const canvas = canvasRef.current;
    const glowEl = glowRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true })!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function doResize() {
      const rect = canvas.parentElement!.getBoundingClientRect();
      const w = rect.width, h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h, offsetX: rect.left + window.scrollX, offsetY: rect.top + window.scrollY };
      buildDots(w, h);
    }

    function buildDots(w: number, h: number) {
      const p = propsRef.current;
      const step = p.dotRadius + p.dotSpacing;
      const cols = Math.floor(w / step), rows = Math.floor(h / step);
      const padX = (w % step) / 2, padY = (h % step) / 2;
      const dots: Array<{ax:number,sx:number,ay:number,sy:number}> = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const ax = padX + col * step + step / 2;
          const ay = padY + row * step + step / 2;
          dots.push({ ax, ay, sx: ax, sy: ay });
        }
      }
      dotsRef.current = dots;
      velRef.current = new Float64Array(dots.length * 2);
    }

    function onMouseMove(e: MouseEvent) {
      const s = sizeRef.current;
      mouseRef.current.x = e.pageX - s.offsetX;
      mouseRef.current.y = e.pageY - s.offsetY;
    }
    function updateSpeed() {
      const m = mouseRef.current;
      const dx = m.prevX - m.x, dy = m.prevY - m.y;
      m.speed += (Math.sqrt(dx*dx+dy*dy) - m.speed) * 0.5;
      if (m.speed < 0.001) m.speed = 0;
      m.prevX = m.x; m.prevY = m.y;
    }
    const speedTimer = setInterval(updateSpeed, 20);

    function tick() {
      const dots = dotsRef.current, m = mouseRef.current;
      const { w, h } = sizeRef.current, p = propsRef.current;
      const targetEng = Math.min(m.speed / 5, 1);
      engagement.current += (targetEng - engagement.current) * 0.06;
      const eng = Math.max(engagement.current, 0);
      glowOpacity.current += (eng - glowOpacity.current) * 0.08;
      if (glowEl) {
        glowEl.setAttribute('cx', String(m.x));
        glowEl.setAttribute('cy', String(m.y));
        glowEl.style.opacity = String(glowOpacity.current);
      }
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, p.gradientFrom);
      grad.addColorStop(1, p.gradientTo);
      ctx.fillStyle = grad;

      const cr = p.cursorRadius, crSq = cr * cr, rad = p.dotRadius / 2;
      const vel = velRef.current;
      ctx.beginPath();
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dx = m.x - d.sx, dy = m.y - d.sy;
        // Get velocity for this dot
        const vx = vel[i * 2], vy = vel[i * 2 + 1];
        // Friction: slow down each frame
        vel[i * 2] = vx * 0.92;
        vel[i * 2 + 1] = vy * 0.92;
        // Cursor repels dots with inverse-distance force
        if (dx * dx + dy * dy < crSq && dx * dx + dy * dy > 1 && eng > 0.01) {
          const dist = Math.sqrt(dx * dx + dy * dy);
          const force = (1 - dist / cr) * 2.5 * eng;
          vel[i * 2] -= (dx / dist) * force;
          vel[i * 2 + 1] -= (dy / dist) * force;
        }
        // Spring back toward anchor
        vel[i * 2] += (d.ax - d.sx) * 0.06;
        vel[i * 2 + 1] += (d.ay - d.sy) * 0.06;
        // Move
        d.sx += vel[i * 2];
        d.sy += vel[i * 2 + 1];
        ctx.moveTo(d.sx + rad, d.sy);
        ctx.arc(d.sx, d.sy, rad, 0, TWO_PI);
      }
      ctx.fill();
      rafRef.current = requestAnimationFrame(tick);
    }

    doResize();
    window.addEventListener('resize', doResize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current!);
      clearInterval(speedTimer);
      window.removeEventListener('resize', doResize);
      window.removeEventListener('mousemove', onMouseMove);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="dot-field-container" {...rest}>
      <canvas ref={canvasRef} className="dot-field-canvas" />
      <svg className="dot-field-svg">
        <defs>
          <radialGradient id={glowId}>
            <stop offset="0%" stopColor={glowColor} />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <circle ref={glowRef} cx="-9999" cy="-9999" r={140} fill={`url(#${glowId})`} style={{ opacity: 0 }} />
      </svg>
    </div>
  );
});

DotField.displayName = 'DotField';
export default DotField;
