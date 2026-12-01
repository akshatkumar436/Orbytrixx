import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { services, findServiceIndex } from '../components/services';
import ServiceVisual from '../components/ServiceVisual';

/*
 * Stacking cards (laptop/desktop): each service is a sticky card. Scrolling
 * down slides the next card up over the previous one; covered cards shrink,
 * darken and fade their body, leaving a neat deck of title strips.
 *
 * The stack is only used when every card fits on screen at its stack
 * position. Otherwise (phones, tablets, short windows) the cards are a plain
 * list, so nothing is ever cut off mid-line.
 */
const PEEK_REM = 2.75; // title strip left visible for each covered card (= header height)
const NAV_REM = 4.5; // fixed navbar height
const GAP_REM = 1; // space between navbar and the stack

const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

const ListBlock: React.FC<{ title: string; items: string[] }> = ({ title, items }) => (
  <div>
    <h3 className="text-sm font-medium text-brand-text">{title}</h3>
    <ul className="mt-2.5 space-y-1 text-brand-secondary text-[0.875rem]">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-[0.75em] h-px w-3 shrink-0 bg-brand-muted" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  </div>
);

const Services: React.FC = () => {
  const location = useLocation();
  const [active, setActive] = useState(0);
  // Highest card that is at least partly in view (its illustration starts drawing)
  const [reached, setReached] = useState(0);
  const [stack, setStack] = useState(false);
  const [tops, setTops] = useState<number[]>(() => services.map((_, i) => (NAV_REM + GAP_REM + i * PEEK_REM) * 16));
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const bodyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const anchorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const navListRef = useRef<HTMLUListElement>(null);
  const closeRef = useRef<HTMLElement>(null);
  const topsRef = useRef(tops);
  topsRef.current = tops;
  const stackRef = useRef(stack);
  stackRef.current = stack;

  // Decide stack vs list, and the sticky offset of each card
  const measure = useCallback(() => {
    const r = rem();
    const base = (NAV_REM + GAP_REM) * r;
    const next = services.map((_, i) => Math.round(base + i * PEEK_REM * r));
    const heights = cardRefs.current.map((el) => el?.offsetHeight ?? 0);
    const fits = window.innerWidth >= 1024 && heights.every((h, i) => next[i] + h + r <= window.innerHeight);
    setStack(fits);
    setTops((prev) => (prev.every((v, i) => v === next[i]) ? prev : next));
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    bodyRefs.current.forEach((el) => el && ro.observe(el));
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const cards = cardRefs.current;
      const rects = cards.map((el) => el?.getBoundingClientRect());
      const isStack = stackRef.current;
      // How far each card is covered by the one sliding over it (stack mode)
      const covered = rects.map((rect, i) => {
        const next = rects[i + 1];
        if (!isStack || !rect || !next) return 0;
        const start = topsRef.current[i] + (cards[i]?.offsetHeight ?? rect.height); // next card begins to overlap
        const end = topsRef.current[i + 1]; // next card has landed
        return Math.min(1, Math.max(0, (start - next.top) / Math.max(1, start - end)));
      });
      // The card in front: stack = the newest card that has covered a third of the one below;
      // list = the last card whose top has passed the middle of the screen
      let current = 0;
      let seen = 0;
      rects.forEach((rect, i) => {
        if (isStack ? i > 0 && covered[i - 1] > 0.33 : rect && rect.top <= vh * 0.5) current = i;
        if (rect && rect.top < vh * 0.92) seen = i;
      });
      setActive(current);
      setReached(seen);
      // When the closing section arrives, the whole deck (and the side index)
      // moves up together, so the cards leave as one block instead of being
      // pushed off one at a time.
      let shift = 0;
      const last = cards[cards.length - 1];
      if (isStack && last && closeRef.current) {
        const lastBottom = topsRef.current[cards.length - 1] + last.offsetHeight;
        const gap = 3 * rem();
        shift = Math.min(0, closeRef.current.getBoundingClientRect().top - gap - lastBottom);
      }
      if (navListRef.current) navListRef.current.style.transform = shift ? `translateY(${shift}px)` : '';
      // Depth: a covered card shrinks and darkens; its body fades only once it is
      // mostly hidden, leaving a clean title strip.
      cards.forEach((el, i) => {
        if (!el) return;
        const c = covered[i];
        const parts = [];
        if (shift) parts.push(`translateY(${shift}px)`);
        if (c) parts.push(`scale(${1 - 0.05 * c})`);
        el.style.transform = parts.join(' ');
        const shade = shadeRefs.current[i];
        if (shade) shade.style.opacity = String(0.5 * c);
        const body = bodyRefs.current[i];
        if (body) {
          body.style.opacity = String(1 - Math.min(1, Math.max(0, (c - 0.55) / 0.35)));
          // Fade the text just above the incoming card's edge, so nothing looks sliced
          const rect = rects[i];
          const next = rects[i + 1];
          let mask = '';
          if (c > 0 && rect && next) {
            const scale = 1 - 0.05 * c;
            const visible = (next.top - rect.top) / scale - (body.offsetTop || 44);
            if (visible < body.offsetHeight) {
              mask = `linear-gradient(to bottom, #000 ${Math.max(0, visible - 130)}px, transparent ${Math.max(0, visible - 28)}px)`;
            }
          }
          body.style.maskImage = mask;
          body.style.setProperty('-webkit-mask-image', mask);
        }
      });
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [stack]);

  // Scroll so that card i has just landed (stack) or sits under the navbar (list)
  const scrollToService = useCallback((i: number, smooth: boolean) => {
    const anchor = anchorRefs.current[i];
    if (!anchor) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const offset = stackRef.current ? topsRef.current[i] - 1 : (NAV_REM + GAP_REM) * rem();
    // The anchor sits directly above the card, so its bottom is the card's place in the page
    const y = anchor.getBoundingClientRect().bottom + window.scrollY - offset;
    window.scrollTo({ top: y, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  }, []);

  // Deep links: /services#ai-assistants, the older /services?service=… form, and legacy slugs
  useEffect(() => {
    const fromQuery = new URLSearchParams(location.search).get('service');
    const fromHash = location.hash.replace('#', '');
    const index = findServiceIndex(fromHash || fromQuery);
    if (index === -1) return;
    const t = window.setTimeout(() => scrollToService(index, false), 80);
    return () => window.clearTimeout(t);
  }, [location.search, location.hash, scrollToService]);

  const onIndexClick = (e: React.MouseEvent<HTMLAnchorElement>, i: number) => {
    e.preventDefault();
    window.history.replaceState(null, '', `#${services[i].slug}`);
    scrollToService(i, true);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 [overflow-y:clip]">
      <header className="pt-16 md:pt-24 pb-14 md:pb-16 max-w-4xl scrim">
        <h1 className="t-h1 text-brand-text">Services</h1>
        <p className="mt-6 t-lede max-w-[52ch]">
          Websites, AI assistants, marketing, video, design, data and martech. Hire us for one, or for the whole
          digital side of your business.
        </p>
      </header>

      <div className="grid lg:grid-cols-12 gap-x-10 pb-24 md:pb-32" style={stack ? { marginBottom: '-100vh' } : undefined}>
        <nav aria-label="Services on this page" className="lg:col-span-3 mb-10 lg:mb-0 min-w-0">
          <ul ref={navListRef} className="lg:sticky lg:top-[5.5rem] flex lg:flex-col gap-2 lg:gap-0.5 overflow-x-auto lg:overflow-visible -mx-6 px-6 lg:mx-0 lg:px-0 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,#000_80%,transparent)] lg:[mask-image:none]">
            {services.map((s, i) => (
              <li key={s.slug} className="shrink-0">
                <a
                  href={`#${s.slug}`}
                  onClick={(e) => onIndexClick(e, i)}
                  aria-current={active === i ? 'true' : undefined}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-[0.9375rem] whitespace-nowrap border lg:border-0 transition-colors ${
                    active === i
                      ? 'text-brand-text bg-white/[0.04] border-brand-line'
                      : 'text-brand-secondary hover:text-brand-text border-brand-line'
                  }`}
                >
                  <span className="hidden lg:inline t-meta w-5 tabular-nums" aria-hidden="true">{i + 1}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-9 min-w-0">
          {services.map((s, i) => (
            <React.Fragment key={s.slug}>
              {/* Flow-position marker for deep links (the card itself is sticky) */}
              <div
                id={s.slug}
                ref={(el) => {
                  anchorRefs.current[i] = el;
                }}
                style={{ scrollMarginTop: stack ? tops[i] : `${NAV_REM + GAP_REM}rem` }}
                className={i > 0 ? 'h-6' : undefined}
                aria-hidden="true"
              />
              <section
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                aria-labelledby={`${s.slug}-title`}
                style={stack ? { top: tops[i], zIndex: i + 1, transformOrigin: '50% 0%' } : undefined}
                className={`${stack ? 'sticky' : 'relative'} panel rounded-2xl overflow-hidden shadow-[0_-18px_40px_-18px_rgba(0,0,0,0.75)] transition-[border-color] duration-500 ${
                  active === i ? 'border-[#2a3a5c]' : ''
                }`}
              >
                {/* Current-card accent: a blue line sweeps across the top edge */}
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] bg-brand-primary origin-left"
                  initial={false}
                  animate={{ scaleX: active === i ? 1 : 0, opacity: active === i ? 1 : 0 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                />
                <div className="h-11 px-6 md:px-8 flex items-center justify-between border-b border-brand-line">
                  <h2 id={`${s.slug}-title`} className="text-[1.0625rem] font-semibold tracking-[-0.02em] text-brand-text">
                    {s.title}
                  </h2>
                  <span
                    className={`text-sm tabular-nums transition-colors duration-500 ${active === i ? 'text-brand-link' : 'text-brand-muted'}`}
                    aria-hidden="true"
                  >
                    {String(i + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}
                  </span>
                </div>

                <div
                  ref={(el) => {
                    bodyRefs.current[i] = el;
                  }}
                  className="px-6 md:px-8 pt-5 pb-6 grid lg:grid-cols-12 gap-x-8 gap-y-5"
                >
                  <div className="lg:col-span-8">
                    <p className="text-brand-secondary text-[0.9375rem] max-w-[62ch]">{s.desc}</p>

                    <div className="mt-5 grid sm:grid-cols-2 gap-x-8 gap-y-5">
                      <ListBlock title="What we deliver" items={s.deliver} />
                      <ListBlock title="Good fit for" items={s.idealFor} />
                    </div>


                    <Link
                      to={`/contact?service=${encodeURIComponent(s.title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Get a quote for ${s.title}`}
                      className="btn btn-primary h-11 mt-6 w-full sm:w-auto"
                    >
                      <span className="sm:hidden">Get a quote</span>
                      <span className="hidden sm:inline">Get a quote for {s.title}</span>
                      <ArrowUpRight className="arrow-out w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="lg:col-span-4 order-first lg:order-none h-40 sm:h-52 lg:h-auto lg:aspect-[16/12] lg:self-start">
                    {/* Illustrations mount only when their card is next in line, keeping the first load light */}
                    {i <= reached + 1 ? (
                      <ServiceVisual slug={s.slug} shown={i <= reached} active={active === i} />
                    ) : (
                      <div className="h-full min-h-[10rem] rounded-xl border border-brand-line bg-brand-bg/70" aria-hidden="true" />
                    )}
                  </div>
                </div>

                {/* Darkens as the next card slides over this one */}
                <div
                  ref={(el) => {
                    shadeRefs.current[i] = el;
                  }}
                  aria-hidden="true"
                  className="absolute inset-0 bg-black pointer-events-none opacity-0"
                />
              </section>
            </React.Fragment>
          ))}
          {/* Stack mode: extends the column so sticky cards are never pushed off one by one;
              the grid's negative margin cancels it, so nothing below moves. */}
          {stack && <div aria-hidden="true" className="h-screen" />}
        </div>
      </div>

      <section ref={closeRef} className="border-t border-brand-line py-20 md:py-28 flex flex-col md:flex-row md:items-end justify-between gap-8" aria-labelledby="services-close">
        <div className="scrim">
          <h2 id="services-close" className="t-h2 text-brand-text">Not sure which service you need?</h2>
          <p className="mt-4 text-brand-secondary max-w-[48ch]">
            Tell us what you want to achieve. We'll suggest the right mix and reply with next steps and an estimate.
          </p>
        </div>
        <Link to="/contact" target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full sm:w-auto md:self-auto">
          Start a project
          <ArrowUpRight className="arrow-out w-4 h-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
};

export default Services;
