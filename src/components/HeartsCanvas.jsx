import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const HEART_COLORS = [
  '#ff4d8d',
  '#ff75a6',
  '#ff99be',
  '#f43f7f',
  '#ffbed7',
  '#e11d64',
  '#ffd1e3',
  '#ffffff',
];

function drawHeartPath(ctx, size) {
  const s = size * 0.5;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.58);
  ctx.bezierCurveTo(-s * 1.2, -s * 0.12, -s * 1.05, -s * 1.18, 0, -s * 0.42);
  ctx.bezierCurveTo(s * 1.05, -s * 1.18, s * 1.2, -s * 0.12, 0, s * 0.58);
  ctx.closePath();
}

function drawSparkle(ctx, size) {
  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
    ctx.lineTo(
      Math.cos(a + Math.PI / 4) * size * 0.28,
      Math.sin(a + Math.PI / 4) * size * 0.28
    );
  }
  ctx.closePath();
}

const HeartsCanvas = forwardRef(function HeartsCanvas({ pointerRef, paused = false }, ref) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const pausedRef = useRef(paused);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useImperativeHandle(ref, () => ({
    burst(x, y, count = 12, speedScale = 1, celebratory = false) {
      const cap = reducedMotionRef.current ? 8 : count;
      const list = particlesRef.current;
      for (let i = 0; i < cap; i += 1) {
        const angle = celebratory
          ? -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.15
          : (Math.PI * 2 * i) / cap + (Math.random() - 0.5) * 0.5;
        const speed = (2.2 + Math.random() * 4.8) * speedScale;
        const isSparkle = Math.random() < (celebratory ? 0.32 : 0.2);
        list.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (celebratory ? 2.4 : 1.0),
          gravity: celebratory ? 0.085 : 0.075,
          drag: 0.985,
          size: isSparkle ? 4 + Math.random() * 5 : 6 + Math.random() * 11,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.14,
          alpha: 1,
          decay: celebratory ? 0.008 + Math.random() * 0.007 : 0.017 + Math.random() * 0.012,
          color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
          isSparkle,
        });
      }
    },
    trail(x, y) {
      if (reducedMotionRef.current) return;
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -0.9 - Math.random() * 0.9,
        gravity: 0.015,
        drag: 0.99,
        size: 6 + Math.random() * 5,
        rot: (Math.random() - 0.5) * 0.5,
        rotSpeed: (Math.random() - 0.5) * 0.04,
        alpha: 0.72,
        decay: 0.025,
        color: HEART_COLORS[Math.floor(Math.random() * 5)],
        isSparkle: Math.random() < 0.25,
      });
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reducedMotionRef.current = prefersReduced;

    let width = 0;
    let height = 0;
    let rafId = 0;
    const ambientHearts = [];

    function createAmbientHeart(randomY = false) {
      const depth = 0.4 + Math.random() * 0.9;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 24 + Math.random() * 40,
        size: (8 + Math.random() * 18) * depth,
        speedY: (0.28 + Math.random() * 0.55) * depth,
        swayAmp: 12 + Math.random() * 24,
        swayFreq: 0.0008 + Math.random() * 0.0012,
        phase: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.5,
        rotSpeed: (Math.random() - 0.5) * 0.008,
        alpha: 0.24 + depth * 0.34,
        depth,
        color: HEART_COLORS[Math.floor(Math.random() * (HEART_COLORS.length - 1))],
      };
    }

    function initAmbient() {
      ambientHearts.length = 0;
      const maxCount = width < 640 ? 18 : 38;
      const minCount = width < 640 ? 12 : 20;
      const count = prefersReduced ? 12 : Math.min(maxCount, Math.max(minCount, Math.floor(width / 36)));
      for (let i = 0; i < count; i += 1) {
        ambientHearts.push(createAmbientHeart(true));
      }
    }

    function resize() {
      const isMobile = window.innerWidth < 640;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initAmbient();
    }

    function render(time) {
      // Pause canvas drawing when tab is hidden or covered by full-screen overlay
      if (pausedRef.current || document.hidden) {
        rafId = window.requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const parX = -(pointerRef.current?.normX || 0) * 18;
      const parY = -(pointerRef.current?.normY || 0) * 12;

      for (let i = 0; i < ambientHearts.length; i += 1) {
        const h = ambientHearts[i];
        if (!prefersReduced) {
          h.y -= h.speedY;
          h.rot += h.rotSpeed;
        }
        const sway = Math.sin(time * h.swayFreq + h.phase) * h.swayAmp;
        const drawX = h.x + sway + parX * h.depth;
        const drawY = h.y + parY * h.depth;

        if (h.y < -36) {
          Object.assign(h, createAmbientHeart(false));
        }

        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.rotate(h.rot);
        ctx.globalAlpha = h.alpha;
        ctx.fillStyle = h.color;
        drawHeartPath(ctx, h.size);
        ctx.fill();

        if (h.size > 18) {
          ctx.globalAlpha = h.alpha * 0.5;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(-h.size * 0.19, -h.size * 0.15, h.size * 0.1, h.size * 0.055, -0.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.rotSpeed;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          list.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        if (p.isSparkle) {
          drawSparkle(ctx, p.size);
        } else {
          drawHeartPath(ctx, p.size);
        }
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    }

    let lastResizeW = window.innerWidth;
    const onResize = () => {
      // Ignore mobile browser URL-bar height-only bounce to avoid canvas flashes
      if (Math.abs(window.innerWidth - lastResizeW) < 2 && window.innerWidth < 640) {
        return;
      }
      lastResizeW = window.innerWidth;
      resize();
    };

    resize();
    window.addEventListener('resize', onResize, { passive: true });
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(rafId);
    };
  }, [pointerRef]);

  return <canvas id="hearts-canvas" ref={canvasRef} aria-hidden="true" />;
});

export default HeartsCanvas;
