import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ArrowRight, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { services } from '../components/services';
import ServiceSwipe from '../components/ServiceSwipe';
import AssistantDemo from '../components/AssistantDemo';
import StepRail from '../components/StepRail';
import { faqs } from '../components/faqs';

const EASE = [0.16, 1, 0.3, 1] as const;

const processSteps = [
  {
    title: 'Discover',
    desc: 'We learn how your business works, who your customers are and what the project has to achieve.',
  },
  {
    title: 'Design',
    desc: 'We design the pages and the system behind them, and share them with you for review.',
  },
  {
    title: 'Build',
    desc: 'We build it with modern tools, keep it fast and clean, and launch it.',
  },
  {
    title: 'Scale',
    desc: 'After launch we keep improving it and add what your business needs as it grows.',
  },
];

const duveServices = ['Website development', 'Social media management', 'AI video creation'];

const Home: React.FC = () => {
  const reduce = useReducedMotion();
  // Preview switch while the client compares layouts: /?services=swipe
  const variant = new URLSearchParams(useLocation().search).get('services');
  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: EASE },
        };

  return (
    <>
      {/* Hero: the particle scene (OrbitField, mounted by App) sits behind it.
          Left: what we do. Right: a demo of the kind of AI assistant we build. */}
      <section className="relative min-h-[min(calc(100svh-4.5rem),54rem)] flex flex-col justify-center">
        <div className="max-w-7xl w-full mx-auto px-6 lg:px-10 pt-12 pb-16 md:pb-20 grid lg:grid-cols-12 gap-x-10 gap-y-14 items-center">
          <div className="lg:col-span-7 scrim">
            <motion.h1 className="t-display t-display--hero text-brand-text max-w-[20ch]" {...rise(0)}>
              Websites, AI assistants and marketing for growing businesses.
            </motion.h1>

            <motion.p className="mt-8 t-lede max-w-[46ch]" {...rise(0.2)}>
              Orbytrixx is a digital studio in Greater Noida, India. We build your website, set up AI assistants that
              answer your customers, and run the ads that bring them in.
            </motion.p>

            <motion.div className="mt-9 flex flex-wrap items-center gap-3" {...rise(0.3)}>
              <Link to="/contact" target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Start a project
                <ArrowUpRight className="arrow-out w-4 h-4" aria-hidden="true" />
              </Link>
              <Link to="/services" className="btn btn-secondary">
                See our services
              </Link>
            </motion.div>
            <motion.p className="mt-5 text-sm text-brand-secondary" {...rise(0.35)}>
              Prefer to talk? Call{' '}
              <a href="tel:+917488932243" className="text-brand-text underline underline-offset-4 decoration-brand-secondary/40 hover:decoration-brand-text tabular-nums">
                +91 74889 32243
              </a>
            </motion.p>
          </div>

          <motion.div className="lg:col-span-5 flex lg:justify-end" {...rise(0.45)}>
            <AssistantDemo />
          </motion.div>
        </div>
      </section>

      {/* Services */}
      {variant === 'swipe' ? (
        <ServiceSwipe />
      ) : (
      <section className="border-t border-brand-line" aria-labelledby="services-heading">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-20 md:pt-24 pb-24 md:pb-32 grid md:grid-cols-12 gap-x-10 gap-y-12">
          <div className="md:col-span-4">
            <div className="md:sticky md:top-28 scrim">
              <h2 id="services-heading" className="t-h2 text-brand-text">Services</h2>
              <p className="mt-5 text-brand-secondary max-w-[34ch]">
                Pick one, or let us handle the whole digital side of your business so the pieces work together.
              </p>
              <Link to="/services" className="link inline-block mt-6">
                Compare all services
              </Link>
            </div>
          </div>

          <ul className="md:col-span-8 scrim">
            {services.map((s) => (
              <li key={s.slug} className="border-b border-brand-line first:border-t last:border-b-0">
                <Link
                  to={`/services#${s.slug}`}
                  className="group grid grid-cols-[1fr_auto] sm:grid-cols-[13rem_1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 -mx-3 px-3 rounded-md hover:bg-white/[0.025] transition-colors"
                >
                  <span className="t-h3 text-brand-text">{s.title}</span>
                  <span className="col-span-2 sm:col-span-1 row-start-2 sm:row-start-auto text-brand-secondary">{s.summary}</span>
                  <ArrowRight
                    className="col-start-2 row-start-1 sm:col-start-auto sm:row-start-auto w-4 h-4 text-brand-muted group-hover:text-brand-text group-hover:translate-x-1 transition-[color,transform]"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      )}

      {/* Client work */}
      <section className="border-t border-brand-line" aria-labelledby="work-heading">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-24 md:py-32">
          <h2 id="work-heading" className="t-h2 text-brand-text">Client work</h2>

          <div className="mt-12 grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-5 panel aspect-[4/3] flex items-center justify-center p-10">
              <img
                src="/images/duveworld-logo.webp"
                width={640}
                height={273}
                alt="DuveWorld logo"
                loading="lazy"
                decoding="async"
                className="w-full max-w-[18rem] h-auto object-contain"
              />
            </div>

            <div className="lg:col-span-7 scrim">
              <h3 className="t-h2 text-brand-text">DuveWorld</h3>
              <p className="mt-5 text-brand-secondary text-lg max-w-[58ch]">
                One of our early partners. We delivered DuveWorld's complete digital presence: a modern website, social
                media management and AI-driven video, handled by one team in one workflow.
              </p>
              <ul className="mt-8 flex flex-wrap gap-2" aria-label="Services provided">
                {duveServices.map((tag) => (
                  <li key={tag} className="px-3 py-1.5 rounded-md border border-brand-line text-sm text-brand-text">
                    {tag}
                  </li>
                ))}
              </ul>
              <a
                href="https://duveworld.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="link inline-flex items-center gap-1.5 mt-8"
              >
                Visit duveworld.com
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="border-t border-brand-line" aria-labelledby="process-heading">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-24 md:py-32">
          <h2 id="process-heading" className="t-h2 text-brand-text max-w-[20ch]">How a project runs</h2>
          <div className="mt-14 scrim">
            <StepRail steps={processSteps} />
          </div>
        </div>
      </section>

      {/* Common questions: plain answers people (and search tools) can quote */}
      <section className="border-t border-brand-line" aria-labelledby="faq-heading">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-24 md:py-32 grid lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-4 scrim self-start">
            <h2 id="faq-heading" className="t-h2 text-brand-text max-w-[14ch]">Common questions</h2>
            <p className="mt-5 text-brand-secondary max-w-[36ch]">
              Another question? Email{' '}
              <a href="mailto:contact@orbytrixx.com" className="link whitespace-nowrap">contact@orbytrixx.com</a>.
            </p>
          </div>
          <div className="lg:col-span-8 scrim border-t border-brand-line">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-brand-line">
                <summary className="flex items-start justify-between gap-6 py-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary">
                  <h3 className="t-h3 text-brand-text">{f.q}</h3>
                  <Plus
                    className="mt-1 w-5 h-5 shrink-0 text-brand-muted transition-transform duration-300 group-open:rotate-45 group-hover:text-brand-text"
                    aria-hidden="true"
                  />
                </summary>
                <p className="pb-7 -mt-1 pr-10 text-brand-secondary max-w-[62ch]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Close: right half left open for the logo the particles form */}
      <section className="border-t border-brand-line" aria-labelledby="close-heading">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-32 pb-[24rem] md:py-44 grid md:grid-cols-12 gap-10">
          <div className="md:col-span-6 scrim">
            <h2 id="close-heading" className="t-h1 text-brand-text max-w-[16ch]">
              Tell us about your project.
            </h2>
            <p className="mt-6 t-lede max-w-[44ch]">
              Send a few lines about what you need. We reply by email with next steps and an estimate.
            </p>
            <Link to="/contact" target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full sm:w-auto mt-10">
              Start a project
              <ArrowUpRight className="arrow-out w-4 h-4" aria-hidden="true" />
            </Link>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a href="mailto:contact@orbytrixx.com" className="text-brand-secondary hover:text-brand-text transition-colors whitespace-nowrap">contact@orbytrixx.com</a>
              <a href="tel:+917488932243" className="text-brand-secondary hover:text-brand-text transition-colors tabular-nums whitespace-nowrap">+91 74889 32243</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
