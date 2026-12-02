import React, { useId } from 'react';

interface LogoIconProps {
  className?: string;
}

// Orbit colour as it appears on the dark background (#3B82F6 at 90% over #0A0F1E),
// as a solid colour so the part of the orbit drawn over the X matches the rest.
const ORBIT = '#3677E0';

const LogoIcon: React.FC<LogoIconProps> = ({ className = "w-5 h-5" }) => {
  // Unique per instance: the logo appears several times on a page
  const clipId = `logo-over-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const orbit = (
    <ellipse cx="50" cy="50" rx="46" ry="18" transform="rotate(-25 50 50)" stroke={ORBIT} strokeWidth="8" fill="none" />
  );

  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          {/* Where the orbit crosses the X's bottom-right line */}
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <circle cx="63.4" cy="63.4" r="9" />
          </clipPath>
        </defs>

        {orbit}

        <path d="M32 32L68 68M68 32L32 68" stroke="#F8FAFC" strokeWidth="10" strokeLinecap="square" />

        {/* The orbit passes over the bottom-right line of the X */}
        <g clipPath={`url(#${clipId})`}>{orbit}</g>
      </svg>
    </div>
  );
};

export default LogoIcon;
