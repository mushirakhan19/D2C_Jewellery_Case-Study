import { useEffect, useRef, useState } from 'react';
import type { ArtworkVariant } from '../types';
import { JewelleryArtwork } from './JewelleryArtwork';

interface ProductImageProps {
  src?: string;
  alt: string;
  artworkVariant: ArtworkVariant;
  priority?: boolean;
  aspectClassName?: string;
  className?: string;
}

export function ProductImage({
  src,
  alt,
  artworkVariant,
  priority = false,
  aspectClassName = 'aspect-square',
  className = '',
}: ProductImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!src) return;
    const img = imgRef.current;
    if (!img || !img.complete) return;
    if (img.naturalWidth > 0) {
      setLoadedSrc(src);
    } else {
      setFailedSrc(src);
    }
  }, [src]);

  const hasImage = Boolean(src);
  const hasError = !hasImage || (src !== undefined && failedSrc === src);
  const isLoaded = src !== undefined && loadedSrc === src;

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#F3EFE7] ${aspectClassName} ${className}`}
    >
      {hasError ? (
        <JewelleryArtwork variant={artworkVariant} label={alt} />
      ) : (
        <>
          {!isLoaded && (
            <div
              className="skeleton-shimmer absolute inset-0"
              aria-hidden="true"
            />
          )}
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            width={600}
            height={600}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => {
              if (src) setLoadedSrc(src);
            }}
            onError={() => {
              if (src) setFailedSrc(src);
            }}
            className={`h-full w-full object-cover object-center transition-opacity duration-200 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      )}
    </div>
  );
}
