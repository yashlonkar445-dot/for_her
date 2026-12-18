import React, { useState } from 'react';
import { GiftNote } from '../data/catalog';
import { X } from 'lucide-react';

interface WaxSealRevealModalProps {
  note: GiftNote;
  ribbonColor: string;
  onBreakSeal: () => void;
  onEnterBouquet: () => void;
  onCancel: () => void;
}

export const WaxSealRevealModal: React.FC<WaxSealRevealModalProps> = ({
  note,
  ribbonColor,
  onBreakSeal,
  onEnterBouquet,
  onCancel,
}) => {
  const [stage, setStage] = useState<'sealed' | 'cracking' | 'opened'>('sealed');

  const handleSealClick = () => {
    if (stage !== 'sealed') return;
    setStage('cracking');
    onBreakSeal();
    window.setTimeout(() => {
      setStage('opened');
    }, 520);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 p-4 backdrop-blur-md transition-opacity duration-500">
      <button
        type="button"
        onClick={onCancel}
        title="Close preview"
        className="fixed right-5 top-5 rounded-full bg-white/12 p-2 text-white/80 transition hover:bg-white/20 hover:text-white"
      >
        <X className="h-5 w-5" />
      </button>

      {stage !== 'opened' ? (
        /* Layered Tactile Envelope + Wax Stamp */
        <div className="relative w-full max-w-md">
          {/* Outer Linen Envelope Body */}
          <div className="relative overflow-hidden rounded-3xl border border-[#dfd4c1] bg-[#f7f2e7] px-8 py-12 text-stone-800 shadow-[0_28px_70px_rgba(0,0,0,0.45)]">
            {/* Subtle paper fiber grain */}
            <div
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(120,100,80,0.16) 1px, transparent 0)',
                backgroundSize: '14px 14px',
              }}
            />

            {/* Envelope diagonal flap seams */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-32 border-b border-stone-300/70 bg-gradient-to-b from-[#efe7d8] to-[#f7f2e7]"
              style={{
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              }}
            />

            {/* Decorative ribbon band across envelope */}
            <div
              className="pointer-events-none absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 opacity-85 shadow-inner"
              style={{ backgroundColor: ribbonColor }}
            />

            <div className="relative z-10 flex flex-col items-center text-center pt-10">
              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-stone-500">
                Atelier Lys · Floral Keepsake
              </span>
              <h2 className="font-editorial mt-2 text-3xl italic text-stone-800">
                For {note.to || 'You'}
              </h2>

              {/* Tactile Wax Seal Button */}
              <button
                type="button"
                onClick={handleSealClick}
                className={`group relative mt-7 flex h-24 w-24 items-center justify-center rounded-full transition-transform duration-300 hover:scale-105 focus:outline-none ${
                  stage === 'cracking' ? 'animate-wax-crack' : ''
                }`}
                aria-label="Break wax seal to reveal bouquet and note"
              >
                {/* Irregular melted wax outer rim */}
                <span className="absolute inset-0 rounded-full bg-gradient-to-br from-[#a32c3d] via-[#7c1927] to-[#4f0c16] shadow-[0_10px_22px_rgba(79,12,22,0.5),inset_0_2px_4px_rgba(255,210,210,0.35)]" />
                <span className="absolute inset-2 rounded-full border border-[#e08b96]/30 bg-gradient-to-tl from-[#8b1e2e] to-[#65111e] shadow-inner" />

                {/* Stylized Lily Crest SVG */}
                <svg
                  viewBox="0 0 48 48"
                  className="relative z-10 h-11 w-11 text-[#f3ccd1] drop-shadow"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M24 38V14" />
                  <path d="M24 22c-6-2-11-7-11-13 5 0 9 4 11 10" />
                  <path d="M24 22c6-2 11-7 11-13-5 0-9 4-11 10" />
                  <path d="M24 19c-3-6-3-11 0-15 3 4 3 9 0 15Z" />
                  <path d="M18 33c2-2 4-3 6-3s4 1 6 3" />
                </svg>
              </button>

              <p className="mt-5 text-xs font-medium tracking-wide text-stone-500">
                Click the wax seal to unwrap
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Unwrapped Keepsake Note Card */
        <div className="relative w-full max-w-md animate-[fadeIn_0.45s_ease-out] rounded-3xl border border-[#e6dccb] bg-[#fcf9f3] p-8 text-stone-800 shadow-[0_28px_70px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose-500">
              Enclosed With Your Bouquet
            </span>
            <span
              className="h-3 w-8 rounded-full"
              style={{ backgroundColor: ribbonColor }}
            />
          </div>

          <p className="font-editorial mt-5 text-2xl italic text-stone-700">
            Dearest {note.to || 'Friend'},
          </p>

          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-stone-700">
            {note.message || 'Thinking of you with every bloom.'}
          </p>

          <p className="font-editorial mt-6 text-right text-xl italic text-stone-700">
            — {note.from || 'With love'}
          </p>

          <button
            type="button"
            onClick={onEnterBouquet}
            className="mt-7 w-full rounded-2xl bg-stone-900 py-3 text-xs font-semibold uppercase tracking-widest text-white shadow-md transition hover:bg-stone-800"
          >
            Reveal 3D Bouquet
          </button>
        </div>
      )}
    </div>
  );
};
