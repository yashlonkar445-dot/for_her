import { useCallback, useEffect, useRef, useState } from 'react';
import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from 'lz-string';
import {
  AMBIANCE_MAP,
  AmbianceId,
  BOW_PRESETS,
  BowStyleId,
  BouquetState,
  DEFAULT_BOUQUET_STATE,
  FLOWER_MAP,
  FlowerTypeId,
  GiftNote,
  StemInstance,
  WRAP_MAP,
  WrapPresetId,
} from '../data/catalog';

const MAX_HISTORY = 40;

function cloneState(s: BouquetState): BouquetState {
  return {
    v: 1,
    wrap: s.wrap,
    ribbon: { ...s.ribbon },
    ambiance: s.ambiance,
    petals: s.petals,
    note: { ...s.note },
    stems: s.stems.map((stem) => ({
      ...stem,
      pos: [...stem.pos] as [number, number, number],
      rot: [...stem.rot] as [number, number, number],
    })),
  };
}

function makeStemId(): string {
  return 's' + Math.random().toString(36).slice(2, 8);
}

/** Validates and normalizes arbitrary parsed JSON into a safe BouquetState */
export function normalizeBouquetState(raw: unknown): BouquetState | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<BouquetState>;
  if (obj.v !== 1) return null;

  const wrap: WrapPresetId =
    obj.wrap && obj.wrap in WRAP_MAP ? obj.wrap : DEFAULT_BOUQUET_STATE.wrap;
  const ambiance: AmbianceId =
    obj.ambiance && obj.ambiance in AMBIANCE_MAP
      ? obj.ambiance
      : DEFAULT_BOUQUET_STATE.ambiance;
  const bowValid = BOW_PRESETS.some((b) => b.id === obj.ribbon?.bow);
  const ribbon = {
    color:
      typeof obj.ribbon?.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(obj.ribbon.color)
        ? obj.ribbon.color
        : DEFAULT_BOUQUET_STATE.ribbon.color,
    bow: bowValid ? (obj.ribbon!.bow as BowStyleId) : DEFAULT_BOUQUET_STATE.ribbon.bow,
  };
  const petals = typeof obj.petals === 'boolean' ? obj.petals : true;
  const note: GiftNote = {
    to: typeof obj.note?.to === 'string' ? obj.note.to.slice(0, 80) : '',
    from: typeof obj.note?.from === 'string' ? obj.note.from.slice(0, 80) : '',
    message: typeof obj.note?.message === 'string' ? obj.note.message.slice(0, 420) : '',
  };

  const stems: StemInstance[] = Array.isArray(obj.stems)
    ? obj.stems
        .filter(
          (st): st is StemInstance =>
            Boolean(st) &&
            typeof st === 'object' &&
            typeof st.type === 'string' &&
            st.type in FLOWER_MAP &&
            Array.isArray(st.pos) &&
            st.pos.length === 3 &&
            Array.isArray(st.rot) &&
            st.rot.length === 3
        )
        .map((st, idx) => ({
          id: typeof st.id === 'string' && st.id ? st.id : `s${idx + 1}`,
          type: st.type,
          pos: [
            Number(st.pos[0]) || 0,
            Number(st.pos[1]) || 0.2,
            Number(st.pos[2]) || 0,
          ],
          rot: [
            Number(st.rot[0]) || 0,
            Number(st.rot[1]) || 0,
            Number(st.rot[2]) || 0,
          ],
          scale: Math.min(1.5, Math.max(0.6, Number(st.scale) || 1)),
        }))
    : cloneState(DEFAULT_BOUQUET_STATE).stems;

  return { v: 1, wrap, ribbon, ambiance, petals, note, stems };
}

export function serializeBouquetToHash(state: BouquetState, asGift = false): string {
  const json = JSON.stringify(state);
  const encoded = compressToEncodedURIComponent(json);
  return `#b=${encoded}${asGift ? '&gift=1' : ''}`;
}

export function deserializeBouquetFromHash(hash: string): {
  state: BouquetState | null;
  isGiftLink: boolean;
} {
  if (!hash || hash.length < 4) return { state: null, isGiftLink: false };
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(clean);
  const isGiftLink = params.get('gift') === '1';
  const bParam = params.get('b');

  if (bParam) {
    try {
      const json = decompressFromEncodedURIComponent(bParam);
      if (json) {
        const parsed = JSON.parse(json);
        return { state: normalizeBouquetState(parsed), isGiftLink };
      }
    } catch {
      // Fallback below
    }
  }

  // Fallback for raw JSON or base64 hash
  try {
    const rawCandidate = bParam ? decodeURIComponent(bParam) : decodeURIComponent(clean);
    if (rawCandidate.trim().startsWith('{')) {
      return { state: normalizeBouquetState(JSON.parse(rawCandidate)), isGiftLink };
    }
    const decoded = atob(rawCandidate);
    return { state: normalizeBouquetState(JSON.parse(decoded)), isGiftLink };
  } catch {
    return { state: null, isGiftLink };
  }
}

/**
 * Arranges stems into a natural layered dome using golden-angle phyllotaxis:
 * Lilies occupy the hero crown & inner dome, companions weave the mid-layer,
 * and foliage frames the outer collar cleanly above the wrapping cone.
 */
function layoutStemsInDome(stems: StemInstance[], seedOffset = 0): StemInstance[] {
  const lilies = stems.filter((s) => FLOWER_MAP[s.type].category === 'lily');
  const companions = stems.filter((s) => FLOWER_MAP[s.type].category === 'companion');
  const foliage = stems.filter((s) => FLOWER_MAP[s.type].category === 'foliage');

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const placed: StemInstance[] = [];

  const placeLayer = (
    group: StemInstance[],
    minR: number,
    maxR: number,
    minY: number,
    maxY: number,
    angleOffset: number,
    tiltScale: number
  ) => {
    const n = group.length;
    group.forEach((stem, idx) => {
      const t = n <= 1 ? 0.25 : idx / Math.max(1, n - 1);
      const radius = n === 1 && minR < 0.08 ? 0.03 : minR + (maxR - minR) * Math.sqrt(t);
      const theta = idx * goldenAngle + angleOffset + seedOffset;
      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;
      const y = maxY - (maxY - minY) * t + (Math.sin(idx * 2.1 + seedOffset) * 0.025);

      // Tilt outward along radial vector so blooms face sky-and-viewer harmoniously
      const tiltAmount = radius * tiltScale;
      const rx = Math.sin(theta) * tiltAmount * 0.9 + (z >= 0 ? 0.08 : -0.06);
      const rz = -Math.cos(theta) * tiltAmount * 0.9;
      const ry = Math.atan2(x, z) * 0.85 + (idx % 2 === 0 ? 0.2 : -0.2);

      placed.push({
        ...stem,
        pos: [
          Number(x.toFixed(3)),
          Number(y.toFixed(3)),
          Number(z.toFixed(3)),
        ],
        rot: [
          Number(rx.toFixed(3)),
          Number(ry.toFixed(3)),
          Number(rz.toFixed(3)),
        ],
      });
    });
  };

  placeLayer(lilies, 0.02, 0.30, 0.16, 0.36, 0.3, 1.15);
  placeLayer(companions, 0.18, 0.37, 0.08, 0.26, 1.4, 1.08);
  placeLayer(foliage, 0.26, 0.42, 0.04, 0.16, 2.5, 1.15);

  return placed;
}

function findNextStemPlacement(existing: StemInstance[], type: FlowerTypeId): {
  pos: [number, number, number];
  rot: [number, number, number];
} {
  const cat = FLOWER_MAP[type].category;
  const count = existing.length;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const theta = count * goldenAngle + 0.7;

  const radius =
    cat === 'lily'
      ? count === 0
        ? 0.02
        : 0.16 + ((count % 4) * 0.045)
      : cat === 'companion'
      ? 0.22 + ((count % 4) * 0.04)
      : 0.3 + ((count % 3) * 0.04);

  const y =
    cat === 'lily'
      ? 0.22 + ((count % 3) * 0.05)
      : cat === 'companion'
      ? 0.12 + ((count % 3) * 0.045)
      : 0.06 + ((count % 3) * 0.035);

  const x = Math.cos(theta) * radius;
  const z = Math.sin(theta) * radius;

  return {
    pos: [Number(x.toFixed(3)), Number(y.toFixed(3)), Number(z.toFixed(3))],
    rot: [
      Number((Math.sin(theta) * radius * 1.1).toFixed(3)),
      Number((Math.atan2(x, z) * 0.8).toFixed(3)),
      Number((-Math.cos(theta) * radius * 1.1).toFixed(3)),
    ],
  };
}

export function generateSurpriseBouquet(current: BouquetState): BouquetState {
  const lilyTypes: FlowerTypeId[] = [
    'white-oriental-lily',
    'stargazer-lily',
    'pink-asiatic-lily',
    'golden-tiger-lily',
    'calla-lily',
  ];
  const companionTypes: FlowerTypeId[] = ['blush-peony', 'lavender-freesia', 'babys-breath'];
  const foliageTypes: FlowerTypeId[] = ['eucalyptus-sprig', 'maidenhair-fern'];

  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
  const rawStems: StemInstance[] = [];

  // 5-6 lilies (guaranteed variety with 2 white/stargazer/etc. focal points)
  const lilyCount = 5 + Math.floor(Math.random() * 2);
  for (let i = 0; i < lilyCount; i++) {
    const type = i < lilyTypes.length ? lilyTypes[(i + Math.floor(Math.random() * 2)) % lilyTypes.length] : pick(lilyTypes);
    rawStems.push({
      id: makeStemId(),
      type,
      pos: [0, 0.25, 0],
      rot: [0, 0, 0],
      scale: Number((FLOWER_MAP[type].defaultScale * (0.94 + Math.random() * 0.14)).toFixed(2)),
    });
  }

  // 5-6 companions
  const compCount = 5 + Math.floor(Math.random() * 2);
  for (let i = 0; i < compCount; i++) {
    const type = companionTypes[i % companionTypes.length];
    rawStems.push({
      id: makeStemId(),
      type,
      pos: [0, 0.15, 0],
      rot: [0, 0, 0],
      scale: Number((FLOWER_MAP[type].defaultScale * (0.92 + Math.random() * 0.16)).toFixed(2)),
    });
  }

  // 4-5 foliage framing stems
  const folCount = 4 + Math.floor(Math.random() * 2);
  for (let i = 0; i < folCount; i++) {
    const type = foliageTypes[i % foliageTypes.length];
    rawStems.push({
      id: makeStemId(),
      type,
      pos: [0, 0.1, 0],
      rot: [0, 0, 0],
      scale: Number((FLOWER_MAP[type].defaultScale * (0.94 + Math.random() * 0.14)).toFixed(2)),
    });
  }

  return {
    ...current,
    stems: layoutStemsInDome(rawStems, Math.random() * Math.PI * 2),
  };
}

export function useBouquetStore() {
  const initialRef = useRef<{ state: BouquetState; isGiftLink: boolean } | null>(null);
  if (!initialRef.current) {
    const fromHash =
      typeof window !== 'undefined'
        ? deserializeBouquetFromHash(window.location.hash)
        : { state: null, isGiftLink: false };
    initialRef.current = {
      state: fromHash.state ?? cloneState(DEFAULT_BOUQUET_STATE),
      isGiftLink: fromHash.isGiftLink,
    };
  }

  const [state, setState] = useState<BouquetState>(initialRef.current.state);
  const [history, setHistory] = useState<BouquetState[]>([]);
  const [openedViaGiftLink] = useState<boolean>(initialRef.current.isGiftLink);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Keep URL hash synced smoothly
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextHash = serializeBouquetToHash(state, false);
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [state]);

  const commit = useCallback((updater: (prev: BouquetState) => BouquetState, recordHistory = true) => {
    setState((prev) => {
      const next = updater(prev);
      if (recordHistory) {
        setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), cloneState(prev)]);
      }
      return next;
    });
  }, []);

  const pushHistoryCheckpoint = useCallback(() => {
    setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), cloneState(stateRef.current)]);
  }, []);

  const undo = useCallback(() => {
    setHistory((prevHist) => {
      if (prevHist.length === 0) return prevHist;
      const previous = prevHist[prevHist.length - 1];
      setState(previous);
      return prevHist.slice(0, -1);
    });
  }, []);

  const addStem = useCallback(
    (type: FlowerTypeId): string => {
      const newId = makeStemId();
      commit((prev) => {
        const placement = findNextStemPlacement(prev.stems, type);
        const spec = FLOWER_MAP[type];
        const stem: StemInstance = {
          id: newId,
          type,
          pos: placement.pos,
          rot: placement.rot,
          scale: spec.defaultScale,
        };
        return { ...prev, stems: [...prev.stems, stem] };
      });
      return newId;
    },
    [commit]
  );

  const updateStem = useCallback(
    (id: string, patch: Partial<Omit<StemInstance, 'id'>>, recordHistory = true) => {
      commit(
        (prev) => ({
          ...prev,
          stems: prev.stems.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        }),
        recordHistory
      );
    },
    [commit]
  );

  const duplicateStem = useCallback(
    (id: string): string | null => {
      const newId = makeStemId();
      let created = false;
      commit((prev) => {
        const src = prev.stems.find((s) => s.id === id);
        if (!src) return prev;
        created = true;
        const copy: StemInstance = {
          ...src,
          id: newId,
          pos: [
            Number(Math.min(0.45, Math.max(-0.45, src.pos[0] + 0.09)).toFixed(3)),
            Number((src.pos[1] - 0.03).toFixed(3)),
            Number(Math.min(0.45, Math.max(-0.45, src.pos[2] + 0.08)).toFixed(3)),
          ],
          rot: [
            src.rot[0],
            Number((src.rot[1] + 0.35).toFixed(3)),
            src.rot[2],
          ],
        };
        return { ...prev, stems: [...prev.stems, copy] };
      });
      return created ? newId : null;
    },
    [commit]
  );

  const removeStem = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        stems: prev.stems.filter((s) => s.id !== id),
      }));
    },
    [commit]
  );

  const surpriseMe = useCallback(() => {
    commit((prev) => generateSurpriseBouquet(prev));
  }, [commit]);

  const shuffleSpacing = useCallback(() => {
    commit((prev) => ({
      ...prev,
      stems: layoutStemsInDome(prev.stems, Math.random() * Math.PI * 2),
    }));
  }, [commit]);

  const clearBouquet = useCallback(() => {
    commit((prev) => ({ ...prev, stems: [] }));
  }, [commit]);

  const setWrap = useCallback(
    (wrap: WrapPresetId) => commit((prev) => ({ ...prev, wrap })),
    [commit]
  );

  const setRibbonColor = useCallback(
    (color: string, recordHistory = true) =>
      commit((prev) => ({ ...prev, ribbon: { ...prev.ribbon, color } }), recordHistory),
    [commit]
  );

  const setBowStyle = useCallback(
    (bow: BowStyleId) =>
      commit((prev) => ({ ...prev, ribbon: { ...prev.ribbon, bow } })),
    [commit]
  );

  const setAmbiance = useCallback(
    (ambiance: AmbianceId) => commit((prev) => ({ ...prev, ambiance })),
    [commit]
  );

  const setPetals = useCallback(
    (petals: boolean) => commit((prev) => ({ ...prev, petals })),
    [commit]
  );

  const setNote = useCallback(
    (note: GiftNote) => commit((prev) => ({ ...prev, note })),
    [commit]
  );

  return {
    state,
    canUndo: history.length > 0,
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
  };
}
