import React, { useEffect, useRef } from 'react';
import asciiPortrait from '../assets/ascii-portrait.jpg';

// Crisp alphanumeric ASCII ramp matching the reference video aesthetic
const RAMP = ' .,:;+=172?xX8$#MWB@';
const AMBIENT_GLYPHS = '.:;+=*172xX8$#';

// Smooth top-to-bottom video-style materialization timing (seconds) — NO zoom
const MATERIALIZE_END = 4.6;

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function hash2(c, r, s) {
  let n = Math.imul(c, 374761393) + Math.imul(r, 668265263) + Math.imul(s, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  return Math.abs(Math.imul(n, 1274126177)) / 2147483647;
}

export default function AsciiRevealPage({ recipient = 'Chaitharaa', onBack }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const ripplesRef = useRef([]);
  const startRef = useRef(0);

  // Lock body scroll during full-screen view
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let imgLoaded = false;
    let imgEl = null;
    let imgAspect = 655 / 840;

    // Offscreen feathered portrait canvas (preserves 100% crisp eyes, hearts & hair with zero box edge!)
    const portraitCanvas = document.createElement('canvas');
    const portraitCtx = portraitCanvas.getContext('2d');

    // Offscreen revealed-strip canvas so we can apply soft phosphor bloom cleanly
    const revealCanvas = document.createElement('canvas');
    const revealCtx = revealCanvas.getContext('2d');

    // Lower-res glow canvas for genuine CRT silver-white bloom
    const glowCanvas = document.createElement('canvas');
    const glowCtx = glowCanvas.getContext('2d');

    // Luminance sampling grid for authentic live scrambling ASCII frontier & hover ripples
    let pCols = 0;
    let pRows = 0;
    let lumArr = null;
    let colJitter = null;

    // Full-screen seamless ambient ASCII matrix field (fills wide side wings effortlessly!)
    let ambientStars = [];

    function buildAmbientField() {
      const count = Math.min(180, Math.max(70, Math.floor((vw * vh) / 10500)));
      ambientStars = Array.from({ length: count }, (_, i) => ({
        x: hash2(i, 3, 7) * vw,
        y: hash2(i, 11, 19) * vh,
        ch: AMBIENT_GLYPHS[i % AMBIENT_GLYPHS.length],
        size: 8 + Math.floor(hash2(i, 5, 13) * 5),
        alpha: 0.05 + hash2(i, 17, 29) * 0.14,
        speed: 0.08 + hash2(i, 23, 31) * 0.22,
        phase: hash2(i, 37, 41) * Math.PI * 2,
      }));
    }

    function prepareScaledPortrait() {
      if (!imgLoaded || !imgEl) return;

      // Full-height seamless fit on desktop, full-width seamless fit on narrow phones — NO square crop!
      let drawH = vh;
      let drawW = drawH * imgAspect;
      if (drawW > vw * 1.06) {
        drawW = vw;
        drawH = drawW / imgAspect;
      }

      const pw = Math.max(1, Math.round(drawW));
      const ph = Math.max(1, Math.round(drawH));
      portraitCanvas.width = pw;
      portraitCanvas.height = ph;
      revealCanvas.width = pw;
      revealCanvas.height = ph;

      // Draw crisp portrait with subtle lifted contrast
      portraitCtx.clearRect(0, 0, pw, ph);
      portraitCtx.filter = 'contrast(1.1) brightness(1.06)';
      portraitCtx.drawImage(imgEl, 0, 0, pw, ph);
      portraitCtx.filter = 'none';

      // Softly feather outer edges horizontally & bottom corner so it melts seamlessly into #000 full screen
      portraitCtx.globalCompositeOperation = 'destination-in';

      const horiz = portraitCtx.createLinearGradient(0, 0, pw, 0);
      horiz.addColorStop(0, 'rgba(0,0,0,0)');
      horiz.addColorStop(0.11, 'rgba(0,0,0,1)');
      horiz.addColorStop(0.89, 'rgba(0,0,0,1)');
      horiz.addColorStop(1, 'rgba(0,0,0,0)');
      portraitCtx.fillStyle = horiz;
      portraitCtx.fillRect(0, 0, pw, ph);

      const vert = portraitCtx.createLinearGradient(0, 0, 0, ph);
      vert.addColorStop(0, 'rgba(0,0,0,0.92)');
      vert.addColorStop(0.06, 'rgba(0,0,0,1)');
      vert.addColorStop(0.92, 'rgba(0,0,0,1)');
      vert.addColorStop(1, 'rgba(0,0,0,0.68)');
      portraitCtx.fillStyle = vert;
      portraitCtx.fillRect(0, 0, pw, ph);

      // Gently feather bottom-right corner mark cleanly using transparency
      portraitCtx.globalCompositeOperation = 'destination-out';
      const cornerFade = portraitCtx.createRadialGradient(pw * 0.94, ph * 0.95, 2, pw * 0.94, ph * 0.95, pw * 0.11);
      cornerFade.addColorStop(0, 'rgba(0,0,0,1)');
      cornerFade.addColorStop(0.55, 'rgba(0,0,0,0.85)');
      cornerFade.addColorStop(1, 'rgba(0,0,0,0)');
      portraitCtx.fillStyle = cornerFade;
      portraitCtx.fillRect(pw * 0.8, ph * 0.82, pw * 0.2, ph * 0.18);
      portraitCtx.globalCompositeOperation = 'source-over';

      // Sample luminance map matching rendered portrait coordinates for crisp 60fps ASCII waves
      const isMobile = vw < 640;
      pCols = isMobile
        ? Math.min(68, Math.max(52, Math.round(pw / 6)))
        : Math.min(128, Math.max(76, Math.round(pw / 7)));
      pRows = Math.round(pCols * (ph / pw) * 0.82);
      const off = document.createElement('canvas');
      off.width = pCols;
      off.height = pRows;
      const octx = off.getContext('2d', { willReadFrequently: true });
      octx.drawImage(portraitCanvas, 0, 0, pCols, pRows);
      const px = octx.getImageData(0, 0, pCols, pRows).data;
      lumArr = new Float32Array(pCols * pRows);
      colJitter = new Float32Array(pCols);

      for (let c = 0; c < pCols; c += 1) {
        colJitter[c] = (hash2(c, 9, 43) - 0.5) * 0.08 + Math.sin(c * 0.25) * 0.025;
      }

      for (let i = 0; i < pCols * pRows; i += 1) {
        const p = i * 4;
        const a = px[p + 3] / 255;
        lumArr[i] = ((0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2]) / 255) * a;
      }
    }

    function resize() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const isMobile = vw < 640;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Lower-res glow buffer enables buttery software-free bilinear bloom on mobile GPUs
      const glowScale = isMobile ? 0.24 : 0.36;
      glowCanvas.width = Math.max(1, Math.floor(vw * glowScale));
      glowCanvas.height = Math.max(1, Math.floor(vh * glowScale));

      buildAmbientField();
      prepareScaledPortrait();
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const img = new Image();
    img.src = asciiPortrait;
    img.onload = () => {
      imgEl = img;
      imgAspect = img.naturalWidth / (img.naturalHeight || 1);
      imgLoaded = true;
      prepareScaledPortrait();
      startRef.current = performance.now();
    };

    function drawFrame(now) {
      // Seamless full-screen pitch black canvas
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, vw, vh);

      // 1. Subtle living ambient ASCII matrix glyphs across ENTIRE viewport (eliminates square-box feel!)
      ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const ambBucket = Math.floor(now / 180);
      for (let i = 0; i < ambientStars.length; i += 1) {
        const s = ambientStars[i];
        if (!prefersReduced) {
          s.y -= s.speed;
          if (s.y < -12) s.y = vh + 12;
        }
        const twinkle = 0.4 + 0.6 * Math.sin(now * 0.0018 + s.phase);
        const a = s.alpha * twinkle;
        const ch = (i + ambBucket) % 9 === 0 ? AMBIENT_GLYPHS[(i + ambBucket) % AMBIENT_GLYPHS.length] : s.ch;
        ctx.fillStyle = `rgba(215, 224, 245, ${a.toFixed(3)})`;
        ctx.fillText(ch, s.x, s.y);
      }

      if (!imgLoaded || portraitCanvas.width === 0) {
        rafId = window.requestAnimationFrame(drawFrame);
        return;
      }

      const pw = portraitCanvas.width;
      const ph = portraitCanvas.height;
      const originX = (vw - pw) * 0.5;
      const originY = (vh - ph) * 0.5;

      const tSec = prefersReduced ? MATERIALIZE_END : (now - startRef.current) / 1000;
      const linearT = clamp01(tSec / MATERIALIZE_END);
      const easedT = easeInOutQuad(linearT);
      const finished = linearT >= 1;

      // 2. Crisp feathered portrait revealed smoothly top-to-bottom (ZERO zoom!)
      if (finished) {
        ctx.drawImage(portraitCanvas, originX, originY);
      } else {
        const cutY = Math.min(ph, easedT * ph * 1.12);
        revealCtx.clearRect(0, 0, pw, ph);
        revealCtx.drawImage(portraitCanvas, 0, 0);

        // Soft organic feathered wipe edge (starts pure black at t=0, no flash)
        revealCtx.globalCompositeOperation = 'destination-in';
        const wipe = revealCtx.createLinearGradient(0, cutY - 130, 0, cutY + 12);
        wipe.addColorStop(0, 'rgba(0,0,0,1)');
        wipe.addColorStop(0.55, 'rgba(0,0,0,0.82)');
        wipe.addColorStop(1, 'rgba(0,0,0,0)');
        revealCtx.fillStyle = wipe;
        revealCtx.fillRect(0, 0, pw, ph);
        revealCtx.globalCompositeOperation = 'source-over';

        ctx.drawImage(revealCanvas, originX, originY);
      }

      // 3. Live video-style scrambling ASCII decoding frontier + subtle glints + hover/tap ripples
      if (lumArr && pCols > 0) {
        const cellW = pw / pCols;
        const cellH = ph / pRows;
        const fontSize = Math.max(6, Math.min(cellW * 1.24, cellH * 1.02));
        ctx.font = `700 ${fontSize.toFixed(1)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const frameBucket = Math.floor(now / 70);
        const p = pointerRef.current;
        const ripples = ripplesRef.current;

        for (let r = 0; r < pRows; r += 1) {
          const rowNorm = r / pRows;
          const cy = originY + (r + 0.5) * cellH;

          for (let c = 0; c < pCols; c += 1) {
            const idx = r * pCols + c;
            const lum = lumArr[idx];
            if (lum < 0.1) continue;

            const cx = originX + (c + 0.5) * cellW;
            const localFront = easedT * 1.12 + colJitter[c];
            const distFromWave = rowNorm - localFront;

            let alpha = 0;
            let charIdx = Math.min(RAMP.length - 1, Math.floor(lum * (RAMP.length - 1)));

            // Active decoding wave: scrambling glowing white ASCII characters materializing the image!
            if (!finished) {
              if (distFromWave > -0.14 && distFromWave < 0.1) {
                const band = 1 - Math.abs(distFromWave + 0.02) / 0.12;
                alpha = clamp01(band) * Math.min(1, lum * 1.45);
                charIdx = 1 + Math.floor(hash2(c, r, frameBucket) * (RAMP.length - 1));
              } else if (distFromWave >= 0.1 && distFromWave < 0.36) {
                // Faint pre-echo falling glyphs hinting at her silhouette just ahead of the wave
                const fade = 1 - (distFromWave - 0.1) / 0.26;
                if ((c * 11 + r * 7 + frameBucket) % 4 === 0) {
                  alpha = lum * fade * 0.34;
                  charIdx = 1 + Math.floor(hash2(c, r, frameBucket + 5) * (RAMP.length - 1));
                }
              }
            } else if (lum > 0.45 && hash2(c, r, frameBucket) > 0.986) {
              // Alive subtle phosphor sparkle twinkle on bright highlights after reveal
              alpha = 0.72;
              charIdx = Math.min(RAMP.length - 1, charIdx + 2);
            }

            // Interactive cursor shimmer
            if (p.active && rowNorm <= localFront + 0.06) {
              const d = Math.hypot(cx - p.x, cy - p.y);
              if (d < 92) {
                const glow = (1 - d / 92) * lum * 0.95;
                if (glow > alpha) {
                  alpha = glow;
                  charIdx = 1 + Math.floor(hash2(c, r, frameBucket) * (RAMP.length - 1));
                }
              }
            }

            // Expanding tap ripple waves across the portrait
            for (let k = 0; k < ripples.length; k += 1) {
              const rp = ripples[k];
              const age = (now - rp.t) / 1050;
              if (age >= 1) continue;
              const ringR = age * Math.max(vw, vh) * 0.72;
              const ringD = Math.abs(Math.hypot(cx - rp.x, cy - rp.y) - ringR);
              if (ringD < 44) {
                const w = (1 - ringD / 44) * (1 - age) * Math.min(1, lum * 1.4);
                if (w > alpha) {
                  alpha = w;
                  charIdx = 1 + Math.floor(hash2(c, r, frameBucket + k) * (RAMP.length - 1));
                }
              }
            }

            if (alpha <= 0.05) continue;

            ctx.fillStyle = `rgba(250, 252, 255, ${clamp01(alpha).toFixed(3)})`;
            ctx.fillText(RAMP[charIdx], cx, cy);
          }
        }

        for (let k = ripples.length - 1; k >= 0; k -= 1) {
          if (now - ripples[k].t > 1050) ripples.splice(k, 1);
        }
      }

      // 4. Silky phosphor bloom pass — uses zero-cost bilinear downscale on mobile (no CPU blur stutter!)
      if (!prefersReduced) {
        const isMobile = vw < 640;
        const gw = glowCanvas.width;
        const gh = glowCanvas.height;
        glowCtx.clearRect(0, 0, gw, gh);
        if (isMobile) {
          glowCtx.drawImage(canvas, 0, 0, gw, gh);
        } else {
          glowCtx.filter = 'blur(5px)';
          glowCtx.drawImage(canvas, 0, 0, gw, gh);
          glowCtx.filter = 'none';
        }

        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = isMobile ? 0.26 : 0.34;
        ctx.drawImage(glowCanvas, 0, 0, vw, vh);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(drawFrame);
    }

    const handlePointerDownLocal = (e) => {
      if (e.pointerType === 'touch') navigator.vibrate?.(8);
    };
    canvas.addEventListener('pointerdown', handlePointerDownLocal, { passive: true });
    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', handlePointerDownLocal);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handlePointerMove = (e) => {
    pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handlePointerDown = (e) => {
    ripplesRef.current.push({ x: e.clientX, y: e.clientY, t: performance.now() });
  };

  const handleDoubleClick = () => {
    ripplesRef.current = [];
    startRef.current = performance.now();
  };

  return (
    <section
      className="ascii-fullscreen"
      aria-label={`Full-screen animated ASCII portrait of ${recipient}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onDoubleClick={handleDoubleClick}
    >
      {/* Small frosted circular back symbol in top-left corner */}
      <button
        type="button"
        className="ascii-back-btn"
        onClick={(e) => {
          e.stopPropagation();
          onBack();
        }}
        aria-label="Back to letter"
        title="Back"
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      <canvas ref={canvasRef} className="ascii-video-canvas" />
    </section>
  );
}
