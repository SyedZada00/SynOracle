import { useState } from 'react';

interface SynoracleLogoProps {
  size?: 'header' | 'footer';
}

export function SynoracleLogo({ size = 'header' }: SynoracleLogoProps) {
  const [imgError, setImgError] = useState(false);

  const boxClasses =
    size === 'header'
      ? 'h-7 w-[132px] min-[375px]:h-8 min-[375px]:w-[150px] sm:h-10 sm:w-[188px] lg:h-11 lg:w-[208px]'
      : 'h-10 w-[188px] sm:h-11 sm:w-[212px]';

  if (imgError) {
    return (
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <span className="font-display text-base font-bold tracking-[0.14em] text-white sm:text-lg">
          SYNOR<span className="text-violet-400">Λ</span>CLE
        </span>
      </span>
    );
  }

  return (
    <span className={`relative block shrink-0 overflow-hidden ${boxClasses}`}>
      <picture>
        <source srcSet="/assets/synoracle-logo.webp" type="image/webp" />
        <img
          src="/assets/synoracle-logo.png"
          alt="Synoracle Technologies"
          width={680}
          height={144}
          decoding="async"
          fetchPriority={size === 'header' ? 'high' : 'auto'}
          loading={size === 'footer' ? 'lazy' : 'eager'}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-contain object-left select-none mix-blend-lighten"
        />
      </picture>
    </span>
  );
}
