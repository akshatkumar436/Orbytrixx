import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import LiveLoadTime from '../components/LiveLoadTime';

const reasons = [
  { title: 'Fast by default', desc: 'We optimise every page for load time, so visitors are not kept waiting.' },
  { title: 'Checked before release', desc: 'Every release goes through quality and security checks before it goes live.' },
  { title: 'Built to grow', desc: 'Projects are structured to take on more users and features without a rebuild.' },
  { title: 'Clear communication', desc: 'Regular updates in plain language, focused on the business problem you hired us to solve.' },
  { title: 'Quick to launch', desc: 'We move from idea to launch quickly, so you reach your market sooner.' },
  { title: 'Made for phones first', desc: 'Every layout is designed for mobile first and checked on all common screen sizes.' },
];

const WhyOrbytrixx: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10">
      <header className="pt-16 md:pt-24 pb-16 md:pb-24 max-w-4xl scrim">
        <h1 className="t-h1 text-brand-text">Why work with Orbytrixx</h1>
        <p className="mt-6 t-lede max-w-[52ch]">
          An engineering-first studio focused on speed, quality and clear communication, from the first call to launch
          and after.
        </p>
      </header>

      <section className="border-t border-brand-line py-16 md:py-24" aria-label="What you can expect">
        <ul className="scrim">
          {reasons.map((r) => (
            <li key={r.title} className="grid md:grid-cols-12 gap-x-10 gap-y-2 py-7 border-b border-brand-line first:pt-0 last:border-b-0">
              <h2 className="md:col-span-4 t-h3 text-brand-text">{r.title}</h2>
              <div className="md:col-span-7">
                <p className="text-brand-secondary max-w-[52ch]">{r.desc}</p>
                {r.title === 'Fast by default' && <LiveLoadTime />}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-brand-line py-16 md:py-24 flex flex-col md:flex-row md:items-end justify-between gap-8" aria-labelledby="why-close">
        <div className="scrim">
          <h2 id="why-close" className="t-h2 text-brand-text">Tell us about your project.</h2>
          <p className="mt-4 text-brand-secondary max-w-[44ch]">We reply by email with next steps and an estimate.</p>
        </div>
        <Link to="/contact" target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full sm:w-auto md:self-auto">
          Start a project
          <ArrowUpRight className="arrow-out w-4 h-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
};

export default WhyOrbytrixx;
