import { Easing, interpolate } from 'remotion';
import layoutJson from '../public/tex/layout.json';

// ---------- Rythme (analysis/beat_data.json) ----------
// g-eazy-nba-type : grille ajustée 86.67 BPM, premier temps à 12.9428 s.
export const FPS = 30;
export const BEAT_SEC = 0.69231;
export const SOURCE_BEAT0 = 12.9428;
export const DURATION = 900;
/** Frame d'un temps (n peut être fractionnaire) — l'arrondi se fait ici seulement. */
export const bf = (n: number) => Math.round(n * BEAT_SEC * FPS);
export const BGM_START_FRAME = Math.round(SOURCE_BEAT0 * FPS);

// ---------- Jetons EBOK (public/css/styles.css, refonte 2026) ----------
export const C = {
  asphalt: '#161513',
  asphalt2: '#1C1A18',
  asphalt3: '#262421',
  chalk: '#EFE9DE',
  chalkDim: '#AAA398',
  bordeaux: '#5E1420',
  bordeauxDeep: '#3E0C15',
  accent: '#B32A3B',
  paper: '#F4F0E7',
  green: '#2E8B57',
};
export const F = {
  display: 'EbokImpact, Impact, sans-serif',
  body: 'Archivo, sans-serif',
  mono: 'JetBrainsMono, monospace',
};

// ---------- Mouvement : préréglage « sport, énergique » ----------
export const EASE = {
  enter: Easing.bezier(0.16, 1, 0.3, 1),
  pop: Easing.bezier(0.2, 1.25, 0.3, 1), // spotlight-hero-card : vrai dépassement (y1 > 1)
  fly: Easing.bezier(0.34, 1.4, 0.44, 1), // outro-group-photo-launch
  reseat: Easing.bezier(0.4, 0, 0.3, 1.05),
  push: Easing.bezier(0.55, 0, 0.7, 1), // crash-zoom-punch
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  out: Easing.out(Easing.cubic),
};
export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (f: number, a: number, b: number, ease = EASE.out) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });

/** Secousse d'impact (crash-zoom-punch,撞停) : 14 px, τ ≈ 1.8 f, réservée aux 3 grands chocs. */
export const shakeAt = (frame: number, hits: number[]) => {
  let x = 0, y = 0;
  for (const h of hits) {
    const s = frame - h;
    if (s < 0 || s > 12) continue;
    const env = 14 * Math.exp(-s / 1.8);
    x += env * Math.sin(s * 3.3);
    y += env * 0.7 * Math.sin(s * 4.1 + 0.9);
  }
  return { x, y };
};

// ---------- Captures (mobile 390x844 CSS px, @3x) ----------
export const VIEW = { w: 390, h: 844 };
export type Rect = { x: number; y: number; w: number; h: number };
export const LAYOUT = layoutJson as unknown as Record<string, Record<string, Rect>>;

// ---------- Géométrie selon le format ----------
export type Geo = {
  W: number; H: number; vertical: boolean;
  k: number; // px vidéo par px CSS de l'écran du téléphone
  px: number; py: number; // coin haut-gauche de l'écran
  cap: { x: number; y: number; w: number; title: number; sub: number };
};
export const geoFor = (W: number, H: number): Geo => {
  const vertical = H > W;
  if (vertical) {
    const k = 1.5;
    return { W, H, vertical, k, px: (W - VIEW.w * k) / 2, py: 590, cap: { x: 84, y: 150, w: 920, title: 124, sub: 46 } };
  }
  const k = 1.12;
  return { W, H, vertical, k, px: 1290, py: (H - VIEW.h * k) / 2, cap: { x: 140, y: 300, w: 960, title: 132, sub: 44 } };
};
/** Position écran (vidéo) d'un point CSS de la capture. */
export const toScreen = (g: Geo, x: number, y: number) => ({ x: g.px + x * g.k, y: g.py + y * g.k });
