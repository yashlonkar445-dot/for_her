import React from 'react';
import {
  Camera,
  Check,
  Gift,
  Heart,
  RotateCcw,
  Share2,
  Sparkles,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface TopBarProps {
  stemCount: number;
  isDark: boolean;
  isRecipientMode: boolean;
  canUndo: boolean;
  isMuted: boolean;
  copiedToast: boolean;
  onUndo: () => void;
  onResetCamera: () => void;
  onToggleMute: () => void;
  onSnapshot: () => void;
  onOpenGiftNote: () => void;
  onPreviewRecipient: () => void;
  onExitRecipient: () => void;
  onCopyShareLink: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  stemCount,
  isDark,
  isRecipientMode,
  canUndo,
  isMuted,
  copiedToast,
  onUndo,
  onResetCamera,
  onToggleMute,
  onSnapshot,
  onOpenGiftNote,
  onPreviewRecipient,
  onExitRecipient,
  onCopyShareLink,
}) => {
  const surface = isDark
    ? 'bg-stone-900/70 border-white/12 text-stone-100 shadow-black/40'
    : 'bg-white/75 border-stone-900/10 text-stone-800 shadow-stone-900/8';

  const btnBase = isDark
    ? 'hover:bg-white/12 text-stone-200 disabled:opacity-35'
    : 'hover:bg-stone-900/6 text-stone-700 disabled:opacity-35';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 p-3 sm:px-5 sm:py-4">
      {/* Brand Pill */}
      <div
        className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-3.5 py-2 backdrop-blur-xl shadow-lg transition-colors ${surface}`}
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-editorial text-lg sm:text-xl font-semibold tracking-tight leading-none">
              Atelier Lys
            </h1>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium tracking-wide uppercase ${
                isDark
                  ? 'bg-white/10 text-stone-300'
                  : 'bg-stone-900/6 text-stone-600'
              }`}
            >
              {stemCount} {stemCount === 1 ? 'stem' : 'stems'}
            </span>
          </div>
          <p
            className={`hidden sm:block text-[11px] leading-tight mt-0.5 ${
              isDark ? 'text-stone-400' : 'text-stone-500'
            }`}
          >
            {isRecipientMode
              ? 'Recipient Keepsake · Click any bloom to read its meaning'
              : 'Drag to orbit 360° · Click any bloom to pull & inspect'}
          </p>
        </div>
      </div>

      {/* Action Controls */}
      <div
        className={`pointer-events-auto flex items-center gap-1 rounded-2xl border p-1.5 backdrop-blur-xl shadow-lg transition-colors ${surface}`}
      >
        {!isRecipientMode && (
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo last change"
            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${btnBase}`}
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Undo</span>
          </button>
        )}

        <button
          type="button"
          onClick={onResetCamera}
          title="Reset 3D camera"
          className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${btnBase}`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Reset View</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          title={isMuted ? 'Unmute atelier chimes' : 'Mute atelier chimes'}
          className={`rounded-xl p-1.5 transition ${btnBase}`}
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4 opacity-70" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onSnapshot}
          title="Save PNG snapshot"
          className={`rounded-xl p-1.5 transition ${btnBase}`}
        >
          <Camera className="h-4 w-4" />
        </button>

        {!isRecipientMode ? (
          <>
            <div
              className={`mx-1 h-5 w-px ${isDark ? 'bg-white/12' : 'bg-stone-900/10'}`}
            />
            <button
              type="button"
              onClick={onOpenGiftNote}
              title="Write gift note"
              className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${btnBase}`}
            >
              <Gift className="h-3.5 w-3.5 text-rose-500" />
              <span className="hidden sm:inline">Note</span>
            </button>

            <button
              type="button"
              onClick={onPreviewRecipient}
              className="flex items-center gap-1.5 rounded-xl bg-rose-500/90 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-rose-600"
            >
              <Heart className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Unwrap Preview</span>
              <span className="sm:hidden">Unwrap</span>
            </button>

            <button
              type="button"
              onClick={onCopyShareLink}
              title="Copy shareable bouquet URL"
              className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${btnBase}`}
            >
              {copiedToast ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="hidden sm:inline text-emerald-600 dark:text-emerald-400">
                    Copied
                  </span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>
          </>
        ) : (
          <>
            <div
              className={`mx-1 h-5 w-px ${isDark ? 'bg-white/12' : 'bg-stone-900/10'}`}
            />
            <button
              type="button"
              onClick={onExitRecipient}
              className="flex items-center gap-1.5 rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-stone-700"
            >
              <span>Customize in Studio</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
};
