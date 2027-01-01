'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import type { Locale } from '@/lib/catalog';
import { isNewYear, newYear } from '@/lib/seasonal';
import { drawHarbour } from './new-year-art';
import './new-year.css';

export function NewYear({ locale, count }: { locale: Locale; count: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let timer: number | undefined;
    function sync() {
      window.clearTimeout(timer);
      const now = Date.now();
      setVisible(isNewYear(now));
      if (now < newYear.end) {
        const next = now < newYear.start ? newYear.start : newYear.end;
        timer = window.setTimeout(sync, Math.min(next - now, 2_147_483_647));
      }
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return visible ? <Celebration locale={locale} count={count} /> : null;
}

function Celebration({ locale, count }: { locale: Locale; count: number }) {
  const en = locale === 'en';
  const art = useRef<HTMLCanvasElement>(null);
  const launch = useRef<() => void>(() => {});
  useEffect(() => {
    const canvas = art.current;
    if (!canvas) return;
    const harbour = drawHarbour(canvas);
    launch.current = harbour.launch;
    return harbour.dispose;
  }, []);
  return (
    <section className="new-year" aria-labelledby="new-year-heading">
      <canvas aria-hidden="true" ref={art} />
      <div className="new-year-copy">
        <h2 id="new-year-heading">
          <span>2027</span> {en ? 'Happy New Year' : '元旦快乐'}
        </h2>
        <div className="new-year-actions">
          <a href={'./' + (en ? 'en/' : '') + 'topics/' + newYear.slug + '/'}>
            {en ? count + ' projects' : '元旦特辑 · ' + count + ' 件'}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button type="button" onClick={() => launch.current()}>
            <Sparkles size={15} aria-hidden="true" />
            {en ? 'Fireworks' : '放烟花'}
          </button>
        </div>
      </div>
    </section>
  );
}
