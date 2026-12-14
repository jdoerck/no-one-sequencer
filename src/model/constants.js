// Static configuration: the voices, allowed loop lengths, step levels, guard levels and rules.

// Each voice: display name, default level/tune/decay (mix), circuit fn, default component values, which params tune (tk) and decay (dk) scale,
// weight in the guard's pulse detector (w), and reverb send.
export const VO = [
  {
    n: 'Pulse',
    mix: {level: 0.78, tune: 0, decay: 0.56},
    fn: 'pulse',
    open: {m: {rD: 1.6, rP: 1.5}, s: {sweep: 2, click: 0.15}},
    closed: {m: {rD: 0.35}, s: {sweep: 1, click: 1, drive: 0.8}},
    accent: {m: {sweep: 1.2, click: 1.5, drive: 1.6}, s: {}},
    P: {rT: 47000, cT: 4.7e-8, rD: 470000, cD: 1e-6, rP: 10000, cP: 1e-6, sweep: 2, drive: 0.3, click: 0.3},
    tk: ['rT'],
    dk: ['rD'],
    w: 1.6,
    send: 0.05,
  },
  {
    n: 'Drop',
    mix: {level: 0.38, tune: 0, decay: 0.62},
    fn: 'drop',
    open: {m: {rD: 1.5}, s: {drop: 1.2, tp: 0.1, noise: 0.1}},
    closed: {m: {rD: 0.4}, s: {drop: 0.3, noise: 0.5}},
    accent: {m: {drop: 1.3, noise: 2}, s: {tp: 0.05}},
    P: {rT: 68000, cT: 2.2e-8, rD: 220000, cD: 1e-6, drop: 0.8, noise: 0.2},
    tk: ['rT'],
    dk: ['rD'],
    w: 1,
    send: 0.2,
  },
  {
    n: 'Thaap',
    mix: {level: 0.21, tune: 0, decay: 0.3},
    fn: 'thaap',
    open: {m: {rD: 1.8, rS: 1.3}, s: {tone: 0.3, bend: 0.2}},
    closed: {m: {rD: 0.5, rS: 0.5}, s: {tone: 0.8, bend: 0.05}},
    accent: {m: {bend: 1.5, rS: 0.6}, s: {}},
    P: {rT: 33000, cT: 2.2e-8, rD: 47000, cD: 2.2e-6, rF: 6800, cF: 1e-8, rS: 100000, cS: 2.2e-6, tone: 0.5},
    tk: ['rT', 'rF'],
    dk: ['rD', 'rS'],
    w: 1.2,
    send: 0.3,
  },
  {
    n: 'Tali',
    mix: {level: 0.55, tune: 6, decay: 0.3},
    fn: 'tali',
    open: {m: {rD: 1.2, rF: 1.25}, s: {}},
    closed: {m: {rD: 0.5}, s: {n: 3}},
    accent: {m: {rD: 0.8}, s: {doubled: true}},
    P: {rF: 10000, cF: 1.5e-8, rB: 15000, cB: 1e-6, rD: 100000, cD: 2.2e-6, n: 4},
    tk: ['rF'],
    dk: ['rD'],
    w: 0.9,
    send: 0.45,
  },
  {
    n: 'Tick',
    mix: {level: 0.45, tune: 0, decay: 0.3},
    fn: 'tick',
    open: {m: {rC: 2, rB: 1.25}, s: {}},
    closed: {m: {rC: 0.8, rB: 0.8}, s: {}},
    accent: {m: {rC: 0.7, rB: 0.85}, s: {}},
    P: {rM: 33000, cM: 1e-8, rB: 10000, cB: 2.2e-9, rC: 22000, cC: 1e-6},
    tk: ['rM', 'rB'],
    dk: ['rC'],
    w: 0.4,
    send: 0.15,
  },
  {
    n: 'Bell',
    mix: {level: 0.23, tune: 0, decay: 0.3},
    fn: 'bell',
    open: {m: {rD: 1.3}, s: {bend: 0.1}},
    closed: {m: {rD: 0.4}, s: {bend: 0.04}},
    accent: {m: {bend: 3}, s: {rust: true}},
    P: {rA: 22000, cA: 1e-8, rB: 39000, cB: 1e-8, rD: 150000, cD: 1e-6},
    tk: ['rA', 'rB'],
    dk: ['rD'],
    w: 0.7,
    send: 0.3,
  },
  {
    n: 'Breath',
    mix: {level: 0.25, tune: 0, decay: 0.35},
    fn: 'breath',
    open: {m: {rD: 1.3}, s: {fall: 0.45}},
    closed: {m: {rA: 0.4, rD: 0.7}, s: {fall: 0.25}},
    accent: {m: {rA: 0.5, fall: 1.8}, s: {}},
    P: {rF: 8200, cF: 1e-8, rA: 27000, cA: 2.2e-6, rD: 100000, cD: 3.3e-6},
    tk: ['rF'],
    dk: ['rD'],
    w: 0.3, // soft filler: barely counts toward a felt pulse
    send: 0.4,
  },
];
// Default output stage and tempo for new and preset rhythms.
export const FX = {spring: 0.3, decay: 2, stone: 0.35, drive: 0.01, hiss: 0, master: 0.9};
export const TEMPO = 87;
// Number of voices. Rhythms store voices by position, so new voices go at the end.
export const NV = VO.length;

// Loop lengths on offer (bar-making lengths 2, 4, 8, 12, 16 left out).
export const LENS = [3, 5, 6, 7, 9, 10, 11, 13, 14, 15];
// Per step state (0 off, 1 ghost, 2 hit, 3 accent): output amplitude and guard weight.
export const AMP = [0, 0.32, 1, 1.1],
  WGT = [0, 0.3, 1, 1.7];
export const GUARDS = ['Gentle', 'Strict', 'Absolute'];
// Beat listener: window in steps (one bar) and peak threshold against the step half a beat away, Strict and Absolute.
export const BEAT_WIN = 16,
  BEAT_THR = [1.6, 1.5];
// Bar listener: window in steps (4 bars) and peak threshold against same-parity steps, Strict and Absolute.
export const BAR_WIN = 32,
  BAR_THR = [2.0, 1.7];
// Khali share of each pass in percent (teental's khali is a quarter of its cycle), and the rule text.
export const KHALI_W = [15, 40];
// Steps of complete silence that open every khali when its hole option is on.
export const KHALI_HOLE = 3;
// High-pass cutoff (Hz) on the non-bass voices inside the khali.
export const KHALI_HP = 350;
export const KHALI_RULE =
  'Khali: in a moving section of the cycle the bass closes. Pulse and Drop fall to ghosts while the other voices play on with their low end cut.';
// [minimum guard level, rule text]
export const RULES = [
  [0, 'The first step of every loop can only whisper (ghost notes only).'],
  [0, 'Dums never stack: when two land together, both play as tak.'],
  [0, 'Accents never stack: when two accented strokes land together, only the first keeps its accent.'],
  [0, 'Loop lengths that make bars (2, 4, 8, 12, 16) are unavailable.'],
  [
    1,
    'A listener watches the last 64 steps. When a beat or bar pulse starts to form, it rotates the voice causing it by one step.',
  ],
  [2, 'The listener is more sensitive, and the clock drifts, so even the step grid never settles.'],
];
