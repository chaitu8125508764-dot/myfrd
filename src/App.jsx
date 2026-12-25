import React, { useCallback, useEffect, useRef, useState } from 'react';
import HeartsCanvas from './components/HeartsCanvas.jsx';
import TeddyBear from './components/TeddyBear.jsx';
import LetterPage from './components/LetterPage.jsx';
import GiftIntro from './components/GiftIntro.jsx';
import AsciiRevealPage from './components/AsciiRevealPage.jsx';
import PersonalizeModal from './components/PersonalizeModal.jsx';
import { DEFAULT_GIFT, NO_STEPS, loadGiftFromURL, saveGiftToURL } from './utils/gift.js';
import { sfx } from './utils/sound.js';

export default function App() {
  const [giftData, setGiftData] = useState(() => loadGiftFromURL());
  const [mood, setMood] = useState('idle');
  const [noCount, setNoCount] = useState(0);
  const [noPos, setNoPos] = useState(null);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);
  const [showGiftIntro, setShowGiftIntro] = useState(false);
  const [showAsciiPage, setShowAsciiPage] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [eyebrow, setEyebrow] = useState('Just between us');
  const [subline, setSubline] = useState('Choose the paw that matches your heart');
  const [sublineTick, setSublineTick] = useState(0);
  const [reactionNote, setReactionNote] = useState('');
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [toast, setToast] = useState('');

  const canvasRef = useRef(null);
  const yesBtnRef = useRef(null);
  const noBtnRef = useRef(null);
  const pointerRef = useRef({ normX: 0, normY: 0, lastTrailAt: 0 });
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2400);
  }, []);

  const updateSubline = useCallback((text) => {
    setSubline(text);
    setSublineTick((n) => n + 1);
  }, []);

  // Ensure vertical scrolling is always unlocked on home & letter pages (Android safety guard)
  useEffect(() => {
    if (!showAsciiPage && !showGiftIntro) {
      document.documentElement.style.overflowY = '';
      document.body.style.overflow = '';
      document.body.style.overflowY = '';
    }
  }, [showAsciiPage, showGiftIntro, isCelebrating]);

  // Update browser tab title when personalized
  useEffect(() => {
    document.title = giftData.to
      ? `For ${giftData.to} — You Are My Friend 💖`
      : 'You Are My Friend 💖';
  }, [giftData.to]);

  // Throttled rAF cursor eye-tracking & gentle desktop heart trail (zero wasted mobile re-renders!)
  useEffect(() => {
    let rafPupil = 0;
    let pendingX = 0;
    let pendingY = 0;

    const flushPupil = () => {
      rafPupil = 0;
      setPupilOffset({ x: pendingX * 4.2, y: pendingY * 4.2 });
    };

    const onPointerMove = (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const normX = Math.max(-1, Math.min(1, (e.clientX / w - 0.5) * 2));
      const normY = Math.max(-1, Math.min(1, (e.clientY / h - 0.5) * 2));
      pointerRef.current.normX = normX;
      pointerRef.current.normY = normY;

      if (e.pointerType === 'mouse') {
        pendingX = normX;
        pendingY = normY;
        if (!rafPupil) {
          rafPupil = window.requestAnimationFrame(flushPupil);
        }
        const now = performance.now();
        if (now - pointerRef.current.lastTrailAt > 95) {
          pointerRef.current.lastTrailAt = now;
          canvasRef.current?.trail(e.clientX, e.clientY);
        }
      }
    };

    const onPointerDown = (e) => {
      if (e.target.closest('button, input, textarea, .modal-card')) return;
      canvasRef.current?.burst(e.clientX, e.clientY, e.pointerType === 'touch' ? 6 : 8, 0.75, false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      if (rafPupil) window.cancelAnimationFrame(rafPupil);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  // Cleanup toast timer
  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  // Keep roaming NO button safely inside viewport when window resizes
  useEffect(() => {
    const onResize = () => {
      setNoPos((prev) => {
        if (!prev) return null;
        const rect = noBtnRef.current?.getBoundingClientRect();
        const bw = rect?.width || 120;
        const bh = rect?.height || 64;
        const padX = 16;
        const topMin = 76;
        const maxX = Math.max(padX, window.innerWidth - bw - padX);
        const maxY = Math.max(topMin, window.innerHeight - bh - 20);
        return {
          ...prev,
          x: Math.min(Math.max(prev.x, padX), maxX),
          y: Math.min(Math.max(prev.y, topMin), maxY),
        };
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Compute a playful, safe random spot anywhere on the screen
  const pickRandomScreenSpot = useCallback((currentRect) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bw = currentRect?.width || 128;
    const bh = currentRect?.height || 68;
    const padX = 16;
    const topMin = 78;
    const bottomPad = 24;
    const minX = padX;
    const maxX = Math.max(minX, vw - bw - padX);
    const minY = topMin;
    const maxY = Math.max(minY, vh - bh - bottomPad);

    const yesRect = yesBtnRef.current?.getBoundingClientRect();
    const prevX = currentRect?.left ?? vw * 0.7;
    const prevY = currentRect?.top ?? vh * 0.55;
    const minJumpDist = Math.min(vw, vh) * 0.28;

    let bestX = minX;
    let bestY = minY;
    let bestScore = -1;

    for (let i = 0; i < 24; i += 1) {
      const x = minX + Math.random() * (maxX - minX);
      const y = minY + Math.random() * (maxY - minY);

      const overlapsYes =
        yesRect &&
        x < yesRect.right + 18 &&
        x + bw > yesRect.left - 18 &&
        y < yesRect.bottom + 18 &&
        y + bh > yesRect.top - 18;

      if (overlapsYes) continue;

      const dist = Math.hypot(x - prevX, y - prevY);
      if (dist > bestScore) {
        bestScore = dist;
        bestX = x;
        bestY = y;
      }
      if (dist >= minJumpDist) {
        bestX = x;
        bestY = y;
        break;
      }
    }

    const tilt = Math.round((Math.random() - 0.5) * 24);
    return { x: Math.round(bestX), y: Math.round(bestY), tilt };
  }, []);

  const triggerCelebration = useCallback(
    (originX, originY) => {
      if (isCelebrating) return;
      navigator.vibrate?.(16);
      setIsCelebrating(true);
      setNoPos(null);
      setMood('celebrate');
      sfx.celebrate(soundEnabled);

      const w = window.innerWidth;
      const h = window.innerHeight;
      canvasRef.current?.burst(originX, originY, 44, 1.35, true);
      window.setTimeout(() => canvasRef.current?.burst(w * 0.22, h * 0.34, 28, 1.15, true), 220);
      window.setTimeout(() => canvasRef.current?.burst(w * 0.78, h * 0.34, 28, 1.15, true), 380);
      window.setTimeout(() => canvasRef.current?.burst(w * 0.5, h * 0.25, 36, 1.25, true), 620);
      window.scrollTo(0, 0);
    },
    [isCelebrating, soundEnabled]
  );

  const handleYesClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerCelebration(
      e.clientX || rect.left + rect.width / 2,
      e.clientY || rect.top + rect.height / 2
    );
  };

  const handleNoClick = (e) => {
    if (isCelebrating) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    sfx.boop(soundEnabled);
    navigator.vibrate?.(10);

    const nextCount = noCount + 1;
    const step = NO_STEPS[(nextCount - 1) % NO_STEPS.length];

    setNoCount(nextCount);
    setEyebrow(step.eyebrow);
    updateSubline(step.subline);
    setMood(step.mood);
    setReactionNote(step.note);

    // Leave a cute pink heart puff where NO just escaped from
    canvasRef.current?.burst(cx, cy, 10, 0.75, false);

    // Jump smoothly to a brand new random spot across the entire screen
    const spot = pickRandomScreenSpot(rect);
    if (noPos === null) {
      // Seed at the teddy paw's exact viewport coordinates first so the very first escape glides smoothly
      setNoPos({ x: rect.left, y: rect.top, tilt: 7, scale: 1 });
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setNoPos({ ...spot, scale: step.noScale });
        });
      });
    } else {
      setNoPos({ ...spot, scale: step.noScale });
    }
  };

  const handleAccept = (e) => {
    navigator.vibrate?.([14, 40, 20]);
    setIsAccepted(true);
    sfx.celebrate(soundEnabled);
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;
    canvasRef.current?.burst(ox, oy, 38, 1.3, true);
    window.setTimeout(() => {
      setShowGiftIntro(true);
    }, 340);
  };

  const handleIntroComplete = useCallback(() => {
    setShowGiftIntro(false);
    setShowAsciiPage(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      sfx.pop(true);
      showToast('Cute chimes turned on ♪');
    } else {
      showToast('Sound muted');
    }
  };

  const handleSaveGift = (data) => {
    setGiftData(data);
    saveGiftToURL(data);
    setModalOpen(false);
    sfx.pop(soundEnabled);
    showToast('Gift saved! Copy the link to share 💖');
  };

  const handleResetGift = () => {
    const fresh = { ...DEFAULT_GIFT };
    setGiftData(fresh);
    saveGiftToURL(fresh);
    setModalOpen(false);
    showToast('Reset to default message');
  };

  // Compute dynamic transforms for both hands based on playful NO state
  const currentStep = noCount > 0 ? NO_STEPS[(noCount - 1) % NO_STEPS.length] : null;
  const handYesStyle =
    !isCelebrating && currentStep
      ? { transform: `translateY(-50%) rotate(-7deg) scale(${currentStep.yesScale})` }
      : undefined;

  const isNoRoaming = noPos !== null && !isCelebrating;
  const roamingNoStyle = isNoRoaming
    ? {
        transform: `translate3d(${noPos.x}px, ${noPos.y}px, 0) rotate(${noPos.tilt}deg) scale(${noPos.scale})`,
      }
    : undefined;

  const noLabel = currentStep ? currentStep.label : 'NO';
  const noSub = currentStep ? currentStep.sub : 'Hmm...';

  const headlineText = isCelebrating
    ? giftData.to
      ? `Yay, ${giftData.to}! Best friends`
      : 'Yay! Best friends forever'
    : giftData.to
      ? `${giftData.to}, you are my friend`
      : 'You are my friend';

  return (
    <>
      {/* Animated Pink Aurora Backdrop */}
      <div className="bg-aurora" aria-hidden="true">
        <span className="blob blob-1" />
        <span className="blob blob-2" />
        <span className="blob blob-3" />
        <span className="blob blob-4" />
      </div>
      <div className="bg-vignette" aria-hidden="true" />

      {/* 60fps Floating Pink Hearts Canvas (auto-pauses behind full-screen overlays) */}
      <HeartsCanvas
        ref={canvasRef}
        pointerRef={pointerRef}
        paused={showAsciiPage || showGiftIntro}
      />

      {/* Top Controls */}
      <header className="top-controls">
        <div className="gift-badge">
          <span className="badge-dot" aria-hidden="true" />
          <span>{giftData.to ? `A little gift for ${giftData.to}` : 'A little gift for you'}</span>
          <span className="badge-heart" aria-hidden="true">
            ♡
          </span>
        </div>

        <div className="icon-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label="Personalize gift message"
            title="Personalize"
            onClick={() => setModalOpen(true)}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          </button>

          <button
            type="button"
            className="icon-btn"
            aria-label="Toggle cute sound effects"
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Sound on' : 'Sound off'}
            onClick={handleToggleSound}
          >
            {soundEnabled ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Brief Cinematic "One small gift for you" Interstitial */}
      {showGiftIntro && (
        <GiftIntro
          recipient={giftData.to || 'Chaitharaa'}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Dedicated Animated ASCII Portrait Page after Gift Intro */}
      {showAsciiPage && (
        <AsciiRevealPage
          recipient={giftData.to || 'Chaitharaa'}
          onBack={() => {
            setShowAsciiPage(false);
            setShowGiftIntro(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* Dedicated Full-Page Heartfelt Note OR Home Teddy Stage */}
      {!showAsciiPage && !showGiftIntro && isCelebrating ? (
        <LetterPage
          giftData={giftData}
          isAccepted={isAccepted}
          onAccept={handleAccept}
        />
      ) : (
        <main className="stage" data-mood={mood}>
          {/* Above Teddy Headline */}
          <section className="hero-copy" aria-live="polite">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="headline">
              <span className="headline-main">{headlineText}</span>
              <span className="headline-heart" aria-hidden="true">
                <svg viewBox="0 0 32 32" width="32" height="32">
                  <path
                    d="M16 28s-10.5-6.6-13-13.2C1.2 9.9 4.5 5 9.6 5c2.9 0 5.1 1.6 6.4 3.7C17.3 6.6 19.5 5 22.4 5c5.1 0 8.4 4.9 6.6 9.8C26.5 21.4 16 28 16 28z"
                    fill="currentColor"
                  />
                </svg>
              </span>
            </h1>
            <p key={sublineTick} className={`subline ${sublineTick > 0 ? 'pop' : ''}`}>
              {subline}
            </p>
          </section>

          {/* Center Teddy Bear with YES & NO in Both Hands */}
          <section className="teddy-stage" aria-label="Teddy bear holding YES and NO choices">
            <div className="teddy-aura-hearts" aria-hidden="true">
              <span className="mini-float f1">♥</span>
              <span className="mini-float f2">♡</span>
              <span className="mini-float f3">♥</span>
              <span className="mini-float f4">✦</span>
              <span className="mini-float f5">♥</span>
            </div>

            <div className="teddy-wrapper">
              <div className="teddy-shadow" aria-hidden="true" />

              {/* Left Paw: YES */}
              <div className="hand-holder hand-yes" style={handYesStyle}>
                <button
                  ref={yesBtnRef}
                  type="button"
                  className="choice-btn btn-yes"
                  onMouseEnter={() => {
                    setMood('happy');
                    sfx.pop(soundEnabled);
                  }}
                  onMouseLeave={() => {
                    setMood(noCount >= 3 ? 'sad' : noCount >= 1 ? 'shy' : 'idle');
                  }}
                  onClick={handleYesClick}
                >
                  <span className="btn-sheen" aria-hidden="true" />
                  <span className="btn-heart-top" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="20" height="20">
                      <path
                        d="M12 21s-7.5-4.7-9.6-9.5C1.1 8 3.5 4.2 7.2 4.2c2.1 0 3.7 1.2 4.8 2.8 1.1-1.6 2.7-2.8 4.8-2.8 3.7 0 6.1 3.8 4.8 7.3C19.5 16.3 12 21 12 21z"
                        fill="currentColor"
                      />
                    </svg>
                  </span>
                  <span className="btn-label">YES</span>
                  <span className="btn-sub">Always!</span>
                </button>
              </div>

              <TeddyBear pupilOffset={pupilOffset} />

              {/* Right Paw: NO (stays in paw initially, then jumps all over the screen when tapped!) */}
              {!isNoRoaming && (
                <div className="hand-holder hand-no">
                  <button
                    ref={noBtnRef}
                    type="button"
                    className="choice-btn btn-no"
                    onMouseEnter={() => {
                      setMood(noCount >= 2 ? 'sad' : 'shy');
                    }}
                    onMouseLeave={() => {
                      setMood(noCount >= 3 ? 'sad' : 'idle');
                    }}
                    onClick={handleNoClick}
                  >
                    <span className="btn-label">{noLabel}</span>
                    <span className="btn-sub">{noSub}</span>
                  </button>
                </div>
              )}
            </div>

            <p className={`reaction-note ${reactionNote ? 'visible' : ''}`} aria-live="polite">
              {reactionNote}
            </p>
          </section>
        </main>
      )}

      <footer className="stage-footer">
        <p>Tap anywhere for little pink hearts ♡</p>
      </footer>

      {/* Roaming NO button gliding smoothly across the entire screen */}
      {isNoRoaming && (
        <div className="no-roamer" style={roamingNoStyle}>
          <button
            ref={noBtnRef}
            type="button"
            className="choice-btn btn-no"
            onMouseEnter={() => setMood(noCount >= 2 ? 'sad' : 'shy')}
            onMouseLeave={() => setMood(noCount >= 3 ? 'sad' : 'shy')}
            onClick={handleNoClick}
          >
            <span className="btn-label">{noLabel}</span>
            <span className="btn-sub">{noSub}</span>
          </button>
        </div>
      )}

      <PersonalizeModal
        isOpen={modalOpen}
        giftData={giftData}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveGift}
        onReset={handleResetGift}
      />

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  );
}
