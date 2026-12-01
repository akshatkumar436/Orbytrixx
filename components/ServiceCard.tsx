import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Service } from './services';

type Props = {
  service: Service;
  className?: string;
  onFocus?: React.FocusEventHandler<HTMLAnchorElement>;
};

/** Service card used by the swipe row and the scroll row on the home page. */
const ServiceCard: React.FC<Props> = ({ service: s, className = '', onFocus }) => (
  <Link
    data-card
    to={`/services#${s.slug}`}
    draggable={false}
    onFocus={onFocus}
    className={`group shrink-0 w-[82%] sm:w-[22rem] lg:w-[23.5rem] min-h-[25rem] panel p-7 flex flex-col transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#2a3756] ${className}`}
  >
    <div className="sm:min-h-[9.5rem]">
      <h3 className="text-[1.5rem] leading-[1.2] font-semibold tracking-[-0.03em] text-brand-text">{s.title}</h3>
      <p className="mt-4 text-brand-secondary">{s.summary}</p>
    </div>
    <ul className="mt-6 pt-6 space-y-2 border-t border-brand-line text-[0.9375rem] text-brand-secondary">
      {s.deliver.slice(0, 3).map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-[0.75em] h-px w-3 shrink-0 bg-brand-muted" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
    <span className="mt-auto pt-8 inline-flex items-center gap-2 text-brand-link font-medium">
      See details
      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
    </span>
  </Link>
);

export default ServiceCard;
