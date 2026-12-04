'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import type { HeroPin } from '@/data/heroJourney';

type Props = {
  pins: HeroPin[];
  visible: boolean;
  isMobile: boolean;
  mobileCrop: { x: number; width: number; sourceWidth: number };
};

function convertToMobile(pin: HeroPin, crop: { x: number; width: number; sourceWidth: number }) {
  const absX = (pin.x / 100) * crop.sourceWidth;
  const relX = (absX - crop.x) / crop.width;
  if (relX < 0.02 || relX > 0.98) return null;
  return { ...pin, x: relX * 100, y: pin.y };
}

export function HeroPins({ pins, visible, isMobile, mobileCrop }: Props) {
  const [debug, setDebug] = useState(false);

  useEffect(() => {
    try { setDebug(new URLSearchParams(window.location.search).get('debug') === 'pins'); } catch {}
  }, []);

  const displayPins = isMobile
    ? pins.map(p => convertToMobile(p, mobileCrop)).filter((p): p is HeroPin => p !== null)
    : pins;

  const hiddenMobilePins = isMobile
    ? pins.filter(p => convertToMobile(p, mobileCrop) === null)
    : [];

  return (
    <>
      <div
        className={cn(
          'absolute inset-0 pointer-events-none transition-opacity duration-500',
          visible ? 'opacity-100' : 'opacity-0',
        )}
      >
        {displayPins.map((pin, i) => (
          <Link
            key={`${pin.categoryNumber}-${pin.label}-${i}`}
            href={pin.href}
            className={cn(
              'absolute pointer-events-auto group',
              'focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2 rounded',
            )}
            style={{ left: `${pin.x}%`, top: `${pin.y}%`, transform: 'translate(-50%, -50%)' }}
            tabIndex={visible ? 0 : -1}
            aria-label={`${pin.categoryNumber} ${pin.label}`}
          >
            {/* Gold dot */}
            <span className="block w-2.5 h-2.5 rounded-full bg-[var(--color-gold-500)] shadow-[0_0_6px_rgba(191,155,48,0.6)] ring-2 ring-[var(--color-ivory)]/60" />
            {/* Label chip */}
            <span className="absolute left-4 top-1/2 -translate-y-1/2 whitespace-nowrap flex items-center gap-1.5 px-2 py-1 rounded-full bg-[var(--color-ivory)]/92 backdrop-blur-[3px] border border-[var(--color-gold-500)]/40 shadow-sm text-[11px] font-semibold tracking-wide">
              <span className="text-[var(--color-gold-500)] text-[10px]">{pin.categoryNumber}</span>
              <span className="text-[var(--color-walnut-700)]">{pin.label}</span>
            </span>
            {debug && (
              <span className="absolute -top-5 left-0 text-[9px] bg-black text-white px-1 rounded">
                {pin.x.toFixed(1)},{pin.y.toFixed(1)}
              </span>
            )}
          </Link>
        ))}
      </div>

      {/* Mobile: list pins that fell outside the crop */}
      {isMobile && hiddenMobilePins.length > 0 && visible && (
        <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1.5 justify-center pointer-events-auto">
          {hiddenMobilePins.map((pin, i) => (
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

export function HeroPinDebugOverlay({ onCapture }: { onCapture: (x: number, y: number) => void }) {
  return (
    <div
      className="absolute inset-0 cursor-crosshair z-50"
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        onCapture(x, y);
        try {
          navigator.clipboard.writeText(`x: ${x.toFixed(1)}, y: ${y.toFixed(1)}`);
        } catch {}
      }}
    />
  );
}
