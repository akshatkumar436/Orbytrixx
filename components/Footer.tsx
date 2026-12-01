import React from 'react';
import { Link } from 'react-router-dom';
import LogoIcon from './LogoIcon';
import { services } from './services';

const company = [
  { name: 'Services', to: '/services' },
  { name: 'About', to: '/about' },
  { name: 'Why us', to: '/why-us' },
  { name: 'Careers', to: '/careers' },
];

const social = [
  { name: 'X (Twitter)', url: 'https://x.com/orbytrixx' },
  { name: 'Instagram', url: 'https://www.instagram.com/orbytrixx/' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/144041057/' },
  { name: 'GitHub', url: 'https://github.com/orbytrixx' },
];

const linkClass = 'text-brand-secondary hover:text-brand-text transition-colors';

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-brand-line bg-brand-bg">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-20 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-12 gap-x-8 gap-y-12">
          <div className="col-span-2 md:col-span-3 lg:col-span-4">
            <Link to="/" aria-label="Orbytrixx home" translate="no" className="inline-flex items-center gap-3 rounded-md">
              <LogoIcon className="w-7 h-7" />
              <span className="text-[0.95rem] font-semibold tracking-[0.22em] text-brand-text">ORBYTRIXX</span>
            </Link>
            <p className="mt-5 text-brand-secondary max-w-xs">A digital studio building websites, AI assistants and campaigns for growing businesses.</p>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-medium text-brand-text mb-4">Company</h2>
            <ul className="space-y-2.5 text-[0.9375rem]">
              {company.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={linkClass}>{item.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-sm font-medium text-brand-text mb-4">Services</h2>
            <ul className="space-y-2.5 text-[0.9375rem]">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link to={`/services#${s.slug}`} className={linkClass}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1 lg:col-span-3">
            <h2 className="text-sm font-medium text-brand-text mb-4">Contact</h2>
            <ul className="space-y-2.5 text-[0.9375rem]">
              <li><a href="mailto:contact@orbytrixx.com" className={linkClass}>contact@orbytrixx.com</a></li>
              <li><a href="tel:+917488932243" className={`${linkClass} tabular-nums`}>+91 74889 32243</a></li>
              <li className="text-brand-secondary">Greater Noida, India</li>
              <li className="pt-2">
                <Link to="/contact" target="_blank" rel="noopener noreferrer" className="link">Start a project</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-20 pt-6 border-t border-brand-line flex flex-col-reverse lg:flex-row gap-4 lg:items-center justify-between t-meta">
          <p>© {new Date().getFullYear()} Orbytrixx. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-2">
            {social.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name} className="hover:text-brand-text transition-colors">
                  {s.name === 'X (Twitter)' ? (
                    <>
                      <span className="sm:hidden">X</span>
                      <span className="hidden sm:inline">X (Twitter)</span>
                    </>
                  ) : (
                    s.name
                  )}
                </a>
              </li>
            ))}
            <li><Link to="/privacy" className="hover:text-brand-text transition-colors">Privacy policy</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
