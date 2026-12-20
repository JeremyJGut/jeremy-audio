/**
 * Living Room effect — warm natural room
 *
 * 1.8-second IR with 12ms pre-delay.
 * Five naturally spaced early reflections (15–120ms).
 * Mild single IIR low-pass for warmth, gentle bass layer,
 * then amplified to ensure the convolver produces an audible result.
 */
window.Effects = window.Effects || {};

window.Effects.livingroom = function(AC) {
  const sr  = AC.sampleRate;
  const len = Math.floor(sr * 1.8);
  const pre = Math.floor(0.012 * sr);
  const buf = AC.createBuffer(2, len, sr);

  const reflections = [
    [0.015, 0.80],
    [0.032, 0.58],
    [0.055, 0.40],
    [0.082, 0.26],
    [0.120, 0.14],
  ];

  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);

    // Diffuse tail
    for (let i = pre; i < len; i++) {
      const t = (i - pre) / (len - pre);
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.5) * 0.55;
    }

    // Early reflections — natural room spacing
    reflections.forEach(([t, g]) => {
      const idx = Math.floor(t * sr);
      const w   = Math.floor(0.004 * sr);
      for (let k = 0; k < w && idx + k < len; k++)
        d[idx + k] += (Math.random() * 2 - 1) * g * Math.pow(1 - k / w, 1.5);
    });

    // Mild warm low-pass
    let lp = 0;
    for (let i = 0; i < len; i++) {
      lp   = d[i] * 0.48 + lp * 0.52;
      d[i] = lp;
    }

    // Gentle bass presence
    let bass = 0;
    for (let i = 0; i < len; i++) {
      bass = d[i] * 0.25 + bass * 0.75;
      d[i] += bass * 1.4;
    }

    // Amplify so the convolver actually produces audible output
    for (let i = 0; i < len; i++) d[i] *= 3.5;

    if (ch === 1) for (let i = 0; i < len; i++) d[i] *= 0.93;
  }

  return buf;
};
