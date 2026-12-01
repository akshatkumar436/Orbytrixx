import React from 'react';

/**
 * A real sequence shown as one: numbered points on a connecting line
 * (horizontal on wide screens, vertical on phones and tablets).
 */
const StepRail: React.FC<{ steps: { title: string; desc: string }[]; className?: string }> = ({ steps, className = '' }) => (
  <ol className={`relative grid lg:grid-cols-4 gap-x-8 gap-y-10 ${className}`}>
    {/* connecting line */}
    <span aria-hidden="true" className="hidden lg:block absolute left-4 right-8 top-4 h-px bg-gradient-to-r from-brand-primary/60 via-brand-line to-brand-line" />
    <span aria-hidden="true" className="lg:hidden absolute left-4 top-4 bottom-4 w-px bg-gradient-to-b from-brand-primary/60 via-brand-line to-brand-line" />
    {steps.map((step, i) => (
      <li key={step.title} className="relative pl-14 lg:pl-0 lg:pt-14">
        <span
          aria-hidden="true"
          className={`absolute left-0 top-0 flex items-center justify-center w-8 h-8 rounded-full border bg-brand-bg text-sm tabular-nums ${
            i === 0 ? 'border-brand-primary text-brand-link' : 'border-brand-line text-brand-secondary'
          }`}
        >
          {i + 1}
        </span>
        <h3 className="t-h3 text-brand-text">{step.title}</h3>
        <p className="mt-3 text-brand-secondary max-w-[34ch]">{step.desc}</p>
      </li>
    ))}
  </ol>
);

export default StepRail;
