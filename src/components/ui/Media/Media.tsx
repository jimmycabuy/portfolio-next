import Image from 'next/image';
import type { MediaImage } from '@/types/media.types';
export function Media({
  image,
  alt,
  sizes,
  priority = false,
  className,
}: {
  image: MediaImage;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={image.src}
      width={image.width}
      height={image.height}
      alt={alt}
      sizes={sizes}
      preload={priority}
      className={className}
    />
  );
}
