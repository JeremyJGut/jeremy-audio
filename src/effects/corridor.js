/**
 * Corridor effect — through a closed door
 *
 * 1-second IR simulating a small bedroom the person is inside.
 * Five medium-density early reflections (10–82ms) model the room geometry.
 * Mild IIR low-pass baked into the IR tail simulates the room's own muffling.
 *
 * The "through the door" character comes from the dryFilter in AudioEngine
 * (lowpass at 620 Hz on the dry signal path), not from this IR.
 * This IR just supplies the room reverb that bleeds through the door gap.
 */
window.Effects = window.Effects || {};

window.Effects.corridor = function(AC) {
  const sr  = AC.sampleRate;
  const len = Math.floor(sr * 1.0);
  const pre = Math.floor(0.008 * sr);
  const buf = AC.createBuffer(2, len, sr);

  const reflections = [
    [0.010, 0.70],
    [0.022, 0.50],
    [0.038, 0.35],
    [0.058, 0.22],
    [0.082, 0.12],
  ];

  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);

    // Short diffuse tail
    for (let i = pre; i < len; i++) {
      const t = (i - pre) / (len - pre);
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.2) * 0.38;
    }

    // Medium-density room reflections
    reflections.forEach(([t, g]) => {
      const idx = Math.floor(t * sr);
      const w   = Math.floor(0.003 * sr);
      for (let k = 0; k < w && idx + k < len; k++)
        d[idx + k] += (Math.random() * 2 - 1) * g * Math.pow(1 - k / w, 1.6);
    });

    // Mild muffling baked into the reverb tail
    let lp = 0;
    for (let i = 0; i < len; i++) {
      lp   = d[i] * 0.55 + lp * 0.45;
      d[i] = lp;
    }

    if (ch === 1) for (let i = 0; i < len; i++) d[i] *= 0.92;
  }

  return buf;
};
