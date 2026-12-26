import { useEffect, useRef, useState } from 'react';
import { Coffee } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  zoomOnHover?: boolean;
  distortOnHover?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  zoomOnHover = true,
  distortOnHover = false,
}: SafeImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-gutter-sm bg-gradient-to-br from-dark-surface-container-high via-dark-surface-container to-dark-surface-container-lowest text-dark-on-surface-variant p-gutter-md text-center ${className}`}
      >
        <Coffee className="w-8 h-8 text-dark-primary-container" aria-hidden="true" />
        <span className="font-mono text-label-md text-dark-secondary">
          {fallbackTitle ?? alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-dark-surface-container ${className}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 skeleton-shimmer pointer-events-none"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`block w-full h-full object-cover ${loaded ? 'opacity-100 image-reveal' : 'opacity-0'} ${
          zoomOnHover ? 'hover-zoom' : ''
        } ${distortOnHover ? 'distort-hover' : ''}`}
      />
    </div>
  );
}
