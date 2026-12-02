'use client';
import { useCallback, useEffect, useState } from 'react';

const KEY = 'atithi.quote.categories';

function readSafe(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string') : [];
  } catch { return []; }
}

function writeSafe(next: string[]) {
  if (typeof window === 'undefined') return;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
}

export function useQuoteSelection(slug?: string) {
  const [selection, setSelection] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => { setSelection(readSafe()); setReady(true); }, []);

  const has = selection.includes(slug || '');

  const add = useCallback(() => {
    setSelection(prev => {
      if (!slug || prev.includes(slug)) return prev;
      const next = [...prev, slug];
      writeSafe(next);
      return next;
    });
  }, [slug]);

  const remove = useCallback(() => {
    setSelection(prev => {
      if (!slug) return prev;
      const next = prev.filter(s => s !== slug);
      writeSafe(next);
      return next;
    });
  }, [slug]);

  const toggle = useCallback(() => { has ? remove() : add(); }, [has, add, remove]);

  return { selection, has, add, remove, toggle, ready };
}
