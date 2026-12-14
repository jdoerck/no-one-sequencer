// The downbeat guard and step clock. Shared by live play and offline export.
import {TAU} from './dsp/util.js';
import {VO, WGT, NV, KHALI_HOLE, BEAT_WIN, BEAT_THR, BAR_WIN, BAR_THR} from './model/constants.js';

export function newState() {
  return {
    t: 7 + Math.floor(Math.random() * 997),
    hist: [],
    moved: 0,
    unstack: 0,
    align: 0,
    cool: 0,
    log: '',
    flash: 0,
    emptied: 0,
    // Khali clock: position in the current pass and the pass length. Starts at a random point.
    khPass: khaliPass(),
    khPos: Math.floor(Math.random() * 19),
    kh: 0,
  };
}

// The khali comes round once per pass. Each pass length is drawn from 15-29, skipping multiples
// of 4, so the empty region never settles onto the beat or bar grid.
export function khaliPass() {
  let L;
  do L = 15 + Math.floor(Math.random() * 15);
  while (L % 4 === 0);
  return L;
}
// Length of the khali in the current pass: a share of the pass, like one section of a tala cycle.
export const khaliLen = (S, k) => Math.max(KHALI_HOLE, Math.round((S.khPass * k.w) / 100));
// Whether the clock is inside the khali: 0 outside, 2 inside.
export function khaliDepth(S, p) {
  const k = p.khali;
  return k && k.on && S.khPos < khaliLen(S, k) ? 2 : 0;
}
// The low voices play the part of the tabla's bass drum, which is closed during khali.
const BASS = VO.map((v) => v.fn === 'pulse' || v.fn === 'drop');

// Inside the khali the bass closes, as on tabla (dha becomes ta): the low voices fall to ghosts and
// lose their accents, and the other voices play as written. With hole on, the khali also opens with
// KHALI_HOLE steps where nothing plays at all.
function khali(S, p, ev) {
  const d = khaliDepth(S, p);
  S.kh = d;
  if (!d) return ev;
  if (p.khali.hole && S.khPos < KHALI_HOLE) {
    S.emptied += ev.length;
    return [];
  }
  ev.forEach((e) => {
    // The voices that keep playing lose their low end too (high-passed in hit()).
    if (!BASS[e.v]) e.hp = 1;
    if (!BASS[e.v] || (e.s < 2 && !e.a)) return;
    e.s = 1;
    e.a = 0;
    S.emptied++;
  });
  return ev;
}

// Advance one step: return the events {v,s,a,k,hp} to play and, if the guard is on, rotate a voice
// away from any 4-step (beat) or 8-step (bar) pulse that is forming. Mutates p.voices[].rot.
export function advance(S, p) {
  let ev = [];
  let starts = 0;
  for (let i = 0; i < NV; i++) {
    const v = p.voices[i];
    if (v.mute) continue;
    const idx = (((S.t + v.rot) % v.len) + v.len) % v.len;
    if (idx === 0) starts++;
    let s = v.steps[idx];
    if (idx === 0 && s > 1) s = 1;
    if (s > 0) ev.push({v: i, s, a: v.acc ? v.acc[idx] : 0, k: idx});
  }
  if (starts >= 2) S.align++;
  ev = khali(S, p, ev);
  const acc = ev.filter((e) => e.s === 3);
  if (acc.length > 1) {
    S.unstack++;
    acc.forEach((e) => (e.s = 2));
  }
  // Accents never stack either: only the first of several accented strokes keeps its accent.
  ev.filter((e) => e.a && e.s > 1)
    .slice(1)
    .forEach((e) => (e.a = 0));
  const contrib = new Float32Array(NV);
  let E = 0;
  ev.forEach((e) => {
    const w = VO[e.v].w * WGT[e.s];
    contrib[e.v] = w;
    E += w;
  });
  S.hist.push({t: S.t, E, c: contrib});
  if (S.hist.length > 80) S.hist.shift();
  if (p.guard >= 1 && S.cool <= 0 && S.hist.length >= 64) {
    const win = S.hist.slice(-64);
    if (win.filter((h) => h.E > 0).length < 10) {
      tickClock(S);
      return ev;
    }
    let hit = beatPulse(S.hist.slice(-BEAT_WIN), p.guard === 2 ? BEAT_THR[1] : BEAT_THR[0]);
    if (!hit) hit = barPulse(S.hist.slice(-BAR_WIN), p.guard === 2 ? BAR_THR[1] : BAR_THR[0]);
    if (hit) {
      const vc = new Float32Array(NV);
      hit.win.forEach((h) => {
        if (h.t % hit.P === hit.ph) for (let i = 0; i < NV; i++) vc[i] += h.c[i];
      });
      let vi = 0;
      for (let i = 1; i < NV; i++) if (vc[i] > vc[vi]) vi = i;
      p.voices[vi].rot += 1;
      S.moved++;
      S.cool = 24;
      S.flash = 1;
      S.log = `Moved ${VO[vi].n.toLowerCase()} one step: a ${hit.P === 4 ? 'beat' : 'bar'} pulse was forming`;
    }
  }
  tickClock(S);
  return ev;
}

// Beat listener. Like the bar listener, a 64-step window averaged beat pulses away (the peak
// ratio stayed under 1.65x against thresholds of 1.8x and 1.6x), so it listens to the last
// BEAT_WIN steps (one bar of four beats). The peak is measured against the step half a beat
// away, the only other step of its parity on a 4-step grid, so it tops out at 2x, and it must
// hit on every beat in the window at least as hard as the window's average step.
function beatPulse(win, thr) {
  const P = 4,
    sums = new Float32Array(P);
  let tot = 0;
  win.forEach((h) => {
    sums[h.t % P] += h.E;
    tot += h.E;
  });
  if (tot <= 0) return null;
  let ph = 0;
  for (let k = 1; k < P; k++) if (sums[k] > sums[ph]) ph = k;
  if (sums[ph] / ((sums[ph] + sums[(ph + 2) % P]) / 2) <= thr) return null;
  const mean = tot / win.length;
  if (win.some((h) => h.t % P === ph && h.E < mean)) return null;
  return {P, ph, win};
}

// Bar listener. Polymetric loops only line up for a few bars before drifting apart, so a 64-step
// window averages a bar pulse away; it listens to the last BAR_WIN steps (4 bars) instead. Loops
// of even length (6, 10, 14) pile their energy onto every other step, which is a 2-step grid,
// not a bar, so the peak is measured against the steps of its own parity: a beat pulse (peak
// repeated half a bar later) tops out at 2x, a lone bar peak reaches 4x. The peak step must also
// hit in every bar of the window, at least as hard as the window's average step.
function barPulse(win, thr) {
  const P = 8,
    sums = new Float32Array(P);
  let tot = 0;
  win.forEach((h) => {
    sums[h.t % P] += h.E;
    tot += h.E;
  });
  if (tot <= 0) return null;
  let ph = 0;
  for (let k = 1; k < P; k++) if (sums[k] > sums[ph]) ph = k;
  let par = 0;
  for (let k = ph % 2; k < P; k += 2) par += sums[k];
  if (sums[ph] / (par / 4) <= thr) return null;
  const mean = tot / win.length;
  if (win.some((h) => h.t % P === ph && h.E < mean)) return null;
  return {P, ph, win};
}

function tickClock(S) {
  S.t++;
  S.cool--;
  if (++S.khPos >= S.khPass) {
    S.khPos = 0;
    S.khPass = khaliPass();
  }
}

// Seconds per 16th step; on Absolute the clock drifts.
export function stepDur(S, p) {
  let d = 60 / p.tempo / 4;
  if (p.guard === 2)
    d *=
      1 +
      0.07 * Math.sin((TAU * S.t) / 37) +
      0.04 * Math.sin((TAU * S.t) / 11.3) +
      (Math.random() - 0.5) * 0.03;
  return d;
}
