import React, { useEffect } from 'react';

const INTRO_DURATION_MS = 3000;

export default function GiftIntro({ recipient = 'Chaitharaa', onComplete }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      onComplete();
    }, INTRO_DURATION_MS);

    return () => {
      document.body.style.overflow = prev;
      window.clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <section
      className="gift-intro"
      role="status"
      aria-live="polite"
      aria-label={`One small gift for ${recipient}`}
      onClick={onComplete}
    >
      {/* Floating ambient sparkles */}
      <div className="gift-intro-sparks" aria-hidden="true">
        <span className="gi-spark s1">✦</span>
        <span className="gi-spark s2">♡</span>
        <span className="gi-spark s3">✦</span>
        <span className="gi-spark s4">♥</span>
        <span className="gi-spark s5">✦</span>
        <span className="gi-spark s6">♡</span>
      </div>

      <div className="gift-intro-content">
        {/* Animated Glowing Gift Box */}
        <div className="gift-box-anim" aria-hidden="true">
          <div className="gift-box-glow" />
          <svg viewBox="0 0 120 120" width="108" height="108" className="gift-svg">
            <defs>
              <linearGradient id="giBoxBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff74a7" />
                <stop offset="100%" stopColor="#c91859" />
              </linearGradient>
              <linearGradient id="giBoxLid" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff94bc" />
                <stop offset="100%" stopColor="#e11d64" />
              </linearGradient>
              <linearGradient id="giRibbon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff7fa" />
                <stop offset="100%" stopColor="#ffd1e3" />
              </linearGradient>
            </defs>

            {/* Box Base */}
            <g className="gift-base">
              <rect x="22" y="54" width="76" height="50" rx="10" fill="url(#giBoxBody)" />
              <rect x="54" y="54" width="12" height="50" fill="url(#giRibbon)" />
              <rect x="22" y="54" width="76" height="6" fill="rgba(0,0,0,0.14)" />
            </g>

            {/* Lifting Lid + Bow */}
            <g className="gift-lid">
              <rect x="16" y="40" width="88" height="18" rx="6" fill="url(#giBoxLid)" />
              <rect x="54" y="40" width="12" height="18" fill="url(#giRibbon)" />
              {/* Ribbon Loops */}
              <path
                d="M60 40 C44 20, 26 24, 34 36 C39 42, 52 41, 60 40 Z"
                fill="url(#giRibbon)"
              />
              <path
                d="M60 40 C76 20, 94 24, 86 36 C81 42, 68 41, 60 40 Z"
                fill="url(#giRibbon)"
              />
              <circle cx="60" cy="39" r="5.5" fill="#ffffff" />
            </g>
          </svg>
        </div>

        <h2 className="gift-intro-title">One small gift for you</h2>
        <p className="gift-intro-sub">For {recipient} ❤️</p>

        {/* Delicate Anticipation Shimmer Bar */}
        <div className="gift-intro-bar" aria-hidden="true">
          <span className="gift-intro-fill" />
        </div>
        <p className="gift-intro-hint">Opening in a moment…</p>
      </div>
    </section>
  );
}
