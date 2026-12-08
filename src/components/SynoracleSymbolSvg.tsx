import { useId } from 'react';

interface SynoracleSymbolSvgProps {
  className?: string;
  /** Render crisp subtle ambient rim glow via SVG drop-shadow filter */
  glow?: boolean;
}

/**
 * Pure transparent vector recreation of the Synoracle Hexagon-S emblem.
 * Derived strictly from the proportions and palette of /assets/synoracle-logo.png
 * with zero enclosing box, background fill, or wordmark text.
 */
export function SynoracleSymbolSvg({
  className = 'h-16 w-16',
  glow = true,
}: SynoracleSymbolSvgProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');

  const pieceAPath =
    'M60 8 L110 37 L110 56 L60 27 L25 47 L25 52 L71 78 L58 93 L10 65 L10 37 Z';

  return (
    <svg
      viewBox="0 0 120 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <clipPath id={`syn-clip-a-${uid}`}>
          <path d={pieceAPath} />
        </clipPath>
        <clipPath id={`syn-clip-b-${uid}`}>
          <path d={pieceAPath} transform="rotate(180 60 66)" />
        </clipPath>

        {/* Primary faceted royal indigo -> electric violet gradients matching authentic emblem */}
        <linearGradient id={`syn-base-a-${uid}`} x1="12" y1="12" x2="108" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6149FC" />
          <stop offset="35%" stopColor="#4338CA" />
          <stop offset="72%" stopColor="#5B34E7" />
          <stop offset="100%" stopColor="#26139D" />
        </linearGradient>

        <linearGradient id={`syn-base-b-${uid}`} x1="108" y1="120" x2="12" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="38%" stopColor="#512BEC" />
          <stop offset="74%" stopColor="#3418B0" />
          <stop offset="100%" stopColor="#26139D" />
        </linearGradient>

        <linearGradient id={`syn-sheen-tl-${uid}`} x1="10" y1="36" x2="62" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C29AFC" stopOpacity="0.96" />
          <stop offset="48%" stopColor="#8B5CF6" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#4338CA" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={`syn-sheen-br-${uid}`} x1="110" y1="96" x2="58" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.9" />
          <stop offset="52%" stopColor="#6E3CFD" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#3121CD" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={`syn-edge-glow-${uid}`} x1="20" y1="14" x2="102" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0.72" />
          <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.6" />
        </linearGradient>

        {glow && (
          <filter id={`syn-glow-${uid}`} x="-18%" y="-18%" width="136%" height="136%">
            <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#7C3AED" floodOpacity="0.45" />
          </filter>
        )}
      </defs>

      <g filter={glow ? `url(#syn-glow-${uid})` : undefined}>
        {/* Piece A: Upper-left faceted S-ribbon */}
        <g clipPath={`url(#syn-clip-a-${uid})`}>
          <rect x="0" y="0" width="120" height="132" fill={`url(#syn-base-a-${uid})`} />
          {/* Specular upper-left crystal facet */}
          <polygon points="10,37 60,8 60,27 25,47" fill={`url(#syn-sheen-tl-${uid})`} />
          {/* Dark recessed inner crown fold */}
          <polygon points="60,8 110,37 110,56 60,27" fill="#26139D" fillOpacity="0.58" />
          {/* Diagonal illuminated upper-right bevel */}
          <polygon points="60,8 110,37 86,42 60,22" fill="#8B5CF6" fillOpacity="0.34" />
          {/* Mid-spine diagonal bevel ridge */}
          <polygon points="10,65 25,52 71,78 58,93" fill="#622EF9" fillOpacity="0.66" />
          {/* Specular corner glint */}
          <polygon points="10,37 32,24 38,34 10,50" fill="#EDE9FE" fillOpacity="0.42" />
        </g>

        {/* Piece B: Lower-right faceted S-ribbon (exact 180-deg rotational symmetry) */}
        <g clipPath={`url(#syn-clip-b-${uid})`}>
          <rect x="0" y="0" width="120" height="132" fill={`url(#syn-base-b-${uid})`} />
          {/* Specular lower-right crystal facet */}
          <polygon points="110,95 60,124 60,105 95,85" fill={`url(#syn-sheen-br-${uid})`} />
          {/* Dark recessed lower-left fold */}
          <polygon points="60,124 10,95 10,76 60,105" fill="#26139D" fillOpacity="0.52" />
          {/* Mid-spine diagonal highlight */}
          <polygon points="110,67 95,80 49,54 62,39" fill="#6E3CFD" fillOpacity="0.62" />
          {/* Specular corner highlight */}
          <polygon points="110,95 88,108 82,98 110,82" fill="#DDD6FE" fillOpacity="0.38" />
        </g>

        {/* Crisp sub-pixel isometric rim definition */}
        <path
          d={pieceAPath}
          stroke={`url(#syn-edge-glow-${uid})`}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d={pieceAPath}
          transform="rotate(180 60 66)"
          stroke={`url(#syn-edge-glow-${uid})`}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
