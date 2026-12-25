import React from 'react';

export default function TeddyBear({ pupilOffset = { x: 0, y: 0 }, variant = 'home' }) {
  const uid = variant === 'letter' ? 'lb' : 'hm';
  const pupilStyle = {
    transform: `translate(${pupilOffset.x.toFixed(2)}px, ${pupilOffset.y.toFixed(2)}px)`,
  };

  return (
    <svg
      className={`teddy-svg teddy-${variant}`}
      viewBox="0 0 420 400"
      role="img"
      aria-label={
        variant === 'letter'
          ? 'Happy plush teddy bear celebrating with heart eyes'
          : 'Adorable plush teddy bear holding a YES sign in one hand and a NO sign in the other'
      }
    >
      <defs>
        {/* Warm Honey-Caramel Plush Fur Gradients */}
        <radialGradient id={`${uid}-furHead`} cx="45%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#f5cfa6" />
          <stop offset="48%" stopColor="#d99b68" />
          <stop offset="88%" stopColor="#b17041" />
          <stop offset="100%" stopColor="#94582f" />
        </radialGradient>

        <radialGradient id={`${uid}-furBody`} cx="44%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#ecc093" />
          <stop offset="52%" stopColor="#cf8f5c" />
          <stop offset="92%" stopColor="#a66739" />
          <stop offset="100%" stopColor="#8c5229" />
        </radialGradient>

        <radialGradient id={`${uid}-furLimb`} cx="40%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#dfa473" />
          <stop offset="58%" stopColor="#bc7d4e" />
          <stop offset="100%" stopColor="#8d532b" />
        </radialGradient>

        <radialGradient id={`${uid}-earPad`} cx="50%" cy="56%" r="58%">
          <stop offset="0%" stopColor="#ffc8dc" />
          <stop offset="62%" stopColor="#f598b9" />
          <stop offset="100%" stopColor="#d66e95" />
        </radialGradient>

        <radialGradient id={`${uid}-cream`} cx="48%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#fff9f3" />
          <stop offset="64%" stopColor="#fae4ce" />
          <stop offset="100%" stopColor="#e8c19e" />
        </radialGradient>

        <radialGradient id={`${uid}-blush`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff6ea1" stopOpacity="0.62" />
          <stop offset="65%" stopColor="#ff8cb4" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ff8cb4" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`${uid}-pawPad`} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffe1ec" />
          <stop offset="65%" stopColor="#f7adc9" />
          <stop offset="100%" stopColor="#de84a7" />
        </radialGradient>

        <radialGradient id={`${uid}-bow`} cx="36%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#ff82b0" />
          <stop offset="48%" stopColor="#f03276" />
          <stop offset="100%" stopColor="#b0124c" />
        </radialGradient>

        <radialGradient id={`${uid}-heart`} cx="36%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#ff9bc0" />
          <stop offset="50%" stopColor="#f43f7f" />
          <stop offset="100%" stopColor="#b81450" />
        </radialGradient>

        <radialGradient id={`${uid}-nose`} cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#724637" />
          <stop offset="58%" stopColor="#3e2219" />
          <stop offset="100%" stopColor="#24120d" />
        </radialGradient>

        <filter id={`${uid}-drop`} x="-18%" y="-18%" width="136%" height="142%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#8f2450" floodOpacity="0.18" />
        </filter>

        <filter id={`${uid}-glow`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="2.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g className="teddy-character" filter={`url(#${uid}-drop)`}>
        {/* Back Arms — Deeply anchored INSIDE torso shoulders so they NEVER detach during animation */}
        <g className="arm-group arm-left">
          <path
            d="M 168 232 C 122 222, 82 232, 64 258 C 50 278, 66 302, 92 296 C 120 290, 148 272, 174 268 Z"
            fill={`url(#${uid}-furLimb)`}
          />
          {/* Plush rounded paw */}
          <g transform="translate(80, 274) rotate(-18)">
            <ellipse cx="0" cy="0" rx="23" ry="19" fill={`url(#${uid}-furHead)`} />
            <ellipse cx="0" cy="3" rx="11" ry="8.5" fill={`url(#${uid}-pawPad)`} />
            <circle cx="-9" cy="-7" r="4.3" fill="#f7b3cd" />
            <circle cx="0" cy="-10" r="4.6" fill="#f7b3cd" />
            <circle cx="9" cy="-7" r="4.3" fill="#f7b3cd" />
          </g>
        </g>

        <g className="arm-group arm-right">
          <path
            d="M 252 232 C 298 222, 338 232, 356 258 C 370 278, 354 302, 328 296 C 300 290, 272 272, 246 268 Z"
            fill={`url(#${uid}-furLimb)`}
          />
          {/* Plush rounded paw */}
          <g transform="translate(340, 274) rotate(18)">
            <ellipse cx="0" cy="0" rx="23" ry="19" fill={`url(#${uid}-furHead)`} />
            <ellipse cx="0" cy="3" rx="11" ry="8.5" fill={`url(#${uid}-pawPad)`} />
            <circle cx="-9" cy="-7" r="4.3" fill="#f7b3cd" />
            <circle cx="0" cy="-10" r="4.6" fill="#f7b3cd" />
            <circle cx="9" cy="-7" r="4.3" fill="#f7b3cd" />
          </g>
        </g>

        {/* Chubby Seated Torso */}
        <g className="teddy-torso">
          <path
            d="M 210 198 C 258 198, 290 236, 288 290 C 286 338, 254 362, 210 362 C 166 362, 134 338, 132 290 C 130 236, 162 198, 210 198 Z"
            fill={`url(#${uid}-furBody)`}
          />
          {/* Soft Cream Belly Patch */}
          <ellipse cx="210" cy="292" rx="54" ry="55" fill={`url(#${uid}-cream)`} />
          {/* Delicate plush stitch ring on belly */}
          <ellipse
            cx="210"
            cy="292"
            rx="47"
            ry="48"
            fill="none"
            stroke="#dfb08a"
            strokeWidth="1.4"
            strokeDasharray="4 5"
            opacity="0.65"
          />

          {/* Soft chin shadow beneath head */}
          <ellipse cx="210" cy="216" rx="52" ry="16" fill="#7d4420" opacity="0.24" />

          {/* Belly Heart Patch (plump & glossy) */}
          <g transform="translate(210, 295)">
            <g className="belly-heart">
              <path
                d="M0 22 C-20 8 -28 -7 -25 -18 C-22 -28 -10 -31 -2 -22 L0 -19 L2 -22 C10 -31 22 -28 25 -18 C28 -7 20 8 0 22 Z"
                fill={`url(#${uid}-heart)`}
              />
              <ellipse cx="-10" cy="-14" rx="6" ry="3.4" fill="#ffffff" opacity="0.52" transform="rotate(-30 -10 -14)" />
              <circle cx="-4" cy="-9" r="1.8" fill="#ffffff" opacity="0.6" />
            </g>
          </g>
        </g>

        {/* Cute Seated Feet (in front of lower body curves with pink paw pads) */}
        <g className="teddy-feet">
          <g transform="translate(150, 344) rotate(-18)">
            <ellipse cx="0" cy="0" rx="34" ry="26" fill={`url(#${uid}-furLimb)`} />
            <ellipse cx="0" cy="3" rx="22" ry="16.5" fill={`url(#${uid}-pawPad)`} />
            <ellipse cx="0" cy="6" rx="10" ry="7.5" fill="#f39abc" opacity="0.65" />
            <circle cx="-11" cy="-8" r="5" fill="#f49fbd" />
            <circle cx="0" cy="-12" r="5.5" fill="#f49fbd" />
            <circle cx="11" cy="-8" r="5" fill="#f49fbd" />
          </g>
          <g transform="translate(270, 344) rotate(18)">
            <ellipse cx="0" cy="0" rx="34" ry="26" fill={`url(#${uid}-furLimb)`} />
            <ellipse cx="0" cy="3" rx="22" ry="16.5" fill={`url(#${uid}-pawPad)`} />
            <ellipse cx="0" cy="6" rx="10" ry="7.5" fill="#f39abc" opacity="0.65" />
            <circle cx="-11" cy="-8" r="5" fill="#f49fbd" />
            <circle cx="0" cy="-12" r="5.5" fill="#f49fbd" />
            <circle cx="11" cy="-8" r="5" fill="#f49fbd" />
          </g>
        </g>

        {/* Plush Satin Velvet Bow Tie */}
        <g className="teddy-bow" transform="translate(210, 224)">
          {/* Soft drop shadow on chest */}
          <ellipse cx="0" cy="11" rx="36" ry="8" fill="#7d3b22" opacity="0.2" />
          {/* Ribbon tails */}
          <path d="M-5 5 L-17 28 L-6 22 L1 10 Z" fill="#bd1654" />
          <path d="M5 5 L17 28 L6 22 L-1 10 Z" fill="#bd1654" />
          {/* Plump loops */}
          <path d="M-4 -1 C-22 -18, -42 -11, -39 6 C-35 21, -15 18, -4 6 Z" fill={`url(#${uid}-bow)`} />
          <path d="M4 -1 C22 -18, 42 -11, 39 6 C35 21, 15 18, 4 6 Z" fill={`url(#${uid}-bow)`} />
          {/* Satin loop crease highlights */}
          <path d="M-12 -3 C-22 -8, -31 -4, -31 4" fill="none" stroke="#ffc9dd" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
          <path d="M12 -3 C22 -8, 31 -4, 31 4" fill="none" stroke="#ffc9dd" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
          {/* Knot */}
          <rect x="-10" y="-9" width="20" height="18" rx="8" fill="#ff4d8d" />
          <ellipse cx="-3" cy="-3.5" rx="3.4" ry="2.2" fill="#ffd2e4" opacity="0.8" />
        </g>

        {/* Kawaii Rounded Head */}
        <g className="teddy-head">
          {/* Plush Ears */}
          <g className="ear ear-left">
            <circle cx="132" cy="80" r="37" fill={`url(#${uid}-furLimb)`} />
            <circle cx="134" cy="83" r="22" fill={`url(#${uid}-earPad)`} />
            <ellipse cx="129" cy="76" rx="9" ry="5" fill="#fff0f6" opacity="0.32" transform="rotate(-24 129 76)" />
          </g>
          <g className="ear ear-right">
            <circle cx="288" cy="80" r="37" fill={`url(#${uid}-furLimb)`} />
            <circle cx="286" cy="83" r="22" fill={`url(#${uid}-earPad)`} />
            <ellipse cx="281" cy="76" rx="9" ry="5" fill="#fff0f6" opacity="0.32" transform="rotate(-24 281 76)" />
          </g>

          {/* Main Chubby Cheek Head Silhouette */}
          <path
            d="M 210 56 C 272 56, 304 94, 308 138 C 312 184, 276 220, 210 220 C 144 220, 108 184, 112 138 C 116 94, 148 56, 210 56 Z"
            fill={`url(#${uid}-furHead)`}
          />

          {/* Soft Forehead Hair Tuft */}
          <path
            d="M 197 60 C 201 44, 212 43, 211 56 C 218 44, 229 48, 222 62 C 213 58, 205 58, 197 60 Z"
            fill="#d99b68"
          />

          {/* Gentle Plush Crown Highlight (soft gradient feel, not a sharp oval sticker) */}
          <ellipse cx="210" cy="84" rx="44" ry="18" fill="#ffe9d2" opacity="0.22" />

          {/* Warm Rosy Cheeks */}
          <ellipse className="cheek cheek-left" cx="148" cy="166" rx="25" ry="15" fill={`url(#${uid}-blush)`} />
          <ellipse className="cheek cheek-right" cx="272" cy="166" rx="25" ry="15" fill={`url(#${uid}-blush)`} />

          {/* Cream Snout Muzzle */}
          <ellipse cx="210" cy="170" rx="48" ry="37" fill={`url(#${uid}-cream)`} />

          {/* Soft Expressive Eyebrows */}
          <g className="eyebrows">
            <path className="brow brow-left" d="M161 114 Q174 106 186 113" fill="none" stroke="#6f4122" strokeWidth="3.8" strokeLinecap="round" />
            <path className="brow brow-right" d="M234 113 Q246 106 259 114" fill="none" stroke="#6f4122" strokeWidth="3.8" strokeLinecap="round" />
          </g>

          {/* Glossy Soulful Button Eyes (outer g holds position so blink animation never overrides translate) */}
          <g className="eyes-normal">
            <g transform="translate(174, 138)">
              <g className="eye eye-left">
                <ellipse cx="0" cy="0" rx="14" ry="15.5" fill="#2a1610" />
                <g className="pupil" style={pupilStyle}>
                  <circle cx="-4" cy="-5" r="5.4" fill="#ffffff" />
                  <circle cx="5" cy="4.5" r="2.4" fill="#ffeaf3" opacity="0.95" />
                  <circle cx="-5.5" cy="2" r="1.2" fill="#ffffff" opacity="0.7" />
                </g>
              </g>
            </g>
            <g transform="translate(246, 138)">
              <g className="eye eye-right">
                <ellipse cx="0" cy="0" rx="14" ry="15.5" fill="#2a1610" />
                <g className="pupil" style={pupilStyle}>
                  <circle cx="-4" cy="-5" r="5.4" fill="#ffffff" />
                  <circle cx="5" cy="4.5" r="2.4" fill="#ffeaf3" opacity="0.95" />
                  <circle cx="-5.5" cy="2" r="1.2" fill="#ffffff" opacity="0.7" />
                </g>
              </g>
            </g>
          </g>

          {/* Glossy Glowing Heart Eyes (Happy / Celebrate) */}
          <g className="eyes-heart" aria-hidden="true" filter={`url(#${uid}-glow)`}>
            <g transform="translate(174, 138) rotate(-8)">
              <path
                d="M0 13 C-13 5 -18 -5 -15 -12 C-12 -18 -4 -18 -1 -12 L0 -10 L1 -12 C4 -18 12 -18 15 -12 C18 -5 13 5 0 13 Z"
                fill={`url(#${uid}-heart)`}
              />
              <ellipse cx="-6" cy="-7" rx="3.4" ry="2" fill="#ffffff" opacity="0.78" transform="rotate(-30 -6 -7)" />
              <circle cx="5" cy="-4" r="1.3" fill="#ffe5f0" opacity="0.75" />
            </g>
            <g transform="translate(246, 138) rotate(8)">
              <path
                d="M0 13 C-13 5 -18 -5 -15 -12 C-12 -18 -4 -18 -1 -12 L0 -10 L1 -12 C4 -18 12 -18 15 -12 C18 -5 13 5 0 13 Z"
                fill={`url(#${uid}-heart)`}
              />
              <ellipse cx="-6" cy="-7" rx="3.4" ry="2" fill="#ffffff" opacity="0.78" transform="rotate(-30 -6 -7)" />
              <circle cx="5" cy="-4" r="1.3" fill="#ffe5f0" opacity="0.75" />
            </g>
          </g>

          {/* Cute Shimmering Tears (Sad state) */}
          <g className="tears" aria-hidden="true">
            <path className="tear" d="M161 154 C156 162, 157 171, 162 171 C167 171, 168 162, 161 154 Z" fill="#8fd3ff" />
            <path className="tear" d="M259 154 C254 162, 255 171, 260 171 C265 171, 266 162, 259 154 Z" fill="#8fd3ff" />
          </g>

          {/* Glossy Button Nose */}
          <g transform="translate(210, 154)">
            <path d="M-16 -4 C-16 -12, 16 -12, 16 -4 C16 6, 6 12, 0 12 C-6 12, -16 6, -16 -4 Z" fill={`url(#${uid}-nose)`} />
            <ellipse cx="-5" cy="-5" rx="5.5" ry="2.8" fill="#ffffff" opacity="0.45" />
          </g>

          {/* Expressive Mouths */}
          <g className="mouths">
            <path className="mouth mouth-smile" d="M210 166 L210 176 M210 176 Q196 190 183 177 M210 176 Q224 190 237 177" fill="none" stroke="#4a281d" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            <g className="mouth mouth-happy">
              <path d="M210 166 L210 173" stroke="#4a281d" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M184 173 Q210 203 236 173 Z" fill="#9c2448" stroke="#4a281d" strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M196 185 Q210 196 224 185 Q210 177 196 185 Z" fill="#ff7ead" />
            </g>
            <path className="mouth mouth-sad" d="M210 166 L210 176 M191 187 Q210 172 229 187" fill="none" stroke="#4a281d" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}
