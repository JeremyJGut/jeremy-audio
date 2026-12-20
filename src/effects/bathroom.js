/**
 * Bathroom effect — deep speaker sound
 *
 * 4-second IR with 35ms pre-delay.
 * Double IIR low-pass strips nearly all high frequencies,
 * leaving a thick sub-bass wash.
 * A cone-resonance pass (0.22/0.78) adds the "speaker body" punch
 * that makes it feel like audio coming through a large woofer.
 */
window.Effects = window.Effects || {};

window.Effects.bathroom = function(AC) {
  const sr  = AC.sampleRate;
  const len = Math.floor(sr * 4.0);
  const pre = Math.floor(0.035 * sr);
  const buf = AC.createBuffer(2, len, sr);

  const reflections = [
    [0.040, 0.80],
    [0.090, 0.50],
    [0.155, 0.28],
    [0.230, 0.14],
  ];

  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);

    // Long noise tail
    for (let i = pre; i < len; i++) {
      const t = (i - pre) / (len - pre);
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 1.6) * 0.8;
    }

    // Bass-heavy reflections (slow envelope)
    reflections.forEach(([t, g]) => {
      const idx = Math.floor(t * sr);
      const w   = Math.floor(0.009 * sr);
      for (let k = 0; k < w && idx + k < len; k++)
        d[idx + k] += (Math.random() * 2 - 1) * g * Math.pow(1 - k / w, 0.65);
    });

    // Double IIR low-pass → extreme bass emphasis
    let p1 = 0, p2 = 0;
    for (let i = 0; i < len; i++) {
      p1   = d[i] * 0.09 + p1 * 0.91;
      p2   = p1   * 0.12 + p2 * 0.88;
      d[i] = p2 * 5.5;
    }

    // Cone resonance layer — speaker body feel
    let cone = 0;
    for (let i = 0; i < len; i++) {
      cone = d[i] * 0.22 + cone * 0.78;
      d[i] += cone * 1.8;
    }

    if (ch === 1) for (let i = 0; i < len; i++) d[i] *= 0.9;
  }

  return buf;
};
