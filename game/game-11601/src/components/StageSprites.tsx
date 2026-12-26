import React from 'react';

interface SpriteProps {
  className?: string;
}

/** High-craft cel-shaded Scratch Cat sprite with glossy anime lighting */
export const CatSprite: React.FC<SpriteProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-hidden="true">
    <defs>
      <linearGradient id="catFur" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fdba74" />
        <stop offset="55%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#ea580c" />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="56" rx="16" ry="4" fill="#0f172a" opacity="0.22" />
    <path d="M15 24 L10 7 L27 16 Z" fill="url(#catFur)" stroke="#7c2d12" strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M49 24 L54 7 L37 16 Z" fill="url(#catFur)" stroke="#7c2d12" strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M16 21 L13 11 L23 17 Z" fill="#ffedd5" />
    <path d="M48 21 L51 11 L41 17 Z" fill="#ffedd5" />
    <ellipse cx="32" cy="36" rx="22" ry="18.5" fill="url(#catFur)" stroke="#7c2d12" strokeWidth="2.6" />
    {/* Forehead tabby stripes */}
    <path d="M28 19 L29 24 M32 18 L32 25 M36 19 L35 24" stroke="#c2410c" strokeWidth="2.2" strokeLinecap="round" />
    {/* Cream muzzle + glossy top highlight */}
    <ellipse cx="32" cy="43" rx="14.5" ry="10" fill="#fff7ed" />
    <ellipse cx="26" cy="23" rx="7" ry="2.6" fill="#ffffff" opacity="0.32" />
    {/* Expressive anime eyes */}
    <ellipse cx="23.2" cy="32.5" rx="4.6" ry="5.6" fill="#ffffff" stroke="#1e293b" strokeWidth="1.9" />
    <ellipse cx="40.8" cy="32.5" rx="4.6" ry="5.6" fill="#ffffff" stroke="#1e293b" strokeWidth="1.9" />
    <ellipse cx="24.2" cy="33" rx="2.5" ry="3.2" fill="#0f172a" />
    <ellipse cx="41.8" cy="33" rx="2.5" ry="3.2" fill="#0f172a" />
    <circle cx="25.2" cy="31.2" r="1.2" fill="#ffffff" />
    <circle cx="42.8" cy="31.2" r="1.2" fill="#ffffff" />
    {/* Blush + nose + smile */}
    <ellipse cx="16.5" cy="39" rx="3" ry="1.6" fill="#fb7185" opacity="0.45" />
    <ellipse cx="47.5" cy="39" rx="3" ry="1.6" fill="#fb7185" opacity="0.45" />
    <polygon points="32,37 28.5,40.5 35.5,40.5" fill="#ea580c" stroke="#7c2d12" strokeWidth="1" strokeLinejoin="round" />
    <path d="M26 43.5 Q32 48.5 38 43.5" fill="none" stroke="#7c2d12" strokeWidth="2.3" strokeLinecap="round" />
    <line x1="9" y1="36" x2="18.5" y2="38" stroke="#7c2d12" strokeWidth="1.9" strokeLinecap="round" />
    <line x1="9" y1="41.5" x2="18.5" y2="41.5" stroke="#7c2d12" strokeWidth="1.9" strokeLinecap="round" />
    <line x1="55" y1="36" x2="45.5" y2="38" stroke="#7c2d12" strokeWidth="1.9" strokeLinecap="round" />
    <line x1="55" y1="41.5" x2="45.5" y2="41.5" stroke="#7c2d12" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

/** High-craft cel-shaded puppy sprite (Dog2) */
export const DogSprite: React.FC<SpriteProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-hidden="true">
    <defs>
      <linearGradient id="dogFur" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="56" rx="15" ry="3.8" fill="#0f172a" opacity="0.22" />
    <ellipse cx="13" cy="31" rx="7.5" ry="14" transform="rotate(14 13 31)" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
    <ellipse cx="51" cy="31" rx="7.5" ry="14" transform="rotate(-14 51 31)" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
    <ellipse cx="32" cy="35" rx="19.5" ry="17.5" fill="url(#dogFur)" stroke="#78350f" strokeWidth="2.6" />
    <ellipse cx="32" cy="42" rx="12.5" ry="9.2" fill="#fef9c3" />
    <circle cx="24" cy="31" r="3.8" fill="#1e293b" />
    <circle cx="40" cy="31" r="3.8" fill="#1e293b" />
    <circle cx="25.2" cy="29.6" r="1.4" fill="#ffffff" />
    <circle cx="41.2" cy="29.6" r="1.4" fill="#ffffff" />
    <ellipse cx="32" cy="37.5" rx="4.5" ry="3.2" fill="#451a03" />
    <ellipse cx="31" cy="36.5" rx="1.4" ry="0.8" fill="#ffffff" opacity="0.5" />
    <path d="M26.5 43.5 Q32 47.5 37.5 43.5" fill="none" stroke="#78350f" strokeWidth="2.3" strokeLinecap="round" />
    <path d="M29.5 45.5 Q32 51.5 34.5 45.5" fill="#fb7185" stroke="#be123c" strokeWidth="1.2" />
  </svg>
);

/** Crisp stylized nocturnal violet Bat sprite */
export const BatSprite: React.FC<SpriteProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-hidden="true">
    <defs>
      <linearGradient id="batWing" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#8b5cf6" />
        <stop offset="100%" stopColor="#5b21b6" />
      </linearGradient>
    </defs>
    <path
      d="M32 32 C22 20 9 20 3 29 C9 34 11 41 16 44 C20 39 25 39 32 43 C39 39 44 39 48 44 C53 41 55 34 61 29 C55 20 42 20 32 32 Z"
      fill="url(#batWing)"
      stroke="#3b0764"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path d="M23 26 L20 13 L29 22 Z" fill="#a78bfa" stroke="#3b0764" strokeWidth="2.2" />
    <path d="M41 26 L44 13 L35 22 Z" fill="#a78bfa" stroke="#3b0764" strokeWidth="2.2" />
    <circle cx="32" cy="32" r="11.5" fill="#7c3aed" stroke="#3b0764" strokeWidth="2.4" />
    <circle cx="27.5" cy="31" r="3" fill="#fde047" />
    <circle cx="36.5" cy="31" r="3" fill="#fde047" />
    <circle cx="27.5" cy="31" r="1.4" fill="#0f172a" />
    <circle cx="36.5" cy="31" r="1.4" fill="#0f172a" />
    <path d="M27.5 37.5 L29.8 40.5 L32 37.5 L34.2 40.5 L36.5 37.5" fill="none" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

/** Crisp scout Ant sprite with glossy shell highlight */
export const AntSprite: React.FC<SpriteProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 48 48" className={`${className} drop-shadow-xs`} aria-hidden="true">
    <ellipse cx="24" cy="37" rx="14" ry="3.2" fill="#451a03" opacity="0.2" />
    <line x1="18" y1="25" x2="9" y2="17" stroke="#7c2d12" strokeWidth="2.3" strokeLinecap="round" />
    <line x1="24" y1="26" x2="17" y2="36" stroke="#7c2d12" strokeWidth="2.3" strokeLinecap="round" />
    <line x1="30" y1="25" x2="37" y2="35" stroke="#7c2d12" strokeWidth="2.3" strokeLinecap="round" />
    <line x1="31" y1="21" x2="39" y2="14" stroke="#7c2d12" strokeWidth="2.3" strokeLinecap="round" />
    <ellipse cx="13.5" cy="25.5" rx="7.5" ry="5.8" fill="#b45309" stroke="#451a03" strokeWidth="2.1" />
    <ellipse cx="12" cy="23.5" rx="3" ry="1.5" fill="#fbbf24" opacity="0.55" />
    <ellipse cx="24.5" cy="24.5" rx="5.8" ry="4.6" fill="#d97706" stroke="#451a03" strokeWidth="2.1" />
    <circle cx="34.5" cy="22" r="6.2" fill="#ea580c" stroke="#451a03" strokeWidth="2.1" />
    <circle cx="36.6" cy="20.5" r="2.1" fill="#ffffff" />
    <circle cx="37.2" cy="20.5" r="1.1" fill="#0f172a" />
    <path d="M36 16 Q41 9 45 12" fill="none" stroke="#451a03" strokeWidth="2" strokeLinecap="round" />
    <path d="M33 16 Q35 8 40 8" fill="none" stroke="#451a03" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Golden shaded Swiss Cheese wedge sprite */
export const CheeseSprite: React.FC<SpriteProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-hidden="true">
    <defs>
      <linearGradient id="cheeseSide" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="54" rx="22" ry="4.2" fill="#78350f" opacity="0.25" />
    <polygon points="8,36 46,13 56,28 56,50 8,50" fill="url(#cheeseSide)" stroke="#92400e" strokeWidth="2.8" strokeLinejoin="round" />
    <polygon points="8,36 46,13 56,28 18,36" fill="#fef08a" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
    <circle cx="24" cy="43" r="4.4" fill="#b45309" opacity="0.72" />
    <circle cx="40" cy="40" r="5.2" fill="#b45309" opacity="0.72" />
    <circle cx="49" cy="44" r="2.8" fill="#b45309" opacity="0.72" />
    <ellipse cx="34" cy="25.5" rx="4.4" ry="2.4" fill="#f59e0b" opacity="0.75" />
  </svg>
);

/** Academy track Runner sprite with athletic detailing & motion lines */
export const RunnerSprite: React.FC<SpriteProps & { jumping?: boolean }> = ({
  className = 'w-11 h-11',
  jumping = false,
}) => (
  <svg viewBox="0 0 64 64" className={`${className} drop-shadow-md`} aria-hidden="true">
    {/* Speed lines when jumping */}
    {jumping && (
      <g stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.8">
        <line x1="4" y1="22" x2="14" y2="22" />
        <line x1="2" y1="30" x2="11" y2="30" />
      </g>
    )}
    {/* Head + Headband + Flowing Hair */}
    <circle cx="36" cy="14" r="7.8" fill="#fde68a" stroke="#1e293b" strokeWidth="2.3" />
    <path d="M28 13 C30 5 41 4 44 11 C39 9 33 10 28 13 Z" fill="#1e3a8a" />
    <path d="M28.5 12 H43.5" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="39.5" cy="14" r="1.2" fill="#0f172a" />
    {/* Academy Jersey + Stripe */}
    <path d="M31 23 L42 25 L37 39 L26 36 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.3" strokeLinejoin="round" />
    <line x1="30" y1="29" x2="39" y2="31" stroke="#fde047" strokeWidth="2.4" />
    {/* Arms */}
    <path
      d={jumping ? 'M35 26 L50 17 M31 27 L17 22' : 'M35 26 L49 31 M31 27 L18 32'}
      stroke="#fbbf24"
      strokeWidth="4.4"
      strokeLinecap="round"
    />
    {/* Legs */}
    <path
      d={jumping ? 'M34 38 L49 44 L56 39 M28 36 L16 44 L9 40' : 'M34 38 L45 50 L53 54 M28 36 L22 50 L13 55'}
      fill="none"
      stroke="#1e293b"
      strokeWidth="4.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Sneakers */}
    <ellipse cx={jumping ? 56 : 53} cy={jumping ? 39 : 54} rx="4" ry="2.8" fill="#f43f5e" stroke="#881337" strokeWidth="1.4" />
    <ellipse cx={jumping ? 9 : 13} cy={jumping ? 40 : 55} rx="4" ry="2.8" fill="#f43f5e" stroke="#881337" strokeWidth="1.4" />
  </svg>
);

/** Track Hurdle Barrier sprite */
export const HurdleSprite: React.FC<SpriteProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 56 56" className={`${className} drop-shadow-sm`} aria-hidden="true">
    <rect x="9" y="15" width="38" height="11" rx="2.5" fill="#ffffff" stroke="#1e293b" strokeWidth="2.3" />
    <polygon points="15,15 23,15 19,26 11,26" fill="#2563eb" />
    <polygon points="31,15 39,15 35,26 27,26" fill="#2563eb" />
    <line x1="16" y1="26" x2="16" y2="48" stroke="#cbd5e1" strokeWidth="3.8" strokeLinecap="round" />
    <line x1="40" y1="26" x2="40" y2="48" stroke="#cbd5e1" strokeWidth="3.8" strokeLinecap="round" />
    <line x1="11" y1="48" x2="25" y2="48" stroke="#f59e0b" strokeWidth="4.4" strokeLinecap="round" />
    <line x1="35" y1="48" x2="49" y2="48" stroke="#f59e0b" strokeWidth="4.4" strokeLinecap="round" />
  </svg>
);

/** Stylized Malware / Defense Drone sprite with energy visor */
export const DroneSprite: React.FC<SpriteProps & { cleared?: boolean }> = ({
  className = 'w-9 h-9',
  cleared = false,
}) => (
  <svg viewBox="0 0 64 64" className={`${className} drop-shadow-md`} aria-hidden="true">
    <line x1="12" y1="19" x2="52" y2="19" stroke={cleared ? '#34d399' : '#fb7185'} strokeWidth="3.2" strokeLinecap="round" />
    <ellipse cx="12" cy="17" rx="9" ry="2.8" fill={cleared ? '#6ee7b7' : '#fda4af'} />
    <ellipse cx="52" cy="17" rx="9" ry="2.8" fill={cleared ? '#6ee7b7' : '#fda4af'} />
    <rect
      x="17"
      y="22"
      width="30"
      height="24"
      rx="10"
      fill={cleared ? '#059669' : '#e11d48'}
      stroke="#ffffff"
      strokeWidth="2.5"
    />
    <rect x="23" y="29" width="18" height="9" rx="4.5" fill="#0f172a" />
    <circle cx="28.5" cy="33.5" r="2.4" fill={cleared ? '#34d399' : '#fbbf24'} />
    <circle cx="35.5" cy="33.5" r="2.4" fill={cleared ? '#34d399' : '#fbbf24'} />
    <line x1="32" y1="46" x2="32" y2="52" stroke={cleared ? '#34d399' : '#fb7185'} strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
