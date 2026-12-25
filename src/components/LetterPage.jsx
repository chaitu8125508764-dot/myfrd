import React, { useMemo } from 'react';
import teddy3d from '../assets/teddy-3d.png';
import heart3d from '../assets/heart-3d.png';
import heartGrow3d from '../assets/heart-grow-3d.png';

export default function LetterPage({ giftData, isAccepted, onAccept }) {
  const paragraphs = useMemo(() => {
    const raw = (giftData.msg || '').trim();
    if (!raw) return [];
    return raw
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean);
  }, [giftData.msg]);

  const recipient = giftData.to || 'Friend';

  return (
    <main className="letter-page" data-mood="celebrate" aria-label="Special note">
      {/* Studio 3D Plush Teddy Bear Scene Floating Cleanly Above the Wax Seal */}
      <div className="letter-teddy-wrap" aria-hidden="true">
        <div className="letter-teddy-glow" />
        <img className="hero-heart-left" src={heartGrow3d} alt="" width="44" height="44" />
        <img className="hero-heart-right" src={heart3d} alt="" width="48" height="48" />
        <img
          className="hero-teddy-img"
          src={teddy3d}
          alt=""
          width="190"
          height="190"
        />
        <div className="letter-teddy-shadow" />
      </div>

      {/* Luxury Frosted Pink Stationery Letter Card */}
      <article className="letter-card">
        <div className="letter-inner-frame" aria-hidden="true" />

        {/* Wax Heart Seal */}
        <div className="letter-seal" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28">
            <path
              d="M12 21s-7.5-4.7-9.6-9.5C1.1 8 3.5 4.2 7.2 4.2c2.1 0 3.7 1.2 4.8 2.8 1.1-1.6 2.7-2.8 4.8-2.8 3.7 0 6.1 3.8 4.8 7.3C19.5 16.3 12 21 12 21z"
              fill="currentColor"
            />
          </svg>
        </div>

        {/* Corner heart flourishes */}
        <span className="corner-mark corner-tl" aria-hidden="true">♡</span>
        <span className="corner-mark corner-tr" aria-hidden="true">♡</span>
        <span className="corner-mark corner-bl" aria-hidden="true">♡</span>
        <span className="corner-mark corner-br" aria-hidden="true">♡</span>

        <header className="letter-header">
          <span className="letter-kicker">A little note, just from the heart</span>
          <h1 className="letter-greeting">
            Hey {recipient}! <span className="greeting-heart" aria-hidden="true">❤️</span>
          </h1>
          <div className="letter-divider" aria-hidden="true">
            <span />
            <i>♥</i>
            <span />
          </div>
        </header>

        {/* Cute Peeking 3D Teddy Bear & Heart Stickers (Zero Extra Height!) */}
        <img className="note-sticker st-heart-tl" src={heart3d} alt="" aria-hidden="true" width="28" height="28" />
        <img className="note-sticker st-teddy-bl" src={teddy3d} alt="" aria-hidden="true" width="46" height="46" />
        <img className="note-sticker st-teddy-br" src={teddy3d} alt="" aria-hidden="true" width="42" height="42" />

        <div className="letter-body">
          {paragraphs.map((text, index) => {
            const isClosing = index === paragraphs.length - 1;
            const isTeddyLine = text.toLowerCase().includes('teddy bear');
            return (
              <p
                key={index}
                className={`letter-para ${isTeddyLine ? 'is-teddy-note' : ''} ${isClosing ? 'is-closing' : ''}`}
                style={{ animationDelay: `${0.18 + index * 0.16}s` }}
              >
                {isTeddyLine && (
                  <img
                    className="inline-teddy-sticker"
                    src={teddy3d}
                    alt=""
                    aria-hidden="true"
                    width="34"
                    height="34"
                  />
                )}
                {text}
              </p>
            );
          })}
        </div>

        {/* Signature */}
        <div className="letter-signature">
          <strong>{giftData.from} 💖</strong>
        </div>

        {/* Single Accept Button */}
        <div className="letter-actions">
          <button
            type="button"
            className={`pill-btn pill-accept ${isAccepted ? 'is-accepted' : 'pill-primary'}`}
            onClick={onAccept}
          >
            <span>{isAccepted ? 'Accepted!' : 'Accept'}</span>
            <span aria-hidden="true">{isAccepted ? '❤️✨' : '💖'}</span>
          </button>
        </div>

        <p className="hug-counter" aria-live="polite">
          {isAccepted ? `You just made my whole day, ${recipient}! Keep smiling! 😊❤️` : ''}
        </p>
      </article>
    </main>
  );
}
