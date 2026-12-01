import React from 'react';
import { motion } from 'framer-motion';
import LogoIcon from './LogoIcon';

const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Page switch: on leaving a page a panel rises over it from the bottom; the
 * new page mounts underneath and its panel slides away upward. The navbar
 * (z-50) stays on top the whole time. Under reduced motion the transform is
 * skipped, so the switch is instant.
 */
const PageCurtain: React.FC = () => (
  <motion.div
    aria-hidden="true"
    className="fixed inset-0 z-40 pointer-events-none bg-brand-bg will-change-transform"
    initial={{ y: '0%' }}
    animate={{ y: '-100%', transition: { duration: 0.5, ease: EASE, delay: 0.03 } }}
    exit={{ y: ['100%', '0%'], transition: { duration: 0.36, ease: EASE } }}
  >
    <div className="absolute inset-x-0 top-0 h-px bg-brand-primary/80" />
    <div className="absolute inset-x-0 bottom-0 h-px bg-brand-primary/80" />
    <div className="absolute inset-0 flex items-center justify-center">
      <LogoIcon className="w-10 h-10" />
    </div>
  </motion.div>
);

export default PageCurtain;
