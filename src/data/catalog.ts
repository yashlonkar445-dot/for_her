export type FlowerCategory = 'lily' | 'companion' | 'foliage';

export type FlowerTypeId =
  | 'white-oriental-lily'
  | 'stargazer-lily'
  | 'pink-asiatic-lily'
  | 'golden-tiger-lily'
  | 'calla-lily'
  | 'blush-peony'
  | 'lavender-freesia'
  | 'babys-breath'
  | 'eucalyptus-sprig'
  | 'maidenhair-fern';

export type WrapPresetId =
  | 'kraft'
  | 'cream-linen'
  | 'blush-tissue'
  | 'sage-vellum'
  | 'midnight-charcoal';

export type BowStyleId =
  | 'classic-bow'
  | 'double-loop'
  | 'minimal-tie'
  | 'long-streamers';

export type AmbianceId =
  | 'sunlit-atelier'
  | 'golden-hour'
  | 'soft-lavender-dusk'
  | 'candlelit-evening';

export interface FlowerSpec {
  id: FlowerTypeId;
  name: string;
  latinName: string;
  category: FlowerCategory;
  shortMeaning: string;
  meaning: string;
  botanicalNote: string;
  swatchColor: string;
  accentColor: string;
  defaultScale: number;
}

export interface WrapPreset {
  id: WrapPresetId;
  name: string;
  description: string;
  outerColor: string;
  innerColor: string;
  roughness: number;
  opacity: number;
  weaveType: 'kraft' | 'linen' | 'tissue' | 'vellum' | 'charcoal';
  swatchGradient: string;
}

export interface BowPreset {
  id: BowStyleId;
  name: string;
  description: string;
}

export interface AmbiancePreset {
  id: AmbianceId;
  name: string;
  subtitle: string;
  bgGradient: string;
  sceneBg: string;
  fogColor: string;
  keyColor: string;
  keyIntensity: number;
  keyPos: [number, number, number];
  fillColor: string;
  fillIntensity: number;
  rimColor: string;
  rimIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  groundColor: string;
  petalDriftColor: string;
  swatch: string;
  isDark: boolean;
}

export interface StemInstance {
  id: string;
  type: FlowerTypeId;
  /** Offset near bouquet crown [x, y_height_offset, z] */
  pos: [number, number, number];
  /** Euler tilt & orientation [rx, ry, rz] */
  rot: [number, number, number];
  scale: number;
}

export interface GiftNote {
  to: string;
  from: string;
  message: string;
}

export interface BouquetState {
  v: 1;
  wrap: WrapPresetId;
  ribbon: {
    color: string;
    bow: BowStyleId;
  };
  ambiance: AmbianceId;
  petals: boolean;
  note: GiftNote;
  stems: StemInstance[];
}

export const FLOWER_CATALOG: FlowerSpec[] = [
  {
    id: 'white-oriental-lily',
    name: 'White Oriental Lily',
    latinName: 'Lilium orientalis ‘Casa Blanca’',
    category: 'lily',
    shortMeaning: 'Pure devotion & timeless grace',
    meaning:
      'Known as the queen of lilies, its broad snow-white star petals symbolize heartfelt sincerity, serene beauty, and unwavering devotion.',
    botanicalNote: 'Six recurved ruffled petals with lime-tinted throats and amber-dusted anthers.',
    swatchColor: '#faf7f2',
    accentColor: '#c9d6a3',
    defaultScale: 1.04,
  },
  {
    id: 'stargazer-lily',
    name: 'Stargazer Lily',
    latinName: 'Lilium ‘Stargazer’',
    category: 'lily',
    shortMeaning: 'Boundless dreams & admiration',
    meaning:
      'Named for blooms that turn skyward, the Stargazer represents lofty aspiration, warm affection, and celebrating someone extraordinary.',
    botanicalNote: 'Crimson-magenta centers speckled with plum spots and crisp ivory margins.',
    swatchColor: '#d9487b',
    accentColor: '#fff4f7',
    defaultScale: 1.02,
  },
  {
    id: 'pink-asiatic-lily',
    name: 'Pink Asiatic Lily',
    latinName: 'Lilium asiatica',
    category: 'lily',
    shortMeaning: 'Gentle joy & blossoming warmth',
    meaning:
      'Soft rose-blush blooms herald tender encouragement, quiet optimism, and affectionate gratitude shared between close hearts.',
    botanicalNote: 'Sleek cupped tepals in warm blush-coral with delicate freckling near the heart.',
    swatchColor: '#f3a4b5',
    accentColor: '#fde5ea',
    defaultScale: 0.96,
  },
  {
    id: 'golden-tiger-lily',
    name: 'Golden Tiger Lily',
    latinName: 'Lilium lancifolium',
    category: 'lily',
    shortMeaning: 'Radiant confidence & fierce care',
    meaning:
      'Fiery amber-gold petals flecked in mahogany celebrate bold spirit, protective warmth, and joyful vitality.',
    botanicalNote: 'Dramatically reflexed tangerine petals dotted with rich espresso spots.',
    swatchColor: '#ee8a2b',
    accentColor: '#5c240c',
    defaultScale: 0.98,
  },
  {
    id: 'calla-lily',
    name: 'Calla Lily',
    latinName: 'Zantedeschia aethiopica',
    category: 'lily',
    shortMeaning: 'Sculptural elegance & renewal',
    meaning:
      'Though botanically an arum, its single sweeping ivory spathe stands for poised clarity, new chapters, and quiet refinement.',
    botanicalNote: 'Single seamless trumpet spathe cradling a golden velvety spadix.',
    swatchColor: '#f7f2e8',
    accentColor: '#e5b84b',
    defaultScale: 1.0,
  },
  {
    id: 'blush-peony',
    name: 'Blush Peony',
    latinName: 'Paeonia lactiflora',
    category: 'companion',
    shortMeaning: 'Tender romance & good fortune',
    meaning:
      'Lush, cloud-like layers of silk petals embody cherished happiness, gentle affection, and effortless grace.',
    botanicalNote: 'Multi-tiered cupped inner and outer petals transitioning from rose core to pearl.',
    swatchColor: '#f2c1cb',
    accentColor: '#df8fa1',
    defaultScale: 0.96,
  },
  {
    id: 'lavender-freesia',
    name: 'Lavender Freesia',
    latinName: 'Freesia refracta',
    category: 'companion',
    shortMeaning: 'Thoughtful trust & sweet nostalgia',
    meaning:
      'Arching spires of fragrant lilac bells express quiet confidence, enduring friendship, and treasured memories.',
    botanicalNote: 'Clustered side-facing trumpet florets rising along an arched slender stem.',
    swatchColor: '#b99be2',
    accentColor: '#ede4fa',
    defaultScale: 0.95,
  },
  {
    id: 'babys-breath',
    name: "Baby's Breath",
    latinName: 'Gypsophila paniculata',
    category: 'companion',
    shortMeaning: 'Everlasting tenderness & light',
    meaning:
      'Airy constellations of tiny blossoms weave together the focal stems as an emblem of pure, lasting care.',
    botanicalNote: 'Fine branching panicles crowned with starry clusters of ivory florets.',
    swatchColor: '#ffffff',
    accentColor: '#e7ece1',
    defaultScale: 1.0,
  },
  {
    id: 'eucalyptus-sprig',
    name: 'Eucalyptus Sprig',
    latinName: 'Eucalyptus cinerea',
    category: 'foliage',
    shortMeaning: 'Restorative calm & clarity',
    meaning:
      'Silvery sage-blue leaves frame the arrangement with soothing stillness, resilience, and fresh breath.',
    botanicalNote: 'Paired rounded silver-dollar leaves ascending a supple dusty-green stem.',
    swatchColor: '#7a9e91',
    accentColor: '#a6c2b7',
    defaultScale: 1.0,
  },
  {
    id: 'maidenhair-fern',
    name: 'Maidenhair Fern',
    latinName: 'Adiantum capillus-veneris',
    category: 'foliage',
    shortMeaning: 'Delicate poise & quiet charm',
    meaning:
      'Feather-light fan leaflets along dark wiry stems bring graceful movement and hidden strength to the bouquet.',
    botanicalNote: 'Arched ebony-tinted rachis bearing fan-shaped emerald pinnae.',
    swatchColor: '#5c8a5e',
    accentColor: '#88b387',
    defaultScale: 1.0,
  },
];

export const FLOWER_MAP: Record<FlowerTypeId, FlowerSpec> = Object.fromEntries(
  FLOWER_CATALOG.map((item) => [item.id, item])
) as Record<FlowerTypeId, FlowerSpec>;

export const WRAP_PRESETS: WrapPreset[] = [
  {
    id: 'cream-linen',
    name: 'Cream Linen',
    description: 'Woven ivory flax with warm oat undertones',
    outerColor: '#f3ede2',
    innerColor: '#e6dccb',
    roughness: 0.88,
    opacity: 1,
    weaveType: 'linen',
    swatchGradient: 'linear-gradient(135deg, #f7f2e8, #dfd4c2)',
  },
  {
    id: 'kraft',
    name: 'Atelier Kraft',
    description: 'Crisp unbleached artisan paper',
    outerColor: '#c9a882',
    innerColor: '#b8946d',
    roughness: 0.94,
    opacity: 1,
    weaveType: 'kraft',
    swatchGradient: 'linear-gradient(135deg, #d5b691, #b38c62)',
  },
  {
    id: 'blush-tissue',
    name: 'Blush Tissue',
    description: 'Soft rose-petal crêpe layering',
    outerColor: '#f5dce0',
    innerColor: '#ebd0d6',
    roughness: 0.84,
    opacity: 0.97,
    weaveType: 'tissue',
    swatchGradient: 'linear-gradient(135deg, #fbe8ec, #e8c3cc)',
  },
  {
    id: 'sage-vellum',
    name: 'Sage Vellum',
    description: 'Translucent botanical parchment',
    outerColor: '#d4dfd5',
    innerColor: '#c2d1c4',
    roughness: 0.52,
    opacity: 0.84,
    weaveType: 'vellum',
    swatchGradient: 'linear-gradient(135deg, #e2ebe3, #b9cabd)',
  },
  {
    id: 'midnight-charcoal',
    name: 'Midnight Charcoal',
    description: 'Matte obsidian gallery wrap',
    outerColor: '#29282c',
    innerColor: '#3a383f',
    roughness: 0.86,
    opacity: 1,
    weaveType: 'charcoal',
    swatchGradient: 'linear-gradient(135deg, #3c3a40, #1f1e22)',
  },
];

export const WRAP_MAP: Record<WrapPresetId, WrapPreset> = Object.fromEntries(
  WRAP_PRESETS.map((w) => [w.id, w])
) as Record<WrapPresetId, WrapPreset>;

export const BOW_PRESETS: BowPreset[] = [
  { id: 'double-loop', name: 'Double Loop', description: 'Voluminous couture silk loops' },
  { id: 'classic-bow', name: 'Classic Bow', description: 'Timeless balanced twin loops' },
  { id: 'minimal-tie', name: 'Minimal Tie', description: 'Clean editorial knot & wrap' },
  { id: 'long-streamers', name: 'Long Streamers', description: 'Flowing cascading ribbon tails' },
];

export const RIBBON_PALETTE = [
  { name: 'Dusty Rose', color: '#b76e79' },
  { name: 'Champagne Silk', color: '#d8c2a6' },
  { name: 'Sage Velvet', color: '#7d9382' },
  { name: 'Burgundy Wine', color: '#742c3c' },
  { name: 'Wisteria', color: '#9c86b8' },
  { name: 'Espresso', color: '#47362e' },
  { name: 'Obsidian', color: '#222126' },
];

export const AMBIANCE_PRESETS: AmbiancePreset[] = [
  {
    id: 'sunlit-atelier',
    name: 'Sunlit Atelier',
    subtitle: 'Crisp morning window light',
    bgGradient: 'radial-gradient(circle at 50% 35%, #fdfaf5 0%, #f1e9de 58%, #e4d8c8 100%)',
    sceneBg: '#f3ece2',
    fogColor: '#efe7dc',
    keyColor: '#fff9ef',
    keyIntensity: 2.35,
    keyPos: [3.8, 6.2, 4.4],
    fillColor: '#e4eefc',
    fillIntensity: 1.05,
    rimColor: '#ffe7d1',
    rimIntensity: 1.2,
    ambientColor: '#faf5ec',
    ambientIntensity: 0.72,
    groundColor: '#cbbba8',
    petalDriftColor: '#fff7f9',
    swatch: 'linear-gradient(135deg, #fffdf9, #e5d8c7)',
    isDark: false,
  },
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    subtitle: 'Warm honeyed late afternoon',
    bgGradient: 'radial-gradient(circle at 46% 36%, #fff3df 0%, #f3d7b6 56%, #dcae85 100%)',
    sceneBg: '#f2d9ba',
    fogColor: '#eccba7',
    keyColor: '#ffcf91',
    keyIntensity: 2.6,
    keyPos: [4.8, 4.5, 3.6],
    fillColor: '#f6d4d8',
    fillIntensity: 0.9,
    rimColor: '#ffad66',
    rimIntensity: 1.55,
    ambientColor: '#ffe8cc',
    ambientIntensity: 0.68,
    groundColor: '#b98d68',
    petalDriftColor: '#ffe9d6',
    swatch: 'linear-gradient(135deg, #ffe7c2, #d89b6c)',
    isDark: false,
  },
  {
    id: 'soft-lavender-dusk',
    name: 'Lavender Dusk',
    subtitle: 'Dreamy twilight mist',
    bgGradient: 'radial-gradient(circle at 50% 34%, #e9e2f6 0%, #cfc4e4 56%, #a99bc7 100%)',
    sceneBg: '#d0c6e5',
    fogColor: '#c3b7dc',
    keyColor: '#f7ecff',
    keyIntensity: 2.1,
    keyPos: [3.4, 5.8, 4.5],
    fillColor: '#c6d6ff',
    fillIntensity: 1.15,
    rimColor: '#f6b8e0',
    rimIntensity: 1.4,
    ambientColor: '#e0d6f4',
    ambientIntensity: 0.72,
    groundColor: '#9082ad',
    petalDriftColor: '#f4ebff',
    swatch: 'linear-gradient(135deg, #ebe3f9, #a495c4)',
    isDark: false,
  },
  {
    id: 'candlelit-evening',
    name: 'Candlelit Evening',
    subtitle: 'Intimate amber gallery glow',
    bgGradient: 'radial-gradient(circle at 50% 35%, #2f252b 0%, #1d171c 58%, #110d10 100%)',
    sceneBg: '#1c161a',
    fogColor: '#181216',
    keyColor: '#ffc987',
    keyIntensity: 2.65,
    keyPos: [3.2, 4.8, 4.0],
    fillColor: '#8d7da8',
    fillIntensity: 0.78,
    rimColor: '#ff9c6e',
    rimIntensity: 1.75,
    ambientColor: '#4c3b43',
    ambientIntensity: 0.72,
    groundColor: '#0e0a0d',
    petalDriftColor: '#ffd9c9',
    swatch: 'linear-gradient(135deg, #3c2d34, #140f13)',
    isDark: true,
  },
];

export const AMBIANCE_MAP: Record<AmbianceId, AmbiancePreset> = Object.fromEntries(
  AMBIANCE_PRESETS.map((a) => [a.id, a])
) as Record<AmbianceId, AmbiancePreset>;

export const DEFAULT_BOUQUET_STATE: BouquetState = {
  v: 1,
  wrap: 'cream-linen',
  ribbon: {
    color: '#b76e79',
    bow: 'double-loop',
  },
  ambiance: 'sunlit-atelier',
  petals: true,
  note: {
    to: 'Maya',
    from: 'Alex',
    message:
      'For every quiet wonder and bright morning ahead—each lily here holds a wish meant just for you.',
  },
  stems: [
    // Hero focal lilies (center + inner crown)
    { id: 's1', type: 'white-oriental-lily', pos: [0.02, 0.34, 0.04], rot: [0.1, 0.35, -0.05], scale: 1.08 },
    { id: 's2', type: 'stargazer-lily', pos: [-0.26, 0.24, 0.19], rot: [0.28, -0.55, 0.24], scale: 1.04 },
    { id: 's3', type: 'pink-asiatic-lily', pos: [0.28, 0.25, 0.14], rot: [0.22, 0.78, -0.26], scale: 0.98 },
    { id: 's4', type: 'golden-tiger-lily', pos: [-0.14, 0.22, -0.25], rot: [-0.32, 2.35, 0.18], scale: 1.0 },
    { id: 's5', type: 'calla-lily', pos: [0.21, 0.29, -0.2], rot: [-0.24, -2.15, -0.2], scale: 1.03 },
    { id: 's6', type: 'white-oriental-lily', pos: [0.03, 0.15, 0.31], rot: [0.42, 0.08, -0.04], scale: 0.97 },

    // Mid-layer companions
    { id: 's7', type: 'blush-peony', pos: [-0.34, 0.08, -0.04], rot: [0.1, -1.35, 0.38], scale: 0.98 },
    { id: 's8', type: 'blush-peony', pos: [0.33, 0.09, -0.05], rot: [0.06, 1.48, -0.36], scale: 0.95 },
    { id: 's9', type: 'lavender-freesia', pos: [-0.17, 0.28, 0.32], rot: [0.36, -0.45, 0.2], scale: 1.0 },
    { id: 's10', type: 'lavender-freesia', pos: [0.16, 0.29, -0.32], rot: [-0.38, 2.65, -0.18], scale: 0.98 },
    { id: 's11', type: 'babys-breath', pos: [-0.24, 0.18, -0.24], rot: [-0.28, -2.35, 0.26], scale: 1.05 },
    { id: 's12', type: 'babys-breath', pos: [0.25, 0.18, 0.25], rot: [0.3, 0.85, -0.26], scale: 1.04 },

    // Foliage collar & framing
    { id: 's13', type: 'eucalyptus-sprig', pos: [-0.38, 0.12, 0.21], rot: [0.26, -1.0, 0.44], scale: 1.05 },
    { id: 's14', type: 'eucalyptus-sprig', pos: [0.37, 0.13, 0.18], rot: [0.24, 1.05, -0.44], scale: 1.02 },
    { id: 's15', type: 'maidenhair-fern', pos: [0.0, 0.1, -0.38], rot: [-0.46, 3.1, 0.0], scale: 1.06 },
    { id: 's16', type: 'maidenhair-fern', pos: [-0.24, 0.05, 0.34], rot: [0.46, -0.62, 0.28], scale: 1.0 },
    { id: 's17', type: 'eucalyptus-sprig', pos: [0.14, 0.1, -0.36], rot: [-0.42, 2.7, -0.22], scale: 1.0 },
  ],
};
