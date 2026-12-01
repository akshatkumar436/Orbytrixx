import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import LogoIcon from './LogoIcon';

const navLinks = [
  { name: 'Services', path: '/services' },
  { name: 'About', path: '/about' },
  { name: 'Why us', path: '/why-us' },
  { name: 'Careers', path: '/careers' },
];

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Close the mobile menu whenever the route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keep the page from scrolling behind the open mobile menu
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav
      aria-label="Main"
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color] duration-300 border-b ${
        scrolled || isOpen ? 'bg-brand-bg border-brand-line' : 'bg-transparent border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-[4.5rem] flex items-center justify-between">
        <Link to="/" aria-label="Orbytrixx home" translate="no" className="flex items-center gap-3 -ml-1 p-1 rounded-md">
          <LogoIcon className="w-7 h-7" />
          <span className="text-[0.95rem] font-semibold tracking-[0.22em] text-brand-text">ORBYTRIXX</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              aria-current={isActive(link.path) ? 'page' : undefined}
              className={`relative px-3.5 py-2 rounded-md text-[0.9375rem] transition-colors ${
                isActive(link.path) ? 'text-brand-text' : 'text-brand-secondary hover:text-brand-text'
              }`}
            >
              {link.name}
              {isActive(link.path) && (
                <motion.span
                  layoutId="nav-current"
                  className="absolute left-3.5 right-3.5 -bottom-px h-px bg-brand-text"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
            </Link>
          ))}
          <Link to="/contact" target="_blank" rel="noopener noreferrer" className="btn btn-primary h-10 px-4 ml-4">
            Start a project
            <ArrowUpRight className="arrow-out w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          className="md:hidden -mr-2 w-11 h-11 flex items-center justify-center rounded-md text-brand-text"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden fixed inset-x-0 top-[4.5rem] bottom-0 bg-brand-bg overscroll-contain overflow-y-auto"
          >
            <div className="px-6 pt-4 pb-10 flex flex-col">
              <Link
                to="/"
                aria-current={isActive('/') ? 'page' : undefined}
                className="py-4 border-b border-brand-line text-2xl font-semibold tracking-[-0.02em] text-brand-text"
              >
                Home
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  aria-current={isActive(link.path) ? 'page' : undefined}
                  className={`py-4 border-b border-brand-line text-2xl font-semibold tracking-[-0.02em] ${
                    isActive(link.path) ? 'text-brand-text' : 'text-brand-secondary'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/contact"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="btn btn-primary w-full mt-8"
              >
                Start a project
                <ArrowUpRight className="arrow-out w-4 h-4" aria-hidden="true" />
              </Link>
              <a href="tel:+917488932243" className="btn btn-secondary w-full mt-3">
                Call +91 74889 32243
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
