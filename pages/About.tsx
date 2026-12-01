import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const timeline = [
  {
    date: 'December 2025',
    title: 'The beginning',
    desc: 'Orbytrixx was founded in India by two engineers who believe good digital systems come from discipline, not shortcuts.',
  },
  {
    date: 'Early 2026',
    title: 'Laying the foundations',
    desc: 'We spent our first months building clean, scalable systems and refining how we deliver each service.',
  },
  {
    date: 'Today',
    title: 'Delivering for clients',
    desc: 'We deliver websites, AI assistants, digital marketing and AI-driven media, with speed and long-term maintainability built into every project.',
  },
  {
    date: 'Next',
    title: 'The road ahead',
    desc: 'We aim to become a digital partner that growing businesses around the world can rely on.',
  },
];

const About: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10">
      <header className="pt-16 md:pt-24 pb-16 md:pb-24 max-w-4xl scrim">
        <h1 className="t-h1 text-brand-text">About Orbytrixx</h1>
        <p className="mt-6 t-lede max-w-[52ch]">
          A digital studio founded on 24 December 2025 in Greater Noida, India, by two engineers.
        </p>
      </header>

      <section className="py-16 md:py-24 border-t border-brand-line grid md:grid-cols-12 gap-x-10 gap-y-10" aria-label="Who we are">
        <p className="scrim md:col-span-6 text-[clamp(1.375rem,2.2vw,1.875rem)] leading-[1.35] text-brand-text max-w-[30ch]">
          We set out to build digital systems with discipline, clarity and room to grow.
        </p>
        <div className="scrim md:col-start-7 md:col-span-6 space-y-5 text-brand-secondary text-lg">
          <p>
            We started with an engineering-first mindset. From the beginning, our focus has been on
            websites and systems that are reliable, easy to maintain and built to grow with the businesses that use them.
          </p>
        </div>

        <dl className="md:col-span-5 md:row-span-2 self-start grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-x-6 gap-y-6 md:mt-4 border-t border-brand-line pt-6 md:max-w-[16rem]">
          <div>
            <dt className="t-meta">Founded</dt>
            <dd className="mt-1 text-brand-text">24 Dec 2025</dd>
          </div>
          <div>
            <dt className="t-meta">Team</dt>
            <dd className="mt-1 text-brand-text">2 engineers</dd>
          </div>
          <div>
            <dt className="t-meta">Services</dt>
            <dd className="mt-1 text-brand-text">7, one team</dd>
          </div>
        </dl>
        <div className="scrim md:col-start-7 md:col-span-6 grid sm:grid-cols-2 gap-10 pt-6">
          <div>
            <h2 className="t-h3 text-brand-text">Our role</h2>
            <p className="mt-3 text-brand-secondary">
              We work as an engineering partner. Every system we build has a clean structure, loads fast and is ready
              for what comes next.
            </p>
          </div>
          <div>
            <h2 className="t-h3 text-brand-text">Our philosophy</h2>
            <p className="mt-3 text-brand-secondary">
              Strong engineering lasts. Clear systems lead to better business decisions. Every solution should be able
              to scale from day one.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 border-t border-brand-line" aria-labelledby="story-heading">
        <h2 id="story-heading" className="t-h2 text-brand-text">Our story so far</h2>
        <ol className="mt-12 scrim">
          {timeline.map((item) => (
            <li
              key={item.title}
              className="grid sm:grid-cols-[12rem_1fr] md:grid-cols-12 gap-x-10 gap-y-2 py-8 border-t border-brand-line"
            >
              <p className="md:col-span-3 t-meta pt-1">{item.date}</p>
              <div className="md:col-span-7">
                <h3 className="t-h3 text-brand-text">{item.title}</h3>
                <p className="mt-2 text-brand-secondary max-w-[60ch]">{item.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="py-16 md:py-24 border-t border-brand-line flex flex-col md:flex-row md:items-end justify-between gap-8" aria-labelledby="work-with-us">
        <div className="scrim">
          <h2 id="work-with-us" className="t-h2 text-brand-text">Work with us</h2>
          <p className="mt-4 text-brand-secondary max-w-[44ch]">
            Hire us for a project, or join the team.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/contact" target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full sm:w-auto">
            Start a project
            <ArrowUpRight className="arrow-out w-4 h-4" aria-hidden="true" />
          </Link>
          <Link to="/careers" className="btn btn-secondary w-full sm:w-auto">See open roles</Link>
        </div>
      </section>
    </div>
  );
};

export default About;
