import React from 'react';

interface OrganicDividerProps {
  fill: string;
  flip?: boolean;
  variant?: 1 | 2 | 3;
  className?: string;
}

const PATHS: Record<1 | 2 | 3, string> = {
  1: 'M0,26 C60,12 120,34 190,22 C265,9 335,30 420,20 C510,9 585,32 670,18 C755,5 840,28 930,19 C1020,10 1110,30 1200,17 C1285,5 1370,28 1440,18 L1440,56 L0,56 Z',
  2: 'M0,18 C85,36 165,10 250,26 C335,40 425,12 520,24 C615,36 700,8 795,25 C890,41 975,11 1075,23 C1175,35 1280,9 1365,24 C1405,31 1425,25 1440,22 L1440,56 L0,56 Z',
  3: 'M0,30 C95,12 185,38 290,18 C395,2 490,34 600,20 C710,6 815,35 925,16 C1035,0 1140,34 1255,19 C1330,9 1390,26 1440,16 L1440,56 L0,56 Z',
};

export const OrganicDivider: React.FC<OrganicDividerProps> = ({
  fill,
  flip = false,
  variant = 1,
  className = '',
}) => (
  <div
    className={`w-full overflow-hidden leading-none pointer-events-none select-none ${
      flip ? 'rotate-180' : ''
    } ${className}`}
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 1440 56"
      preserveAspectRatio="none"
      className="block w-full h-8 sm:h-11 md:h-14"
    >
      <path d={PATHS[variant]} fill={fill} />
    </svg>
  </div>
);
