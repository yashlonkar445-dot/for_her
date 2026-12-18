import React, { useState } from 'react';
import { Check, Copy, Heart, Sparkles, X } from 'lucide-react';
import { GiftNote } from '../data/catalog';

interface GiftNoteModalProps {
  note: GiftNote;
  isDark: boolean;
  onChangeNote: (note: GiftNote) => void;
  onCopyGiftLink: () => void;
  onPreviewUnwrap: () => void;
  onClose: () => void;
}

export const GiftNoteModal: React.FC<GiftNoteModalProps> = ({
  note,
  isDark,
  onChangeNote,
  onCopyGiftLink,
  onPreviewUnwrap,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopyGiftLink();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
      <div
        className={`relative w-full max-w-md rounded-3xl border p-6 shadow-2xl ${
          isDark
            ? 'border-white/15 bg-stone-900 text-stone-100'
            : 'border-stone-900/10 bg-[#fbf8f3] text-stone-800'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className={`absolute right-4 top-4 rounded-full p-1.5 transition ${
            isDark ? 'hover:bg-white/10' : 'hover:bg-stone-900/6'
          }`}
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-rose-500">
          <Sparkles className="h-4 w-4" />
          <span className="text-[11px] font-semibold uppercase tracking-widest">
            Enclosure Card
          </span>
        </div>
        <h2 className="font-editorial mt-1 text-3xl font-semibold">
          Compose Gift Note
        </h2>
        <p
          className={`mt-1 text-xs ${
            isDark ? 'text-stone-400' : 'text-stone-500'
          }`}
        >
          Your message will be sealed beneath a crimson wax stamp when shared.
        </p>

        <div className="mt-5 space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider opacity-70 mb-1">
                To
              </label>
              <input
                type="text"
                maxLength={60}
                placeholder="Maya"
                value={note.to}
                onChange={(e) => onChangeNote({ ...note, to: e.target.value })}
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition focus:border-rose-400 ${
                  isDark
                    ? 'border-white/12 bg-white/6 text-white'
                    : 'border-stone-900/12 bg-white text-stone-800'
                }`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider opacity-70 mb-1">
                From
              </label>
              <input
                type="text"
                maxLength={60}
                placeholder="Alex"
                value={note.from}
                onChange={(e) => onChangeNote({ ...note, from: e.target.value })}
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none transition focus:border-rose-400 ${
                  isDark
                    ? 'border-white/12 bg-white/6 text-white'
                    : 'border-stone-900/12 bg-white text-stone-800'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider opacity-70 mb-1">
              Message
            </label>
            <textarea
              rows={4}
              maxLength={400}
              placeholder="Write something heartfelt..."
              value={note.message}
              onChange={(e) => onChangeNote({ ...note, message: e.target.value })}
              className={`w-full resize-none rounded-2xl border px-3.5 py-2.5 text-sm leading-relaxed outline-none transition focus:border-rose-400 ${
                isDark
                  ? 'border-white/12 bg-white/6 text-white'
                  : 'border-stone-900/12 bg-white text-stone-800'
              }`}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              isDark
                ? 'border-white/14 bg-white/6 hover:bg-white/12'
                : 'border-stone-900/12 bg-white hover:bg-stone-100'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                Gift Link Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Gift Link
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onPreviewUnwrap();
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-600"
          >
            <Heart className="h-3.5 w-3.5" />
            Preview Wax-Seal Reveal
          </button>
        </div>
      </div>
    </div>
  );
};
