import { useState, type ReactNode } from 'react';

interface IllustratedImageProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  fallbackIcon?: ReactNode;
}

export function IllustratedImage({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  imgClassName = '',
  priority = false,
  fallbackIcon,
}: IllustratedImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-ajrak-ground via-white to-ajrak-gold/15 dark:from-ajrak-dark dark:via-ajrak-cardDark dark:to-ajrak-indigo/50 ${aspectClass} ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-300 ease-out ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-2 text-ajrak-indigo/70 dark:text-ajrak-gold/80">
          {fallbackIcon}
          <span className="text-xs font-semibold max-w-[16rem] leading-snug">{alt}</span>
        </div>
      )}
    </div>
  );
}
