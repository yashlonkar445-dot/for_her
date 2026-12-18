import React from 'react';
import { FLOWER_MAP, FlowerTypeId } from '../data/catalog';

interface FlowerTooltipProps {
  flowerType: FlowerTypeId;
  x: number;
  y: number;
  isDark: boolean;
}

export const FlowerTooltip: React.FC<FlowerTooltipProps> = ({
  flowerType,
  x,
  y,
  isDark,
}) => {
  const spec = FLOWER_MAP[flowerType];
  if (!spec) return null;

  const clampedX =
    typeof window !== 'undefined' ? Math.min(window.innerWidth - 250, Math.max(12, x + 16)) : x + 16;
  const clampedY =
    typeof window !== 'undefined' ? Math.min(window.innerHeight - 95, Math.max(68, y - 22)) : y - 22;

  return (
    <div
      style={{ transform: `translate3d(${clampedX}px, ${clampedY}px, 0)` }}
      className={`pointer-events-none fixed left-0 top-0 z-40 w-60 rounded-2xl border px-3.5 py-2.5 backdrop-blur-xl shadow-xl transition-opacity duration-150 ${
        isDark
          ? 'border-white/14 bg-stone-900/85 text-stone-100'
          : 'border-stone-900/10 bg-white/88 text-stone-800'
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/15"
          style={{ backgroundColor: spec.swatchColor }}
        />
        <span className="font-editorial text-base font-semibold leading-tight">
          {spec.name}
        </span>
      </div>
      <p
        className={`mt-1 text-xs leading-snug ${
          isDark ? 'text-stone-300' : 'text-stone-600'
        }`}
      >
        {spec.shortMeaning}
      </p>
      <p
        className={`mt-1 text-[10px] uppercase tracking-wider ${
          isDark ? 'text-rose-300/80' : 'text-rose-600/80'
        }`}
      >
        Click to pull & inspect
      </p>
    </div>
  );
};
