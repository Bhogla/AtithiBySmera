'use client';
import type { CoverTransform } from '@/lib/useFrameSequence';

export function HeroPinDebugOverlay({ onCapture, coverTransform, srcWidth, srcHeight }: {
  onCapture: (x: number, y: number) => void;
  coverTransform: CoverTransform;
  srcWidth: number;
  srcHeight: number;
}) {
  return (
    <div
      className="absolute inset-0 cursor-crosshair z-50"
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;
        const frameX = ((screenX - coverTransform.offsetX) / coverTransform.scale / srcWidth) * 100;
        const frameY = ((screenY - coverTransform.offsetY) / coverTransform.scale / srcHeight) * 100;
        onCapture(frameX, frameY);
        try {
          navigator.clipboard.writeText(`x: ${frameX.toFixed(1)}, y: ${frameY.toFixed(1)}`);
        } catch {}
      }}
    />
  );
}
