import { useState } from 'react';

type MascotProps = {
  alt: string;
  className?: string;
  animated?: boolean;
};

export function Mascot({ alt, className = '', animated = false }: MascotProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const classes = [className, animated && 'mascot-float'].filter(Boolean).join(' ');

  if (imageFailed) {
    return (
      <span
        className={`${classes} mascot-fallback`.trim()}
        role={alt ? 'img' : undefined}
        aria-label={alt ? `${alt} (image unavailable)` : undefined}
        aria-hidden={alt === '' ? true : undefined}
        data-mascot-fallback
      />
    );
  }

  return (
    <img
      src="/assets/mascot.png"
      className={classes || undefined}
      alt={alt}
      aria-hidden={alt === '' ? true : undefined}
      onError={() => setImageFailed(true)}
    />
  );
}
