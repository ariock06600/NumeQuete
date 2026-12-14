interface WorldEmblemSvgProps {
  worldId: number;
  className?: string;
}

export function WorldEmblemSvg({ worldId, className = 'w-14 h-14' }: WorldEmblemSvgProps) {
  switch (worldId) {
    case 2:
      // Le Phare du Gardien: Emerald Shield & Lantern
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#0F2A2E" stroke="#10B981" strokeOpacity="0.45" strokeWidth="1.5" />
          <path
            d="M32 13L47 19V31.5C47 41.2 40.6 48.8 32 52C23.4 48.8 17 41.2 17 31.5V19L32 13Z"
            fill="#10B981"
            fillOpacity="0.22"
            stroke="#34D399"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="29" r="4" fill="#34D399" />
          <path d="M30.5 32.5H33.5L34.5 41H29.5L30.5 32.5Z" fill="#34D399" />
        </svg>
      );
    case 3:
      // L'Atelier des Arts: Warm Amber Canvas & Brush
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#2A1F12" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.5" />
          <rect x="15" y="17" width="24" height="28" rx="4" fill="#F59E0B" fillOpacity="0.2" stroke="#FBBF24" strokeWidth="2.2" />
          <line x1="20" y1="24" x2="34" y2="24" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="20" y1="30" x2="31" y2="30" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="20" y="35" width="12" height="5" rx="1.5" fill="#FBBF24" />
          <path
            d="M46.5 19.5L49.5 22.5L37.5 34.5L33.5 35.5L34.5 31.5L46.5 19.5Z"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 4:
      // L'Observatoire du Web: Sky Compass & Lens
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#102542" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.5" />
          <circle cx="30" cy="30" r="14" fill="#38BDF8" fillOpacity="0.18" stroke="#38BDF8" strokeWidth="2.2" />
          <path
            d="M35.5 24.5L32.5 32.5L24.5 35.5L27.5 27.5L35.5 24.5Z"
            fill="#FBBF24"
            stroke="#F59E0B"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line x1="40.5" y1="40.5" x2="49" y2="49" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 5:
    default:
      // Le Port des Messagers: Indigo Mail & Beacon
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#1F1B3A" stroke="#A78BFA" strokeOpacity="0.45" strokeWidth="1.5" />
          <rect x="15" y="21" width="34" height="22" rx="4" fill="#8B5CF6" fillOpacity="0.2" stroke="#A78BFA" strokeWidth="2.2" />
          <path d="M16.5 23L32 34L47.5 23" stroke="#C4B5FD" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="46" cy="21" r="4.5" fill="#FBBF24" />
        </svg>
      );
  }
}
