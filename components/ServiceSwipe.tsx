import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { services } from './services';
import ServiceCard from './ServiceCard';

/**
 * Swipeable row of service cards for the home page.
 * Native horizontal scroll with snap (touch swipe, trackpad, shift+wheel,
 * arrow keys when focused), mouse drag on desktop, prev/next buttons and a
 * position bar. Each card links to that service's full section on /services.
 */
const ServiceSwipe: React.FC = () => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [bar, setBar] = useState({ left: 0, width: 30 });
  const drag = useRef({ active: false, moved: false, startX: 0, startLeft: 0 });

  const update = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < max - 4);
    const width = (el.clientWidth / el.scrollWidth) * 100;
    setBar({ width, left: max > 0 ? (el.scrollLeft / max) * (100 - width) : 0 });
  }, []);

  useEffect(() => {
    update();
    const el = rowRef.current;
    if (!el) return;
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update]);

  const step = (dir: 1 | -1) => {
    const el = rowRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-card]');
    const amount = card ? card.offsetWidth + 16 : el.clientWidth * 0.8;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * amount, behavior: reduce ? 'auto' : 'smooth' });
  };

  // Mouse drag (touch and trackpads already scroll natively)
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !rowRef.current) return;
    drag.current = { active: true, moved: false, startX: e.clientX, startLeft: rowRef.current.scrollLeft };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = rowRef.current;
    if (!drag.current.active || !el) return;
    const dx = e.clientX - drag.current.startX;
    if (!drag.current.moved && Math.abs(dx) > 5) {
      drag.current.moved = true;
      el.style.scrollSnapType = 'none';
      el.style.cursor = 'grabbing';
      el.setPointerCapture(e.pointerId);
    }
    if (drag.current.moved) el.scrollLeft = drag.current.startLeft - dx;
  };
  const endDrag = () => {
    const el = rowRef.current;
    if (!drag.current.active || !el) return;
    drag.current.active = false;
    el.style.cursor = '';
    el.style.scrollSnapType = '';
  };
  // A drag should not count as a click on the card underneath
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  const arrowClass =
    'w-11 h-11 flex items-center justify-center rounded-lg border border-brand-line text-brand-text transition-colors hover:bg-white/[0.04] hover:border-brand-secondary/50 disabled:opacity-30 disabled:pointer-events-none';

  return (
    <section className="border-t border-brand-line py-24 md:py-32" aria-labelledby="services-heading">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 id="services-heading" className="t-h2 text-brand-text">Services</h2>
          <p className="mt-4 text-brand-secondary max-w-[46ch]">
            Pick one, or let us handle the whole digital side of your business so the pieces work together.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className={arrowClass} onClick={() => step(-1)} disabled={!canPrev} aria-label="Previous services" aria-controls="service-row">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button type="button" className={arrowClass} onClick={() => step(1)} disabled={!canNext} aria-label="Next services" aria-controls="service-row">
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        id="service-row"
        ref={rowRef}
        role="region"
        aria-label="Services, scroll sideways"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        className="bleed-row mt-12 flex gap-4 overflow-x-auto snap-x snap-mandatory overscroll-x-contain cursor-grab select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-offset-[-2px]"
      >
        {services.map((s) => (
          <ServiceCard key={s.slug} service={s} className="snap-start" />
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 mt-8 flex items-center gap-6">
        <div className="relative h-px flex-1 bg-brand-line" aria-hidden="true">
          <div
            className="absolute -top-px h-[3px] rounded-full bg-brand-text transition-[left] duration-150"
            style={{ width: `${bar.width}%`, left: `${bar.left}%` }}
          />
        </div>
        <Link to="/services" className="link shrink-0">Compare all services</Link>
      </div>
    </section>
  );
};

export default ServiceSwipe;
