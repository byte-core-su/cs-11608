import React from 'react';

interface SpriteProps {
  className?: string;
}

/** Bright anime-style orange Scratch Cat sprite */
export const CatSprite: React.FC<SpriteProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M16 24 L11 8 L26 16 Z" fill="#f97316" stroke="#9a3412" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M48 24 L53 8 L38 16 Z" fill="#f97316" stroke="#9a3412" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M16 20 L14 12 L22 17 Z" fill="#fed7aa" />
    <path d="M48 20 L50 12 L42 17 Z" fill="#fed7aa" />
    <ellipse cx="32" cy="36" rx="21" ry="18" fill="#fb923c" stroke="#9a3412" strokeWidth="2.5" />
    <ellipse cx="32" cy="42" rx="14" ry="10" fill="#fff7ed" />
    <ellipse cx="23.5" cy="32" rx="4.2" ry="5.2" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <ellipse cx="40.5" cy="32" rx="4.2" ry="5.2" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
    <circle cx="24.5" cy="32.5" r="2.2" fill="#0f172a" />
    <circle cx="41.5" cy="32.5" r="2.2" fill="#0f172a" />
    <circle cx="25.3" cy="31.2" r="0.9" fill="#ffffff" />
    <circle cx="42.3" cy="31.2" r="0.9" fill="#ffffff" />
    <polygon points="32,37 29,40 35,40" fill="#ea580c" />
    <path d="M27 43 Q32 47 37 43" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="11" y1="36" x2="19" y2="38" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="11" y1="41" x2="19" y2="41" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="53" y1="36" x2="45" y2="38" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="53" y1="41" x2="45" y2="41" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Bright anime-style puppy sprite (Dog2) */
export const DogSprite: React.FC<SpriteProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <ellipse cx="14" cy="30" rx="7" ry="13" transform="rotate(14 14 30)" fill="#b45309" stroke="#78350f" strokeWidth="2.4" />
    <ellipse cx="50" cy="30" rx="7" ry="13" transform="rotate(-14 50 30)" fill="#b45309" stroke="#78350f" strokeWidth="2.4" />
    <ellipse cx="32" cy="35" rx="19" ry="17" fill="#fcd34d" stroke="#92400e" strokeWidth="2.5" />
    <ellipse cx="32" cy="41" rx="12" ry="9" fill="#fef9c3" />
    <circle cx="24" cy="31" r="3.4" fill="#1e293b" />
    <circle cx="40" cy="31" r="3.4" fill="#1e293b" />
    <circle cx="25" cy="29.8" r="1.2" fill="#ffffff" />
    <circle cx="41" cy="29.8" r="1.2" fill="#ffffff" />
    <ellipse cx="32" cy="37.5" rx="4.2" ry="3" fill="#451a03" />
    <path d="M27 43 Q32 47 37 43" fill="none" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M30 45 Q32 50 34 45" fill="#fb7185" />
  </svg>
);

/** Crisp stylized purple Bat sprite */
export const BatSprite: React.FC<SpriteProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path
      d="M32 32 C22 22 10 22 4 30 C10 34 12 40 16 42 C20 38 25 38 32 42 C39 38 44 38 48 42 C52 40 54 34 60 30 C54 22 42 22 32 32 Z"
      fill="#7c3aed"
      stroke="#4c1d95"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M24 26 L21 15 L29 22 Z" fill="#8b5cf6" stroke="#4c1d95" strokeWidth="2" />
    <path d="M40 26 L43 15 L35 22 Z" fill="#8b5cf6" stroke="#4c1d95" strokeWidth="2" />
    <circle cx="32" cy="32" r="11" fill="#8b5cf6" stroke="#4c1d95" strokeWidth="2.2" />
    <circle cx="28" cy="31" r="2.6" fill="#fde047" />
    <circle cx="36" cy="31" r="2.6" fill="#fde047" />
    <circle cx="28" cy="31" r="1.2" fill="#0f172a" />
    <circle cx="36" cy="31" r="1.2" fill="#0f172a" />
    <path d="M28 37 L30 39.5 L32 37 L34 39.5 L36 37" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Cute scout Ant sprite */
export const AntSprite: React.FC<SpriteProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <line x1="18" y1="24" x2="10" y2="17" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="24" y1="25" x2="18" y2="35" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="30" y1="24" x2="36" y2="34" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="31" y1="21" x2="38" y2="15" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
    <ellipse cx="14" cy="25" rx="7" ry="5.5" fill="#b45309" stroke="#451a03" strokeWidth="2" />
    <ellipse cx="24.5" cy="24" rx="5.5" ry="4.5" fill="#d97706" stroke="#451a03" strokeWidth="2" />
    <circle cx="34" cy="22" r="6" fill="#ea580c" stroke="#451a03" strokeWidth="2" />
    <circle cx="36" cy="20.5" r="1.8" fill="#ffffff" />
    <circle cx="36.5" cy="20.5" r="0.9" fill="#0f172a" />
    <path d="M36 16 Q40 10 44 12" fill="none" stroke="#451a03" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M33 16 Q35 9 39 9" fill="none" stroke="#451a03" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Golden Swiss Cheese wedge sprite */
export const CheeseSprite: React.FC<SpriteProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <polygon points="8,36 46,14 56,28 56,50 8,50" fill="#fbbf24" stroke="#b45309" strokeWidth="2.8" strokeLinejoin="round" />
    <polygon points="8,36 46,14 56,28 18,36" fill="#fde047" stroke="#b45309" strokeWidth="2.4" strokeLinejoin="round" />
    <circle cx="24" cy="43" r="4.2" fill="#d97706" opacity="0.65" />
    <circle cx="40" cy="40" r="5" fill="#d97706" opacity="0.65" />
    <circle cx="49" cy="44" r="2.8" fill="#d97706" opacity="0.65" />
    <ellipse cx="34" cy="26" rx="4" ry="2.2" fill="#f59e0b" opacity="0.7" />
  </svg>
);

/** Academy track Runner sprite */
export const RunnerSprite: React.FC<SpriteProps & { jumping?: boolean }> = ({
  className = 'w-11 h-11',
  jumping = false,
}) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* Head + Hair */}
    <circle cx="36" cy="14" r="7.5" fill="#fde68a" stroke="#1e293b" strokeWidth="2.2" />
    <path d="M29 12 C30 6 40 5 43 11 C39 9 33 10 29 12 Z" fill="#1d4ed8" />
    {/* Academy Jersey */}
    <path d="M32 23 L41 25 L36 39 L26 36 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.2" strokeLinejoin="round" />
    {/* Arms */}
    <path
      d={jumping ? 'M35 26 L49 18 M31 27 L18 22' : 'M35 26 L48 31 M31 27 L19 32'}
      stroke="#fbbf24"
      strokeWidth="4.2"
      strokeLinecap="round"
    />
    {/* Legs */}
    <path
      d={jumping ? 'M34 38 L48 44 L55 39 M28 36 L17 44 L10 40' : 'M34 38 L44 50 L52 54 M28 36 L22 50 L14 55'}
      fill="none"
      stroke="#1e293b"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Sneakers */}
    <circle cx={jumping ? 55 : 52} cy={jumping ? 39 : 54} r="3.2" fill="#f43f5e" />
    <circle cx={jumping ? 10 : 14} cy={jumping ? 40 : 55} r="3.2" fill="#f43f5e" />
  </svg>
);

/** Track Hurdle Barrier sprite */
export const HurdleSprite: React.FC<SpriteProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
    <rect x="10" y="16" width="36" height="10" rx="2" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
    <polygon points="15,16 23,16 19,26 11,26" fill="#2563eb" />
    <polygon points="31,16 39,16 35,26 27,26" fill="#2563eb" />
    <line x1="16" y1="26" x2="16" y2="48" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="40" y1="26" x2="40" y2="48" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="12" y1="48" x2="24" y2="48" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
    <line x1="36" y1="48" x2="48" y2="48" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

/** Stylized Malware / Defense Drone sprite */
export const DroneSprite: React.FC<SpriteProps & { cleared?: boolean }> = ({
  className = 'w-9 h-9',
  cleared = false,
}) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <line x1="14" y1="20" x2="50" y2="20" stroke={cleared ? '#34d399' : '#fb7185'} strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="14" cy="18" rx="8" ry="2.5" fill={cleared ? '#6ee7b7' : '#fda4af'} />
    <ellipse cx="50" cy="18" rx="8" ry="2.5" fill={cleared ? '#6ee7b7' : '#fda4af'} />
    <rect
      x="18"
      y="22"
      width="28"
      height="22"
      rx="9"
      fill={cleared ? '#059669' : '#e11d48'}
      stroke="#ffffff"
      strokeWidth="2.4"
    />
    <rect x="24" y="29" width="16" height="8" rx="4" fill="#0f172a" />
    <circle cx="29" cy="33" r="2.2" fill={cleared ? '#34d399' : '#fbbf24'} />
    <circle cx="35" cy="33" r="2.2" fill={cleared ? '#34d399' : '#fbbf24'} />
  </svg>
);
