import React from 'react';
import {
  ArrowLeft,
  Copy,
  Focus,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import { FLOWER_MAP, StemInstance } from '../data/catalog';

interface StemInspectorProps {
  stem: StemInstance;
  isIsolated: boolean;
  isRecipientMode: boolean;
  isDark: boolean;
  onToggleIsolate: () => void;
  onReturnToBouquet: () => void;
  onBeginDragHistory: () => void;
  onUpdateStem: (patch: Partial<Omit<StemInstance, 'id'>>, recordHistory?: boolean) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

export const StemInspector: React.FC<StemInspectorProps> = ({
  stem,
  isIsolated,
  isRecipientMode,
  isDark,
  onToggleIsolate,
  onReturnToBouquet,
  onBeginDragHistory,
  onUpdateStem,
  onDuplicate,
  onRemove,
}) => {
  const spec = FLOWER_MAP[stem.type];
  if (!spec) return null;

  const surface = isDark
    ? 'border-white/14 bg-stone-900/82 text-stone-100 shadow-black/50'
    : 'border-stone-900/10 bg-white/84 text-stone-800 shadow-stone-900/12';

  const mutedText = isDark ? 'text-stone-400' : 'text-stone-500';
  const subSurface = isDark ? 'bg-white/6' : 'bg-stone-900/5';

  return (
    <aside
      className={`fixed right-3 bottom-20 sm:bottom-5 sm:right-5 z-30 w-[calc(100vw-1.5rem)] max-w-xs sm:w-80 rounded-3xl border p-4 backdrop-blur-2xl shadow-2xl transition-all ${surface}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span
            className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full ring-2 ring-white/50 shadow-sm"
            style={{
              background: `radial-gradient(circle at 30% 30%, ${spec.accentColor}, ${spec.swatchColor})`,
            }}
          />
          <div>
            <span
              className={`text-[10px] font-semibold uppercase tracking-widest ${
                isDark ? 'text-rose-300' : 'text-rose-600'
              }`}
            >
              {spec.category}
            </span>
            <h2 className="font-editorial text-2xl font-semibold leading-tight">
              {spec.name}
            </h2>
            <p className={`text-[11px] italic ${mutedText}`}>{spec.latinName}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReturnToBouquet}
          title="Return stem to bouquet"
          className={`rounded-full p-1.5 transition ${
            isDark ? 'hover:bg-white/10 text-stone-400' : 'hover:bg-stone-900/8 text-stone-500'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Floriography Meaning Card */}
      <div className={`mt-3 rounded-2xl p-3 ${subSurface}`}>
        <p className="text-xs font-semibold tracking-wide text-rose-500">
          “{spec.shortMeaning}”
        </p>
        <p
          className={`mt-1.5 text-xs leading-relaxed ${
            isDark ? 'text-stone-300' : 'text-stone-600'
          }`}
        >
          {spec.meaning}
        </p>
        <p className={`mt-1.5 text-[11px] ${mutedText}`}>{spec.botanicalNote}</p>
      </div>

      {/* Isolate / Return Actions */}
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleIsolate}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
            isIsolated
              ? 'bg-rose-500 text-white shadow-sm hover:bg-rose-600'
              : isDark
              ? 'bg-white/12 text-stone-100 hover:bg-white/18'
              : 'bg-stone-900 text-white hover:bg-stone-800'
          }`}
        >
          <Focus className="h-3.5 w-3.5" />
          {isIsolated ? 'Inspecting Close-Up' : 'Isolate & Zoom'}
        </button>

        <button
          type="button"
          onClick={onReturnToBouquet}
          className={`flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-medium transition ${
            isDark
              ? 'border-white/15 hover:bg-white/10'
              : 'border-stone-900/12 hover:bg-stone-900/5'
          }`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return
        </button>
      </div>

      {/* Individual Stem Fine-Tuning (Studio Mode only) */}
      {!isRecipientMode && (
        <div className="mt-3.5 space-y-2.5 border-t border-current/10 pt-3">
          <div className="flex items-center justify-between text-[11px] font-medium">
            <span className="flex items-center gap-1">
              <RotateCw className="h-3 w-3 opacity-70" />
              Rotate
            </span>
            <span className={mutedText}>
              {Math.round((stem.rot[1] * 180) / Math.PI)}°
            </span>
          </div>
          <input
            type="range"
            min={-Math.PI}
            max={Math.PI}
            step={0.04}
            value={stem.rot[1]}
            onPointerDown={onBeginDragHistory}
            onChange={(e) =>
              onUpdateStem(
                { rot: [stem.rot[0], parseFloat(e.target.value), stem.rot[2]] },
                false
              )
            }
            className="h-1.5 w-full cursor-pointer accent-rose-500"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between text-[11px] font-medium mb-1">
                <span>Tilt</span>
                <span className={mutedText}>
                  {Math.round((stem.rot[0] * 180) / Math.PI)}°
                </span>
              </div>
              <input
                type="range"
                min={-0.75}
                max={0.75}
                step={0.02}
                value={stem.rot[0]}
                onPointerDown={onBeginDragHistory}
                onChange={(e) =>
                  onUpdateStem(
                    { rot: [parseFloat(e.target.value), stem.rot[1], stem.rot[2]] },
                    false
                  )
                }
                className="h-1.5 w-full cursor-pointer accent-rose-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] font-medium mb-1">
                <span>Scale</span>
                <span className={mutedText}>{stem.scale.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={0.68}
                max={1.4}
                step={0.02}
                value={stem.scale}
                onPointerDown={onBeginDragHistory}
                onChange={(e) =>
                  onUpdateStem({ scale: parseFloat(e.target.value) }, false)
                }
                className="h-1.5 w-full cursor-pointer accent-rose-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between text-[11px] font-medium mb-1">
                <span>Height</span>
                <span className={mutedText}>{stem.pos[1].toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-0.02}
                max={0.48}
                step={0.01}
                value={stem.pos[1]}
                onPointerDown={onBeginDragHistory}
                onChange={(e) =>
                  onUpdateStem(
                    { pos: [stem.pos[0], parseFloat(e.target.value), stem.pos[2]] },
                    false
                  )
                }
                className="h-1.5 w-full cursor-pointer accent-rose-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] font-medium mb-1">
                <span>Depth (Z)</span>
                <span className={mutedText}>{stem.pos[2].toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-0.46}
                max={0.46}
                step={0.01}
                value={stem.pos[2]}
                onPointerDown={onBeginDragHistory}
                onChange={(e) =>
                  onUpdateStem(
                    { pos: [stem.pos[0], stem.pos[1], parseFloat(e.target.value)] },
                    false
                  )
                }
                className="h-1.5 w-full cursor-pointer accent-rose-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onDuplicate}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-medium transition ${
                isDark
                  ? 'bg-white/10 hover:bg-white/16'
                  : 'bg-stone-900/6 hover:bg-stone-900/12'
              }`}
            >
              <Copy className="h-3.5 w-3.5" />
              Duplicate
            </button>
            <button
              type="button"
              onClick={onRemove}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-500/12 py-1.5 text-xs font-medium text-rose-500 transition hover:bg-rose-500/22"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
