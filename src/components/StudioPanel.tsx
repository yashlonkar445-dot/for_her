import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eraser,
  Flower2,
  Palette,
  Plus,
  Shuffle,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import {
  AMBIANCE_PRESETS,
  AmbianceId,
  BOW_PRESETS,
  BouquetState,
  BowStyleId,
  FLOWER_CATALOG,
  FlowerCategory,
  FlowerTypeId,
  RIBBON_PALETTE,
  WRAP_PRESETS,
  WrapPresetId,
} from '../data/catalog';

interface StudioPanelProps {
  state: BouquetState;
  isDark: boolean;
  isMuted: boolean;
  onAddStem: (type: FlowerTypeId) => void;
  onSurpriseMe: () => void;
  onShuffleSpacing: () => void;
  onClear: () => void;
  onSetWrap: (wrap: WrapPresetId) => void;
  onSetRibbonColor: (color: string, recordHistory?: boolean) => void;
  onSetBowStyle: (bow: BowStyleId) => void;
  onSetAmbiance: (ambiance: AmbianceId) => void;
  onTogglePetals: (petals: boolean) => void;
  onToggleMute: () => void;
}

type StudioTab = 'florals' | 'wrapping' | 'ambiance';

export const StudioPanel: React.FC<StudioPanelProps> = ({
  state,
  isDark,
  isMuted,
  onAddStem,
  onSurpriseMe,
  onShuffleSpacing,
  onClear,
  onSetWrap,
  onSetRibbonColor,
  onSetBowStyle,
  onSetAmbiance,
  onTogglePetals,
  onToggleMute,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('florals');
  const [categoryFilter, setCategoryFilter] = useState<'all' | FlowerCategory>('all');
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const surface = isDark
    ? 'border-white/12 bg-stone-900/74 text-stone-100 shadow-black/50'
    : 'border-stone-900/10 bg-white/78 text-stone-800 shadow-stone-900/12';

  const cardSurface = isDark
    ? 'border-white/10 bg-white/5 hover:bg-white/10'
    : 'border-stone-900/8 bg-white/70 hover:bg-white';

  const mutedText = isDark ? 'text-stone-400' : 'text-stone-500';

  const filteredFlowers =
    categoryFilter === 'all'
      ? FLOWER_CATALOG
      : FLOWER_CATALOG.filter((f) => f.category === categoryFilter);

  const renderPanelContent = () => (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Studio Section Tabs */}
      <div
        className={`grid grid-cols-3 gap-1 rounded-2xl p-1 ${
          isDark ? 'bg-white/6' : 'bg-stone-900/6'
        }`}
      >
        {(
          [
            { id: 'florals', label: 'Florals', icon: Flower2 },
            { id: 'wrapping', label: 'Wrap & Bow', icon: Palette },
            { id: 'ambiance', label: 'Ambiance', icon: Sun },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                active
                  ? isDark
                    ? 'bg-stone-800 text-white shadow-sm'
                    : 'bg-white text-stone-900 shadow-sm'
                  : `${mutedText} hover:text-current`
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Body */}
      <div className="atelier-scroll mt-3 flex-1 space-y-4 overflow-y-auto pr-1">
        {activeTab === 'florals' && (
          <>
            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={onSurpriseMe}
                className="flex items-center justify-center gap-1 rounded-xl bg-rose-500/90 px-2 py-2 text-[11px] font-semibold text-white shadow-sm transition hover:bg-rose-600"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Surprise
              </button>
              <button
                type="button"
                onClick={onShuffleSpacing}
                className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-medium transition ${cardSurface}`}
              >
                <Shuffle className="h-3.5 w-3.5" />
                Shuffle
              </button>
              <button
                type="button"
                onClick={onClear}
                className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-medium transition ${cardSurface}`}
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>

            {/* Category Chips */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Botanicals' },
                  { id: 'lily', label: 'Lilies' },
                  { id: 'companion', label: 'Companions' },
                  { id: 'foliage', label: 'Foliage' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    categoryFilter === cat.id
                      ? isDark
                        ? 'bg-rose-400/25 text-rose-200 ring-1 ring-rose-300/40'
                        : 'bg-rose-500/12 text-rose-700 ring-1 ring-rose-500/30'
                      : isDark
                      ? 'bg-white/6 text-stone-400 hover:bg-white/10'
                      : 'bg-stone-900/5 text-stone-600 hover:bg-stone-900/10'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Flower Cards */}
            <div className="grid grid-cols-1 gap-2">
              {filteredFlowers.map((flower) => {
                const count = state.stems.filter((s) => s.type === flower.id).length;
                return (
                  <button
                    key={flower.id}
                    type="button"
                    onClick={() => onAddStem(flower.id)}
                    className={`group flex items-center justify-between gap-3 rounded-2xl border p-2.5 text-left transition ${cardSurface}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-8 w-8 shrink-0 rounded-xl shadow-inner ring-1 ring-black/10"
                        style={{
                          background: `radial-gradient(circle at 30% 30%, ${flower.accentColor}, ${flower.swatchColor})`,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-semibold">
                            {flower.name}
                          </span>
                          {count > 0 && (
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                                isDark
                                  ? 'bg-white/10 text-stone-300'
                                  : 'bg-stone-900/7 text-stone-600'
                              }`}
                            >
                              {count}
                            </span>
                          )}
                        </div>
                        <p className={`truncate text-[11px] ${mutedText}`}>
                          {flower.shortMeaning}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition ${
                        isDark
                          ? 'bg-white/8 text-stone-200 group-hover:bg-rose-500 group-hover:text-white'
                          : 'bg-stone-900/6 text-stone-700 group-hover:bg-rose-500 group-hover:text-white'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'wrapping' && (
          <>
            {/* Paper Wrap Presets */}
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-widest opacity-65 mb-2">
                Wrapping Paper
              </h3>
              <div className="space-y-2">
                {WRAP_PRESETS.map((wrap) => {
                  const selected = state.wrap === wrap.id;
                  return (
                    <button
                      key={wrap.id}
                      type="button"
                      onClick={() => onSetWrap(wrap.id)}
                      className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
                        selected
                          ? 'border-rose-500/60 ring-2 ring-rose-500/20 ' + cardSurface
                          : cardSurface
                      }`}
                    >
                      <span
                        className="h-8 w-8 shrink-0 rounded-xl ring-1 ring-black/15"
                        style={{ background: wrap.swatchGradient }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold">{wrap.name}</div>
                        <div className={`truncate text-[11px] ${mutedText}`}>
                          {wrap.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bow Silhouette */}
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-widest opacity-65 mb-2">
                Bow Silhouette
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {BOW_PRESETS.map((bow) => {
                  const selected = state.ribbon.bow === bow.id;
                  return (
                    <button
                      key={bow.id}
                      type="button"
                      onClick={() => onSetBowStyle(bow.id)}
                      className={`rounded-2xl border p-2.5 text-left transition ${
                        selected
                          ? 'border-rose-500/60 ring-2 ring-rose-500/20 ' + cardSurface
                          : cardSurface
                      }`}
                    >
                      <div className="text-xs font-semibold">{bow.name}</div>
                      <div className={`mt-0.5 text-[10px] leading-snug ${mutedText}`}>
                        {bow.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Satin Ribbon Palette + Custom Picker */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-widest opacity-65">
                  Silk Ribbon Hue
                </h3>
                <span className={`text-[11px] font-mono ${mutedText}`}>
                  {state.ribbon.color}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {RIBBON_PALETTE.map((swatch) => {
                  const active =
                    state.ribbon.color.toLowerCase() === swatch.color.toLowerCase();
                  return (
                    <button
                      key={swatch.color}
                      type="button"
                      title={swatch.name}
                      onClick={() => onSetRibbonColor(swatch.color, true)}
                      className={`h-7 w-7 rounded-full transition transform hover:scale-110 ${
                        active ? 'ring-2 ring-rose-500 ring-offset-2' : 'ring-1 ring-black/15'
                      }`}
                      style={{ backgroundColor: swatch.color }}
                    />
                  );
                })}
                <label
                  title="Custom ribbon color"
                  className={`relative flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2 text-[11px] font-medium transition ${cardSurface}`}
                >
                  <input
                    type="color"
                    value={state.ribbon.color}
                    onChange={(e) => onSetRibbonColor(e.target.value, false)}
                    className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  />
                  <span>Custom</span>
                </label>
              </div>
            </div>
          </>
        )}

        {activeTab === 'ambiance' && (
          <>
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-widest opacity-65 mb-2">
                Lighting & Backdrop
              </h3>
              <div className="space-y-2">
                {AMBIANCE_PRESETS.map((amb) => {
                  const selected = state.ambiance === amb.id;
                  return (
                    <button
                      key={amb.id}
                      type="button"
                      onClick={() => onSetAmbiance(amb.id)}
                      className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
                        selected
                          ? 'border-rose-500/60 ring-2 ring-rose-500/20 ' + cardSurface
                          : cardSurface
                      }`}
                    >
                      <span
                        className="h-8 w-8 shrink-0 rounded-xl ring-1 ring-black/15"
                        style={{ background: amb.swatch }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold">{amb.name}</div>
                        <div className={`text-[11px] ${mutedText}`}>{amb.subtitle}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <h3 className="text-[11px] font-semibold uppercase tracking-widest opacity-65">
                Atmosphere
              </h3>

              <button
                type="button"
                onClick={() => onTogglePetals(!state.petals)}
                className={`flex w-full items-center justify-between rounded-2xl border p-3 transition ${cardSurface}`}
              >
                <div className="flex items-center gap-2.5">
                  <Wind className="h-4 w-4 text-rose-500" />
                  <div className="text-left">
                    <div className="text-xs font-semibold">Petal Drift</div>
                    <div className={`text-[11px] ${mutedText}`}>
                      Gentle floating 3D petals
                    </div>
                  </div>
                </div>
                <span
                  className={`h-5 w-9 rounded-full p-0.5 transition ${
                    state.petals ? 'bg-rose-500' : 'bg-stone-400/40'
                  }`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                      state.petals ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                className={`flex w-full items-center justify-between rounded-2xl border p-3 transition ${cardSurface}`}
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  <div className="text-left">
                    <div className="text-xs font-semibold">Studio Soundscape</div>
                    <div className={`text-[11px] ${mutedText}`}>
                      Chimes & paper rustle feedback
                    </div>
                  </div>
                </div>
                <span
                  className={`h-5 w-9 rounded-full p-0.5 transition ${
                    !isMuted ? 'bg-rose-500' : 'bg-stone-400/40'
                  }`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                      !isMuted ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Side Rail */}
      <div className="hidden md:block">
        {desktopCollapsed ? (
          <button
            type="button"
            onClick={() => setDesktopCollapsed(false)}
            className={`fixed left-5 top-22 z-30 flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold backdrop-blur-xl shadow-lg transition ${surface}`}
          >
            <ChevronRight className="h-4 w-4" />
            <span>Open Studio</span>
          </button>
        ) : (
          <aside
            className={`fixed left-5 top-22 bottom-5 z-30 flex w-80 flex-col rounded-3xl border p-4 backdrop-blur-2xl shadow-2xl transition-all ${surface}`}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-editorial text-xl font-semibold leading-none">
                  Bouquet Studio
                </h2>
                <p className={`mt-1 text-[11px] ${mutedText}`}>
                  Curate stems, linen & silk
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDesktopCollapsed(true)}
                title="Collapse studio panel"
                className={`rounded-xl p-1.5 transition ${
                  isDark ? 'hover:bg-white/10' : 'hover:bg-stone-900/6'
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
            {renderPanelContent()}
          </aside>
        )}
      </div>

      {/* Mobile Bottom Drawer */}
      <div className="md:hidden">
        <div
          className={`fixed inset-x-3 bottom-3 z-30 flex flex-col rounded-3xl border backdrop-blur-2xl shadow-2xl transition-all duration-300 ${surface} ${
            mobileOpen ? 'h-[62vh] p-4' : 'h-14 px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-14 shrink-0 items-center justify-between w-full"
          >
            <div className="flex items-center gap-2">
              <Flower2 className="h-4 w-4 text-rose-500" />
              <span className="font-editorial text-lg font-semibold">
                Bouquet Studio
              </span>
              <span className={`text-[11px] ${mutedText}`}>
                · {activeTab === 'florals' ? 'Add Stems' : activeTab === 'wrapping' ? 'Wrap & Bow' : 'Ambiance'}
              </span>
            </div>
            {mobileOpen ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </button>

          {mobileOpen && (
            <div className="mt-1 flex-1 overflow-hidden">{renderPanelContent()}</div>
          )}
        </div>
      </div>
    </>
  );
};
