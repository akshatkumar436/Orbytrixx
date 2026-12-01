import React from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';

/*
 * One small animated line illustration per service, in the brand's blue
 * blueprint style. Parts draw in when the card lands (`on`), and a light loop
 * runs only on the current card (`looping`). Reduced motion: no loops.
 */

const EASE = [0.16, 1, 0.3, 1] as const;
const BLUE = '#3B82F6';
const LINK = '#6AA6FF';
const LINE = '#2A3756';
const MUTED = '#7A879E';
const TEXT = '#EEF2F8';

const draw = (delay = 0, duration = 0.9): Variants => ({
  off: { pathLength: 0, opacity: 0 },
  on: { pathLength: 1, opacity: 1, transition: { pathLength: { duration, delay, ease: EASE }, opacity: { duration: 0.2, delay } } },
});
const pop = (delay = 0): Variants => ({
  off: { opacity: 0, y: 8 },
  on: { opacity: 1, y: 0, transition: { duration: 0.55, delay, ease: EASE } },
});
const grow = (delay = 0): Variants => ({
  off: { scaleY: 0, opacity: 0 },
  on: { scaleY: 1, opacity: 1, transition: { duration: 0.7, delay, ease: EASE } },
});
const fillBox: React.CSSProperties = { transformBox: 'fill-box', transformOrigin: '50% 100%' };

type VisualProps = { looping: boolean };

const Web: React.FC<VisualProps> = ({ looping }) => (
  <>
    <motion.rect x="20" y="18" width="280" height="184" rx="10" fill="none" stroke={LINE} strokeWidth="1.5" variants={draw(0)} />
    <motion.path d="M20 42 H300" stroke={LINE} strokeWidth="1.5" variants={draw(0.1)} />
    {[34, 46, 58].map((cx, i) => (
      <motion.circle key={cx} cx={cx} cy="30" r="3.2" fill={MUTED} variants={pop(0.15 + i * 0.05)} />
    ))}
    <motion.rect x="84" y="25" width="150" height="10" rx="5" fill="none" stroke={LINE} variants={draw(0.2)} />
    <motion.path
      d="M20 42 H300"
      stroke={BLUE}
      strokeWidth="2"
      initial={{ pathLength: 0 }}
      animate={looping ? { pathLength: [0, 1, 1], opacity: [1, 1, 0] } : { pathLength: 0 }}
      transition={looping ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut', times: [0, 0.8, 1] } : { duration: 0.2 }}
    />
    <motion.rect x="36" y="56" width="248" height="56" rx="6" fill="rgba(59,130,246,0.10)" stroke={BLUE} strokeOpacity="0.6" variants={pop(0.3)} />
    <motion.path d="M52 74 H168" stroke={TEXT} strokeWidth="4" strokeLinecap="round" variants={draw(0.45, 0.6)} />
    <motion.path d="M52 87 H128" stroke={MUTED} strokeWidth="3" strokeLinecap="round" variants={draw(0.55, 0.6)} />
    <motion.rect x="52" y="96" width="42" height="9" rx="4.5" fill={BLUE} variants={pop(0.65)} />
    {[36, 122, 208].map((x, i) => (
      <motion.g key={x} variants={pop(0.75 + i * 0.1)}>
        <rect x={x} y="124" width="76" height="62" rx="6" fill="none" stroke={LINE} />
        <rect x={x + 10} y="134" width="22" height="16" rx="3" fill="rgba(106,166,255,0.18)" />
        <path d={`M${x + 10} 160 H${x + 62} M${x + 10} 170 H${x + 46}`} stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
      </motion.g>
    ))}
    <motion.g variants={pop(1.05)}>
      <g transform="translate(104 98)">
        <motion.path
          d="M0 0 L0 13 L4 9.5 L7 16 L9.5 15 L6.5 8.5 L11.5 8.5 Z"
          fill={TEXT}
          animate={looping ? { x: [0, -18, 0], y: [0, 8, 0] } : { x: 0, y: 0 }}
          transition={looping ? { duration: 3, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
        />
      </g>
    </motion.g>
  </>
);

const AI: React.FC<VisualProps> = ({ looping }) => {
  const t = { fontSize: 11, fontFamily: 'inherit' } as const;
  const avatar = (cy: number) => (
    <>
      <circle cx="30" cy={cy} r="11" fill="#0A0F1E" stroke={LINE} />
      <ellipse cx="30" cy={cy} rx="9" ry="3.6" transform={`rotate(-25 30 ${cy})`} fill="none" stroke={BLUE} strokeWidth="1.6" />
      <path d={`M27 ${cy - 3} L33 ${cy + 3} M33 ${cy - 3} L30 ${cy} M30 ${cy} L27 ${cy + 3}`} stroke={TEXT} strokeWidth="1.6" strokeLinecap="round" />
    </>
  );
  return (
    <>
      <motion.g variants={pop(0.1)}>
        <rect x="128" y="18" width="172" height="30" rx="15" fill="#2563EB" />
        <text x="142" y="37" fill="#fff" {...t}>Are you open on Sunday?</text>
      </motion.g>
      <motion.g variants={pop(0.55)}>
        {avatar(78)}
        <rect x="48" y="60" width="226" height="40" rx="14" fill="#0F1628" stroke={LINE} />
        <text x="62" y="77" fill={TEXT} {...t}>Yes, 10 am to 2 pm. Shall I book</text>
        <text x="62" y="91" fill={TEXT} {...t}>you a slot?</text>
      </motion.g>
      <motion.g variants={pop(0.95)}>
        <rect x="186" y="112" width="114" height="30" rx="15" fill="#2563EB" />
        <text x="200" y="131" fill="#fff" {...t}>Yes, 11 am</text>
      </motion.g>
      <motion.g variants={pop(1.35)}>
        {avatar(170)}
        <rect x="48" y="154" width="226" height="32" rx="14" fill="#0F1628" stroke={LINE} />
        <text x="62" y="174" fill={TEXT} {...t}>Done. See you Sunday at 11.</text>
      </motion.g>
      <motion.g variants={pop(1.6)}>
        <rect x="48" y="194" width="58" height="18" rx="9" fill="#0F1628" stroke={LINE} />
        {[64, 76, 88].map((cx, i) => (
          <motion.circle
            key={cx}
            cx={cx}
            cy="203"
            r="2.6"
            fill={LINK}
            animate={looping ? { y: [0, -3, 0], opacity: [0.5, 1, 0.5] } : { y: 0, opacity: 0.7 }}
            transition={looping ? { duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' } : undefined}
          />
        ))}
      </motion.g>
    </>
  );
};

const Marketing: React.FC<VisualProps> = ({ looping }) => {
  const bars = [44, 62, 58, 86, 104, 132];
  return (
    <>
      <motion.path d="M34 196 H292 M34 196 V24" stroke={LINE} strokeWidth="1.5" variants={draw(0)} />
      {[60, 100, 140].map((y, i) => (
        <motion.path key={y} d={`M34 ${y} H292`} stroke={LINE} strokeDasharray="3 5" variants={draw(0.1 + i * 0.05)} />
      ))}
      {bars.map((h, i) => (
        <motion.rect
          key={i}
          x={52 + i * 40}
          y={196 - h}
          width="22"
          height={h}
          rx="3"
          fill={i === bars.length - 1 ? BLUE : 'rgba(59,130,246,0.28)'}
          style={fillBox}
          variants={grow(0.2 + i * 0.08)}
        />
      ))}
      <motion.path
        d="M63 146 L103 126 L143 132 L183 100 L223 80 L263 50"
        fill="none"
        stroke={LINK}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={draw(0.7, 1.1)}
      />
      <motion.circle cx="263" cy="50" r="5" fill={LINK} variants={pop(1.5)} />
      <motion.circle
        cx="263"
        cy="50"
        r="5"
        fill="none"
        stroke={LINK}
        animate={looping ? { r: [5, 16], opacity: [0.8, 0] } : { opacity: 0 }}
        transition={looping ? { duration: 1.6, repeat: Infinity, ease: 'easeOut' } : undefined}
      />
    </>
  );
};

const Video: React.FC<VisualProps> = ({ looping }) => (
  <>
    <motion.rect x="40" y="18" width="240" height="126" rx="8" fill="rgba(15,22,40,0.9)" stroke={LINE} strokeWidth="1.5" variants={draw(0)} />
    <motion.path d="M40 112 L110 70 L160 100 L210 60 L280 104" fill="none" stroke="rgba(106,166,255,0.35)" strokeWidth="1.5" variants={draw(0.3)} />
    <motion.g variants={pop(0.45)}>
      <circle cx="160" cy="81" r="20" fill={BLUE} />
      <path d="M154 71 L170 81 L154 91 Z" fill="#fff" />
    </motion.g>
    <motion.path d="M40 166 H280" stroke={LINE} strokeWidth="6" strokeLinecap="round" variants={draw(0.5)} />
    {[
      [40, 70, BLUE],
      [114, 66, 'rgba(106,166,255,0.55)'],
      [184, 96, BLUE],
    ].map(([x, w, c], i) => (
      <motion.rect key={i} x={x as number} y="160" width={w as number} height="12" rx="3" fill={c as string} variants={pop(0.6 + i * 0.1)} />
    ))}
    {Array.from({ length: 30 }).map((_, i) => (
      <motion.rect
        key={i}
        x={42 + i * 8}
        y="184"
        width="3"
        height={6 + ((i * 7) % 13)}
        rx="1.5"
        fill={MUTED}
        style={{ transformBox: 'fill-box', transformOrigin: '50% 0%' }}
        variants={grow(0.8 + i * 0.01)}
      />
    ))}
    <motion.g variants={pop(0.9)}>
      <motion.g
        animate={looping ? { x: [0, 236] } : { x: 0 }}
        transition={looping ? { duration: 4, repeat: Infinity, ease: 'linear' } : { duration: 0.3 }}
      >
        <path d="M42 152 V204" stroke={TEXT} strokeWidth="2" />
        <circle cx="42" cy="152" r="4" fill={TEXT} />
      </motion.g>
    </motion.g>
  </>
);

const Design: React.FC<VisualProps> = ({ looping }) => (
  <>
    {[80, 160, 240].map((x, i) => (
      <motion.path key={x} d={`M${x} 14 V206`} stroke={LINE} strokeDasharray="3 5" variants={draw(i * 0.05)} />
    ))}
    {[70, 150].map((y, i) => (
      <motion.path key={y} d={`M14 ${y} H306`} stroke={LINE} strokeDasharray="3 5" variants={draw(0.1 + i * 0.05)} />
    ))}
    <motion.circle cx="110" cy="100" r="46" fill="rgba(59,130,246,0.12)" stroke={BLUE} strokeWidth="2" variants={draw(0.25)} />
    <g className={looping ? 'sv-tilt' : undefined}>
      <motion.rect x="150" y="56" width="84" height="84" rx="4" fill="none" stroke={TEXT} strokeWidth="2" variants={draw(0.4)} />
    </g>
    <motion.path d="M40 186 C 100 120, 196 232, 284 150" fill="none" stroke={LINK} strokeWidth="2.5" strokeLinecap="round" variants={draw(0.6, 1.1)} />
    <motion.g variants={pop(1.1)}>
      <path d="M100 120 L40 186 M196 232 L284 150" stroke={MUTED} strokeWidth="1" />
      {[
        [40, 186],
        [284, 150],
      ].map(([x, y]) => (
        <rect key={x} x={x - 4} y={y - 4} width="8" height="8" fill={TEXT} />
      ))}
      {[
        [100, 120],
        [196, 232],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4" fill="none" stroke={TEXT} strokeWidth="1.5" />
      ))}
    </motion.g>
  </>
);

const Data: React.FC<VisualProps> = ({ looping }) => {
  const pts = [
    [30, 170],
    [72, 150],
    [114, 158],
    [156, 116],
    [198, 124],
    [240, 82],
  ];
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  return (
    <>
      {[60, 100, 140, 180].map((y, i) => (
        <motion.path key={y} d={`M24 ${y} H250`} stroke={LINE} strokeDasharray="3 5" variants={draw(i * 0.05)} />
      ))}
      <motion.path d={`${d} L240 196 L30 196 Z`} fill="rgba(59,130,246,0.12)" variants={pop(0.6)} />
      <motion.path d={d} fill="none" stroke={LINK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" variants={draw(0.25, 1.1)} />
      {pts.map(([x, y], i) => (
        <motion.circle key={x} cx={x} cy={y} r="3.5" fill="#0A0F1E" stroke={LINK} strokeWidth="2" variants={pop(0.4 + i * 0.12)} />
      ))}
      <motion.circle
        cx="240"
        cy="82"
        r="4"
        fill="none"
        stroke={LINK}
        animate={looping ? { r: [4, 14], opacity: [0.8, 0] } : { opacity: 0 }}
        transition={looping ? { duration: 1.6, repeat: Infinity, ease: 'easeOut' } : undefined}
      />
      <motion.circle cx="282" cy="52" r="24" fill="none" stroke={LINE} strokeWidth="6" variants={draw(0.3)} />
      <motion.circle
        cx="282"
        cy="52"
        r="24"
        fill="none"
        stroke={BLUE}
        strokeWidth="6"
        strokeLinecap="round"
        transform="rotate(-90 282 52)"
        variants={{
          off: { pathLength: 0 },
          on: { pathLength: 0.68, transition: { duration: 1.2, delay: 0.5, ease: EASE } },
        }}
      />
    </>
  );
};

const Martech: React.FC<VisualProps> = ({ looping }) => {
  const c = { x: 160, y: 110 };
  const nodes = Array.from({ length: 6 }).map((_, i) => {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    return { x: c.x + Math.cos(a) * 118, y: c.y + Math.sin(a) * 78 };
  });
  return (
    <>
      {nodes.map((n, i) => (
        <motion.path key={i} d={`M${n.x} ${n.y} L${c.x} ${c.y}`} stroke={LINE} strokeWidth="1.5" variants={draw(0.2 + i * 0.06)} />
      ))}
      {nodes.map((n, i) => (
        <motion.circle
          key={`p${i}`}
          r="3"
          fill={LINK}
          initial={{ opacity: 0 }}
          animate={looping ? { cx: [n.x, c.x], cy: [n.y, c.y], opacity: [0, 1, 1, 0] } : { opacity: 0 }}
          transition={looping ? { duration: 1.8, repeat: Infinity, delay: i * 0.3, ease: 'easeIn' } : undefined}
        />
      ))}
      {nodes.map((n, i) => (
        <motion.g key={`n${i}`} variants={pop(0.5 + i * 0.07)}>
          <rect x={n.x - 16} y={n.y - 12} width="32" height="24" rx="6" fill="#0F1628" stroke={i % 2 ? LINE : BLUE} />
          <path d={`M${n.x - 7} ${n.y - 2} H${n.x + 7} M${n.x - 7} ${n.y + 4} H${n.x + 2}`} stroke={MUTED} strokeWidth="2" strokeLinecap="round" />
        </motion.g>
      ))}
      <motion.g variants={pop(0.1)}>
        <circle cx={c.x} cy={c.y} r="26" fill="rgba(59,130,246,0.15)" stroke={BLUE} strokeWidth="2" />
        <ellipse cx={c.x} cy={c.y} rx="20" ry="8" transform={`rotate(-25 ${c.x} ${c.y})`} fill="none" stroke={BLUE} strokeWidth="2" />
        <path d={`M${c.x - 7} ${c.y - 7} L${c.x + 7} ${c.y + 7} M${c.x + 7} ${c.y - 7} L${c.x - 7} ${c.y + 7}`} stroke={TEXT} strokeWidth="2.5" />
      </motion.g>
    </>
  );
};

const visuals: Record<string, React.FC<VisualProps>> = {
  'web-development': Web,
  'ai-assistants': AI,
  'digital-marketing': Marketing,
  'video-ai-ads': Video,
  'graphic-design': Design,
  'data-analysis': Data,
  'martech-solutions': Martech,
};

const ServiceVisual: React.FC<{ slug: string; shown: boolean; active: boolean }> = ({ slug, shown, active }) => {
  const reduce = useReducedMotion();
  const Visual = visuals[slug];
  if (!Visual) return null;
  return (
    <div className="relative h-full min-h-[10rem] rounded-xl border border-brand-line bg-brand-bg/70 overflow-hidden" aria-hidden="true">
      <svg viewBox="0 0 320 220" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id={`dots-${slug}`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.9" fill="#1D2740" />
          </pattern>
        </defs>
        <rect width="320" height="220" fill={`url(#dots-${slug})`} />
        <motion.g initial="off" animate={shown ? 'on' : 'off'}>
          <Visual looping={active && shown && !reduce} />
        </motion.g>
      </svg>
    </div>
  );
};

export default ServiceVisual;
