import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import LogoIcon from './LogoIcon';

/*
 * Hero demo: a scripted conversation showing the kind of AI assistant
 * Orbytrixx builds (answers a customer and books an appointment). It is
 * labelled "Demo" and is not presented as a real client. It loops while on
 * screen, pauses when scrolled away, and shows the whole chat at once for
 * reduced-motion users.
 */

type Msg =
  | { from: 'user' | 'bot'; text: string; chips?: string[] }
  | { from: 'tool'; text: string };

const SCRIPT: Msg[] = [
  { from: 'user', text: 'Hi, can I book a check-up this Saturday?' },
  { from: 'tool', text: 'Checked the calendar: 2 free slots' },
  { from: 'bot', text: 'Yes. Saturday has two slots free. Which one suits you?', chips: ['11:00 am', '4:30 pm'] },
  { from: 'user', text: '4:30 pm, please.' },
  { from: 'tool', text: 'Booked 4:30 pm and sent a confirmation' },
  { from: 'bot', text: "You're booked for Saturday at 4:30 pm. See you then." },
];

// The first exchange is always on screen; the loop replays the rest.
const START = 3;
// [delay before the message, show the typing indicator first?]
const TIMING: Record<number, [number, boolean]> = {
  3: [1600, false],
  4: [1000, false],
  5: [1300, true],
};

const EASE = [0.16, 1, 0.3, 1] as const;

const AssistantDemo: React.FC = () => {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? SCRIPT.length : START);
  const [typing, setTyping] = useState(false);
  const [visible, setVisible] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);

  // Only animate while the demo is on screen
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || !visible) return;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    if (shown >= SCRIPT.length) {
      // hold the finished conversation, then start over
      at(4200, () => setShown(START));
    } else {
      const [delay, withTyping] = TIMING[shown];
      if (withTyping) {
        at(400, () => setTyping(true));
        at(delay, () => {
          setTyping(false);
          setShown((n) => n + 1);
        });
      } else {
        at(delay, () => setShown((n) => n + 1));
      }
    }
    return () => timers.forEach(clearTimeout);
  }, [shown, visible, reduce]);

  const messages = SCRIPT.slice(0, shown);
  const pickedTime = shown >= 4 ? '4:30 pm' : undefined;

  return (
    <figure
      ref={rootRef}
      aria-label="Demo: an AI assistant answers a customer and books an appointment"
      className="relative w-full max-w-[26rem] rounded-2xl border border-brand-line bg-brand-panel/90 backdrop-blur-md shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]"
    >
      <div aria-hidden="true">
        <div className="flex items-center gap-3 px-5 h-14 border-b border-brand-line">
          <span className="relative flex items-center justify-center w-8 h-8 rounded-full bg-brand-bg border border-brand-line">
            <LogoIcon className="w-4 h-4" />
            <span className="absolute -right-0.5 -bottom-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-brand-panel" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-brand-text">AI front-desk assistant</p>
            <p className="text-xs text-brand-muted">Replies instantly, day and night</p>
          </div>
          <span className="ml-auto px-2 py-0.5 rounded-md border border-brand-line text-[0.6875rem] text-brand-secondary">Demo</span>
        </div>

        <div className="px-4 py-5 h-[22rem] flex flex-col justify-end gap-2.5 overflow-hidden">
          <AnimatePresence initial={false} mode="popLayout">
            {messages.map((m, i) => (
              <motion.div
                key={`${i}-${m.text}`}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}
              >
                {m.from === 'tool' ? (
                  <p className="flex items-center gap-1.5 pl-1 text-xs text-brand-muted">
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    {m.text}
                  </p>
                ) : (
                <p
                  className={`max-w-[85%] px-3.5 py-2.5 text-[0.875rem] leading-snug rounded-2xl ${
                    m.from === 'user'
                      ? 'bg-brand-action text-white rounded-br-md'
                      : 'bg-brand-bg border border-brand-line text-brand-text rounded-bl-md'
                  }`}
                >
                  {m.text}
                </p>
                )}
                {'chips' in m && m.chips && (
                  <div className="mt-2 flex gap-2">
                    {m.chips.map((c) => (
                      <span
                        key={c}
                        className={`px-3 py-1 rounded-full text-xs border transition-colors duration-300 ${
                          pickedTime === c
                            ? 'bg-brand-action border-brand-action text-white'
                            : 'border-brand-line text-brand-secondary'
                        }`}
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
            {typing && (
              <motion.div
                key="typing"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="self-start flex gap-1 px-3.5 py-3 rounded-2xl rounded-bl-md bg-brand-bg border border-brand-line"
              >
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    className="w-1.5 h-1.5 rounded-full bg-brand-link"
                    animate={{ opacity: [0.35, 1, 0.35], y: [0, -2, 0] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* No fake text box: visitors would try to type in it. The demo ends in a real action instead. */}
      <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 mx-4 mb-4 pl-4 pr-2 py-2 rounded-xl border border-brand-line bg-brand-bg">
        <span className="text-[0.8125rem] sm:text-sm text-brand-secondary whitespace-nowrap">Want one like this?</span>
        <Link
          to={`/contact?service=${encodeURIComponent('AI Assistants')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary h-9 px-3 text-sm shrink-0"
        >
          Get an assistant
          <ArrowUpRight className="arrow-out w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </figcaption>
    </figure>
  );
};

export default AssistantDemo;
