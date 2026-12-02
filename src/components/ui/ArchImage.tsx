import { cn } from '@/lib/cn';
import { ConceptChip } from './ConceptChip';
import Image from 'next/image';

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** Mark the image as a concept visualisation (AI/3D render) — adds a corner chip. */
  concept?: boolean;
  /** Aspect ratio of the arch frame (width/height). Default 4/5 (tall arch). */
  aspect?: number;
  priority?: boolean;
};

export function ArchImage({ src, alt, className, concept, aspect = 4 / 5, priority }: Props) {
  return (
    <div
      className={cn(
        'arch-frame relative w-full overflow-hidden bg-[var(--color-sand)]',
        'ring-1 ring-[var(--color-line)]',
        className,
      )}
      style={{ aspectRatio: String(aspect) }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 480px, (min-width: 640px) 60vw, 92vw"
        className="object-cover"
        priority={priority}
      />
      {concept && (
        <div className="absolute left-3 bottom-3 z-10">
          <ConceptChip />
        </div>
      )}
    </div>
  );
}
