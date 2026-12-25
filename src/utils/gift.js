export const DEFAULT_GIFT = {
  to: 'Chaitharaa',
  from: 'I am your friend',
  msg: [
    "I don't know why, but every time I see you, I automatically get a smile on my face. There is something really special about you that I can't explain in words. Your beautiful smile, your cute face, your lovely behaviour, and your sweet nature make you different from everyone else.",
    "You know what? You remind me of a teddy bear – so cute, adorable, and full of positive vibes. 🧸❤️ Whenever I see you, I feel happy, even if I'm having a bad day. Sometimes, just seeing someone can make your day better, and for me, you're that kind of person.",
    "I don't know how much you realise it, but you have a beautiful personality. I always like seeing you, talking to you, and enjoying those little moments whenever you're around.",
    "I'm not saying all this to impress you. I'm just expressing what I genuinely feel. Keep smiling, Chaitharaa. Your smile is really special! ❤️😊",
  ].join('\n\n'),
};

export const NO_STEPS = [
  {
    label: 'NO?',
    sub: 'Really?',
    mood: 'shy',
    eyebrow: 'Wait a second...',
    subline: 'Hey! The NO button ran away!',
    note: 'Teddy tilted its head in disbelief! 🥺',
    yesScale: 1.07,
    noScale: 0.96,
  },
  {
    label: 'Catch me!',
    sub: 'Nope!',
    mood: 'shy',
    eyebrow: 'Too slow!',
    subline: 'Think about all our fun moments!',
    note: 'The YES paw is waiting right there 💗',
    yesScale: 1.13,
    noScale: 0.94,
  },
  {
    label: 'Nuh-uh!',
    sub: 'Please?',
    mood: 'sad',
    eyebrow: 'Oh nooo...',
    subline: 'Even the teddy bear is getting teary-eyed!',
    note: 'Look at those tiny puppy tears... 😢',
    yesScale: 1.19,
    noScale: 0.9,
  },
  {
    label: 'Try again!',
    sub: 'Haha',
    mood: 'sad',
    eyebrow: 'Nice try!',
    subline: 'That button really refuses to say NO!',
    note: 'Just tap the cute glowing YES button ✨',
    yesScale: 1.24,
    noScale: 0.88,
  },
  {
    label: 'Never!',
    sub: 'Say YES!',
    mood: 'sad',
    eyebrow: 'Still chasing?',
    subline: 'You already know the answer in your heart 💖',
    note: 'Teddy is begging for a YES right now 🥺💗',
    yesScale: 1.28,
    noScale: 0.86,
  },
  {
    label: 'Zoom!',
    sub: 'Nope!',
    mood: 'sad',
    eyebrow: 'Boing!',
    subline: 'Okay I can do this all day 😄',
    note: 'One click on YES makes teddy super happy! 🥰',
    yesScale: 1.3,
    noScale: 0.85,
  },
];

export function loadGiftFromURL() {
  try {
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return { ...DEFAULT_GIFT };
    const params = new URLSearchParams(hash);
    return {
      to: (params.get('to') || DEFAULT_GIFT.to).trim().slice(0, 32) || DEFAULT_GIFT.to,
      from: (params.get('from') || DEFAULT_GIFT.from).trim().slice(0, 32) || DEFAULT_GIFT.from,
      msg: (params.get('msg') || DEFAULT_GIFT.msg).trim().slice(0, 1200) || DEFAULT_GIFT.msg,
    };
  } catch {
    return { ...DEFAULT_GIFT };
  }
}

export function saveGiftToURL(data) {
  const params = new URLSearchParams();
  if (data.to && data.to !== DEFAULT_GIFT.to) params.set('to', data.to);
  if (data.from && data.from !== DEFAULT_GIFT.from) params.set('from', data.from);
  if (data.msg && data.msg !== DEFAULT_GIFT.msg) params.set('msg', data.msg);
  const qs = params.toString();
  const newUrl = qs ? `${window.location.pathname}#${qs}` : window.location.pathname;
  window.history.replaceState(null, '', newUrl);
}
