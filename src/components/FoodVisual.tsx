import { useState } from 'react';
import type { FoodItem } from '../types/food';

interface FoodVisualProps {
  food: FoodItem;
  className?: string;
}

function CustomSvgFoodArt({ kind }: { kind: 'pizza' | 'churros' }) {
  if (kind === 'pizza') {
    return (
      <svg
        viewBox="0 0 320 240"
        className="w-full h-full object-cover"
        aria-hidden="true"
      >
        <rect width="320" height="240" fill="#FFE6B8" />
        <circle cx="160" cy="122" r="88" fill="#E69138" stroke="#1E1C08" strokeWidth="4" />
        <circle cx="160" cy="122" r="72" fill="#FFD15C" stroke="#1E1C08" strokeWidth="3" />
        <line x1="160" y1="50" x2="160" y2="194" stroke="#1E1C08" strokeWidth="2.5" strokeDasharray="4 4" />
        <line x1="88" y1="122" x2="232" y2="122" stroke="#1E1C08" strokeWidth="2.5" strokeDasharray="4 4" />
        <circle cx="132" cy="96" r="14" fill="#D9381E" stroke="#1E1C08" strokeWidth="2.5" />
        <circle cx="188" cy="94" r="13" fill="#D9381E" stroke="#1E1C08" strokeWidth="2.5" />
        <circle cx="130" cy="146" r="13" fill="#D9381E" stroke="#1E1C08" strokeWidth="2.5" />
        <circle cx="188" cy="148" r="14" fill="#D9381E" stroke="#1E1C08" strokeWidth="2.5" />
        <ellipse cx="160" cy="122" rx="12" ry="8" fill="#55E07E" stroke="#1E1C08" strokeWidth="2" />
        <ellipse cx="114" cy="122" rx="8" ry="6" fill="#55E07E" stroke="#1E1C08" strokeWidth="2" />
        <ellipse cx="204" cy="122" rx="8" ry="6" fill="#55E07E" stroke="#1E1C08" strokeWidth="2" />
        <circle cx="155" cy="80" r="5" fill="#FFFDF1" />
        <circle cx="176" cy="126" r="6" fill="#FFFDF1" />
        <circle cx="148" cy="162" r="5" fill="#FFFDF1" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full object-cover"
      aria-hidden="true"
    >
      <rect width="320" height="240" fill="#F7DECE" />
      <ellipse cx="160" cy="186" rx="102" ry="22" fill="#FFFFFF" stroke="#1E1C08" strokeWidth="3.5" />
      <g transform="rotate(-14 140 120)">
        <rect x="86" y="64" width="22" height="122" rx="11" fill="#E38B3C" stroke="#1E1C08" strokeWidth="3.5" />
        <line x1="97" y1="74" x2="97" y2="176" stroke="#944B00" strokeWidth="2.5" strokeDasharray="6 6" />
      </g>
      <g transform="rotate(8 164 118)">
        <rect x="148" y="48" width="22" height="132" rx="11" fill="#F29E4C" stroke="#1E1C08" strokeWidth="3.5" />
        <line x1="159" y1="58" x2="159" y2="170" stroke="#944B00" strokeWidth="2.5" strokeDasharray="6 6" />
      </g>
      <g transform="rotate(20 198 124)">
        <rect x="190" y="66" width="22" height="118" rx="11" fill="#E38B3C" stroke="#1E1C08" strokeWidth="3.5" />
        <line x1="201" y1="76" x2="201" y2="174" stroke="#944B00" strokeWidth="2.5" strokeDasharray="6 6" />
      </g>
      <path
        d="M214 150 C214 138, 260 138, 260 150 L254 178 C254 184, 220 184, 220 178 Z"
        fill="#542E1B"
        stroke="#1E1C08"
        strokeWidth="3"
      />
      <ellipse cx="237" cy="150" rx="23" ry="7" fill="#7B4429" stroke="#1E1C08" strokeWidth="2.5" />
    </svg>
  );
}

export function FoodVisual({ food, className = 'w-full h-full object-cover' }: FoodVisualProps) {
  const [failed, setFailed] = useState(false);

  if (food.svgKind && (!food.image || failed)) {
    return <CustomSvgFoodArt kind={food.svgKind} />;
  }

  if (!food.image || failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-light-surface-container-low via-light-surface-variant to-light-surface-container flex flex-col items-center justify-center gap-1 p-3 text-center">
        <span
          className="material-symbols-outlined text-3xl text-light-primary"
          aria-hidden="true"
        >
          restaurant
        </span>
        <span className="font-label text-xs text-light-on-surface-variant">
          {food.shortTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={food.image}
      alt={food.title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
