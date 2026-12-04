'use client';
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import type { HeroPin } from '@/data/heroJourney';
import type { CoverTransform } from '@/lib/useFrameSequence';

type Props = {
  pins: HeroPin[];
  visible: boolean;
  isMobile: boolean;
  mobileCrop: { x: number; width: number; sourceWidth: number };
  coverTransform: CoverTransform;
  srcWidth: number;
  srcHeight: number;
};

function pinToScreen(
  pin: HeroPin,
  ct: CoverTransform,
  srcW: number,
  srcH: number,
  boxW: number,
  boxH: number,
): { x: number; y: number; visible: boolean } {
  const frameX = (pin.x / 100) * srcW;
  const frameY = (pin.y / 100) * srcH;
  const screenX = frameX * ct.scale + ct.offsetX;
  const screenY = frameY * ct.scale + ct.offsetY;
  const pctX = (screenX / boxW) * 100;
  const pctY = (screenY / boxH) * 100;
  const visible = pctX >= -2 && pctX <= 102 && pctY >= -2 && pctY <= 102;
  return { x: pctX, y: pctY, visible };
}

function labelPosition(side: HeroPin['side']) {
  switch (side) {
    case 'right': return 'left-4 top-1/2 -translate-y-1/2';
    case 'left':  return 'right-4 top-1/2 -translate-y-1/2';
    case 'top':   return 'left-1/2 -translate-x-1/2 bottom-4';
    case 'bottom': return 'left-1/2 -translate-x-1/2 top-4';
    default:      return 'left-4 top-1/2 -translate-y-1/2';
  }
}

const RIGHT_SAFE_ZONE = 88;

export function HeroPins({ pins, visible, isMobile, mobileCrop, coverTransform, srcWidth, srcHeight }: Props) {
  const [debug, setDebug] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [boxSize, setBoxSize] = useState({ w: 1440, h: 700 });

  useEffect(() => {
    try { setDebug(new URLSearchParams(window.location.search).get('debug') === 'pins'); } catch {}
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setBoxSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const screenPins = pins.map(pin => ({
    pin,
    screen: pinToScreen(pin, coverTransform, srcWidth, srcHeight, boxSize.w, boxSize.h),
  }));

  const visiblePins = screenPins.filter(p => p.screen.visible);
  const hiddenPins = screenPins.filter(p => !p.screen.visible);

  return (
    <>
      <div
        ref={containerRef}
        className={cn(
          'absolute inset-0 pointer-events-none transition-opacity duration-500',
          visible ? 'opacity-100' : 'opacity-0',
        )}
      >
        {visiblePins.map(({ pin, screen }, i) => {
          const inSafeZone = screen.x > ((boxSize.w - RIGHT_SAFE_ZONE) / boxSize.w) * 100;
          if (inSafeZone) return null;

          return (
            <Link
              key={`${pin.categoryNumber}-${pin.label}-${i}`}
              href={pin.href}
              className={cn(
                'absolute pointer-events-auto group',
                'focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2 rounded',
              )}
              style={{ left: `${screen.x}%`, top: `${screen.y}%`, transform: 'translate(-50%, -50%)' }}
              tabIndex={visible ? 0 : -1}
              aria-label={`${pin.categoryNumber} ${pin.label}`}
            >
              <span className="block w-2.5 h-2.5 rounded-full bg-[var(--color-gold-500)] shadow-[0_0_6px_rgba(191,155,48,0.6)] ring-2 ring-[var(--color-ivory)]/60" />
              <span className={cn(
                'absolute whitespace-nowrap flex items-center gap-1.5 px-2 py-1 rounded-full bg-[var(--color-ivory)]/92 backdrop-blur-[3px] border border-[var(--color-gold-500)]/40 shadow-sm text-[11px] font-semibold tracking-wide',
                labelPosition(pin.side),
              )}>
                <span className="text-[var(--color-gold-500)] text-[10px]">{pin.categoryNumber}</span>
                <span className="text-[var(--color-walnut-700)]">{pin.label}</span>
              </span>
              {debug && (
                <span className="absolute -top-5 left-0 text-[9px] bg-black text-white px-1 rounded">
                  {screen.x.toFixed(1)},{screen.y.toFixed(1)}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {isMobile && hiddenPins.length > 0 && visible && (
        <div className="absolute bottom-14 left-2 right-[88px] flex flex-wrap gap-1.5 justify-start pointer-events-auto">
          {hiddenPins.map(({ pin }, i) => (
            <Link
              key={`mob-${pin.categoryNumber}-${pin.label}-${i}`}
              href={pin.href}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--color-ivory)]/90 backdrop-blur-[3px] border border-[var(--color-gold-500)]/40 text-[10px] font-semibold"
              tabIndex={visible ? 0 : -1}
            >
              <span className="text-[var(--color-gold-500)]">{pin.categoryNumber}</span>
              <span className="text-[var(--color-walnut-700)]">{pin.label}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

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
