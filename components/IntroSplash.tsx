
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import LogoAnimation from './LogoAnimation';

interface IntroSplashProps {
  onLaunch: () => void;
}

const IntroSplash: React.FC<IntroSplashProps> = ({ onLaunch }) => {
  useEffect(() => {
    // Short brand reveal, shown once per session (see App.tsx). Any click or key skips it.
    const timer = setTimeout(onLaunch, 3200);
    const onKey = () => onLaunch();
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [onLaunch]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-brand-bg overflow-hidden cursor-pointer"
      onClick={onLaunch}
      role="presentation"
    >
      <div className="relative flex flex-col items-center text-center px-6">
        <LogoAnimation />

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2, duration: 0.8 }}
          className="mt-4"
        >
          <p className="text-brand-secondary text-base md:text-lg">
            Designed to Build. Built to Scale.
          </p>
        </motion.div>
      </div>

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onLaunch(); }}
        className="absolute bottom-6 right-6 px-3 py-2 rounded-md text-sm text-brand-secondary hover:text-brand-text transition-colors"
      >
        Skip intro
      </button>

    </motion.div>
  );
};

export default IntroSplash;
