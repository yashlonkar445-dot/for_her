import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { AMBIANCE_MAP, FlowerTypeId } from './data/catalog';
import { serializeBouquetToHash, useBouquetStore } from './state/bouquetStore';
import { sfx } from './audio/sfx';
import { BouquetScene } from './scene/BouquetScene';
import { TopBar } from './components/TopBar';
import { StudioPanel } from './components/StudioPanel';
import { StemInspector } from './components/StemInspector';
import { FlowerTooltip } from './components/FlowerTooltip';
import { GiftNoteModal } from './components/GiftNoteModal';
import { WaxSealRevealModal } from './components/WaxSealRevealModal';

export function App() {
  const {
    state,
    canUndo,
    openedViaGiftLink,
    undo,
    pushHistoryCheckpoint,
    addStem,
    updateStem,
    duplicateStem,
    removeStem,
    surpriseMe,
    shuffleSpacing,
    clearBouquet,
    setWrap,
    setRibbonColor,
    setBowStyle,
    setAmbiance,
    setPetals,
    setNote,
  } = useBouquetStore();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredInfo, setHoveredInfo] = useState<{
    id: string;
    x: number;
    y: number;
  } | null>(null);
  const [isIsolated, setIsIsolated] = useState(false);

  const [showGiftModal, setShowGiftModal] = useState(false);
  const [showWaxReveal, setShowWaxReveal] = useState(openedViaGiftLink);
  const [isRecipientMode, setIsRecipientMode] = useState(false);
  const [showRecipientNoteCard, setShowRecipientNoteCard] = useState(true);

  const [heroSpinTrigger, setHeroSpinTrigger] = useState(0);
  const [resetCameraTrigger, setResetCameraTrigger] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  const snapshotFnRef = useRef<(() => void) | null>(null);

  const ambiance = AMBIANCE_MAP[state.ambiance];
  const selectedStem = state.stems.find((s) => s.id === selectedId) ?? null;
  const hoveredStem = hoveredInfo
    ? state.stems.find((s) => s.id === hoveredInfo.id) ?? null
    : null;

  // Clear selection if selected stem was removed or undone
  useEffect(() => {
    if (selectedId && !selectedStem) {
      setSelectedId(null);
      setIsIsolated(false);
    }
  }, [selectedId, selectedStem]);

  // Escape key returns isolated/pulled stem cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showGiftModal) setShowGiftModal(false);
        else if (isIsolated) setIsIsolated(false);
        else if (selectedId) setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGiftModal, isIsolated, selectedId]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      sfx.setMuted(next);
      return next;
    });
  }, []);

  const handleHoverStem = useCallback(
    (id: string | null, clientX?: number, clientY?: number) => {
      if (!id) {
        setHoveredInfo(null);
      } else {
        setHoveredInfo({
          id,
          x: clientX ?? 0,
          y: clientY ?? 0,
        });
      }
    },
    []
  );

  const handleSelectStem = useCallback(
    (id: string) => {
      const idx = state.stems.findIndex((s) => s.id === id);
      sfx.playChime(idx >= 0 ? idx : 0);
      setSelectedId((prev) => {
        if (prev === id && !isIsolated) {
          return prev;
        }
        return id;
      });
    },
    [state.stems, isIsolated]
  );

  const handleReturnToBouquet = useCallback(() => {
    setIsIsolated(false);
    setSelectedId(null);
    sfx.playPaperRustle();
  }, []);

  const handleAddStem = useCallback(
    (type: FlowerTypeId) => {
      const newId = addStem(type);
      sfx.playChime(state.stems.length);
      setSelectedId(newId);
      setIsIsolated(false);
    },
    [addStem, state.stems.length]
  );

  const handleCopyShareLink = useCallback(
    async (asGift = false) => {
      const hash = serializeBouquetToHash(state, asGift);
      const url = `${window.location.origin}${window.location.pathname}${hash}`;
      window.history.replaceState(null, '', serializeBouquetToHash(state, false));
      try {
        await navigator.clipboard.writeText(url);
        setCopiedToast(true);
        window.setTimeout(() => setCopiedToast(false), 2200);
      } catch {
        window.prompt('Copy your shareable bouquet URL:', url);
      }
    },
    [state]
  );

  const handleEnterRecipientBouquet = useCallback(() => {
    setShowWaxReveal(false);
    setIsRecipientMode(true);
    setShowRecipientNoteCard(true);
    setSelectedId(null);
    setIsIsolated(false);
    setHeroSpinTrigger((n) => n + 1);
    sfx.playPaperRustle();
  }, []);

  return (
    <main
      className="relative h-screen w-screen overflow-hidden transition-colors duration-700"
      style={{ background: ambiance.bgGradient }}
    >
      {/* Top Floating Atelier Controls */}
      <TopBar
        stemCount={state.stems.length}
        isDark={ambiance.isDark}
        isRecipientMode={isRecipientMode}
        canUndo={canUndo}
        isMuted={isMuted}
        copiedToast={copiedToast}
        onUndo={() => {
          undo();
          sfx.playPaperRustle();
        }}
        onResetCamera={() => {
          setIsIsolated(false);
          setResetCameraTrigger((n) => n + 1);
        }}
        onToggleMute={handleToggleMute}
        onSnapshot={() => snapshotFnRef.current?.()}
        onOpenGiftNote={() => setShowGiftModal(true)}
        onPreviewRecipient={() => setShowWaxReveal(true)}
        onExitRecipient={() => {
          setIsRecipientMode(false);
          setIsIsolated(false);
        }}
        onCopyShareLink={() => handleCopyShareLink(false)}
      />

      {/* Full-Viewport Interactive 3D Bouquet Canvas */}
      <BouquetScene
        state={state}
        selectedId={selectedId}
        hoveredId={hoveredInfo?.id ?? null}
        isIsolated={isIsolated}
        heroSpinTrigger={heroSpinTrigger}
        resetCameraTrigger={resetCameraTrigger}
        onHoverStem={handleHoverStem}
        onSelectStem={handleSelectStem}
        onClearSelection={() => {
          if (selectedId) {
            setIsIsolated(false);
            setSelectedId(null);
          }
        }}
        onRegisterSnapshot={(fn) => {
          snapshotFnRef.current = fn;
        }}
      />

      {/* Hover Tooltip */}
      {hoveredStem && hoveredInfo && hoveredStem.id !== selectedId && (
        <FlowerTooltip
          flowerType={hoveredStem.type}
          x={hoveredInfo.x}
          y={hoveredInfo.y}
          isDark={ambiance.isDark}
        />
      )}

      {/* Studio Panel (hidden in Recipient Mode) */}
      {!isRecipientMode && (
        <StudioPanel
          state={state}
          isDark={ambiance.isDark}
          isMuted={isMuted}
          onAddStem={handleAddStem}
          onSurpriseMe={() => {
            surpriseMe();
            setSelectedId(null);
            setIsIsolated(false);
            sfx.playPaperRustle();
          }}
          onShuffleSpacing={() => {
            shuffleSpacing();
            sfx.playPaperRustle();
          }}
          onClear={() => {
            clearBouquet();
            setSelectedId(null);
            setIsIsolated(false);
            sfx.playPaperRustle();
          }}
          onSetWrap={(w) => {
            setWrap(w);
            sfx.playPaperRustle();
          }}
          onSetRibbonColor={setRibbonColor}
          onSetBowStyle={(b) => {
            setBowStyle(b);
            sfx.playPaperRustle();
          }}
          onSetAmbiance={setAmbiance}
          onTogglePetals={setPetals}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Recipient Mode Floating Keepsake Note */}
      {isRecipientMode && (
        <div className="fixed left-4 bottom-4 sm:left-5 sm:bottom-5 z-30">
          {showRecipientNoteCard ? (
            <div
              className={`w-72 sm:w-80 rounded-3xl border p-4 backdrop-blur-2xl shadow-2xl ${
                ambiance.isDark
                  ? 'border-white/14 bg-stone-900/82 text-stone-100'
                  : 'border-stone-900/10 bg-white/85 text-stone-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-rose-500">
                  Gift Note
                </span>
                <button
                  type="button"
                  onClick={() => setShowRecipientNoteCard(false)}
                  className="rounded-full p-1 opacity-60 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="font-editorial mt-2 text-xl italic">
                For {state.note.to || 'You'},
              </p>
              <p className="mt-1.5 text-xs leading-relaxed opacity-85">
                {state.note.message || 'Thinking of you.'}
              </p>
              <p className="font-editorial mt-2 text-right text-base italic opacity-80">
                — {state.note.from || 'With love'}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowRecipientNoteCard(true)}
              className={`flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold backdrop-blur-xl shadow-lg ${
                ambiance.isDark
                  ? 'border-white/14 bg-stone-900/80 text-stone-100'
                  : 'border-stone-900/10 bg-white/85 text-stone-800'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 text-rose-500" />
              <span>Read Gift Note</span>
            </button>
          )}
        </div>
      )}

      {/* Individual Stem Pull-Out Inspector */}
      {selectedStem && (
        <StemInspector
          stem={selectedStem}
          isIsolated={isIsolated}
          isRecipientMode={isRecipientMode}
          isDark={ambiance.isDark}
          onToggleIsolate={() => setIsIsolated((v) => !v)}
          onReturnToBouquet={handleReturnToBouquet}
          onBeginDragHistory={pushHistoryCheckpoint}
          onUpdateStem={(patch, record = false) =>
            updateStem(selectedStem.id, patch, record)
          }
          onDuplicate={() => {
            const copyId = duplicateStem(selectedStem.id);
            if (copyId) {
              sfx.playChime(state.stems.length + 1);
              setSelectedId(copyId);
            }
          }}
          onRemove={() => {
            removeStem(selectedStem.id);
            setIsIsolated(false);
            setSelectedId(null);
            sfx.playPaperRustle();
          }}
        />
      )}

      {/* Empty State Hint */}
      {state.stems.length === 0 && !showWaxReveal && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center">
          <div
            className={`pointer-events-auto rounded-3xl border px-6 py-5 text-center backdrop-blur-xl shadow-xl ${
              ambiance.isDark
                ? 'border-white/14 bg-stone-900/75 text-stone-100'
                : 'border-stone-900/10 bg-white/80 text-stone-800'
            }`}
          >
            <p className="font-editorial text-2xl font-semibold">
              Your wrapping paper awaits
            </p>
            <p className="mt-1 text-xs opacity-75">
              Pick lilies from the studio or click Surprise Me to arrange a bouquet.
            </p>
            <button
              type="button"
              onClick={() => {
                surpriseMe();
                sfx.playPaperRustle();
              }}
              className="mt-3 rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-600"
            >
              Arrange Surprise Bouquet
            </button>
          </div>
        </div>
      )}

      {/* Gift Note Composer Modal */}
      {showGiftModal && (
        <GiftNoteModal
          note={state.note}
          isDark={ambiance.isDark}
          onChangeNote={setNote}
          onCopyGiftLink={() => handleCopyShareLink(true)}
          onPreviewUnwrap={() => setShowWaxReveal(true)}
          onClose={() => setShowGiftModal(false)}
        />
      )}

      {/* Tactile Wax-Seal Unwrap Overlay */}
      {showWaxReveal && (
        <WaxSealRevealModal
          note={state.note}
          ribbonColor={state.ribbon.color}
          onBreakSeal={() => sfx.playWaxCrack()}
          onEnterBouquet={handleEnterRecipientBouquet}
          onCancel={() => setShowWaxReveal(false)}
        />
      )}
    </main>
  );
}

export default App;
