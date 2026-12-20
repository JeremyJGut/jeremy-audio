/**
 * Theater effect — bass boost & cinematic
 *
 * 3-second IR with 22ms pre-delay (large space feel).
 * Single moderate IIR low-pass boosts bass significantly.
 * 28% of the raw signal is mixed back in to keep mids present.
 * Wide early reflections land as low thuds (slow envelope).
 * Right channel gets a 3-sample offset for stereo width.
 */
window.Effects = window.Effects || {};

window.Effects.theater = function(AC) {
  const sr  = AC.sampleRate;
  const len = Math.floor(sr * 3.0);
  const pre = Math.floor(0.022 * sr);
  const buf = AC.createBuffer(2, len, sr);

  const reflections = [
    [0.03, 0.90],
    [0.07, 0.65],
    [0.13, 0.42],
    [0.22, 0.24],
  ];

  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);

    // Noise tail with pre-delay
    for (let i = pre; i < len; i++) {
      const t = (i - pre) / (len - pre);
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 1.7) * 0.75;
    }

    // Sparse wide reflections — slow envelopes = bass thuds
    reflections.forEach(([t, g]) => {
      const idx = Math.floor(t * sr);
      const w   = Math.floor(0.010 * sr);
      for (let k = 0; k < w && idx + k < len; k++)
        d[idx + k] += (Math.random() * 2 - 1) * g * Math.pow(1 - k / w, 0.6);
    });

    // Single IIR low-pass → significant bass boost
    const raw = new Float32Array(d); // snapshot before filtering
    let p = 0;
    for (let i = 0; i < len; i++) {
      p    = d[i] * 0.14 + p * 0.86;
      d[i] = p * 4.2;
    }

    // Mix back ~28% of un-filtered signal for mid presence
    for (let i = 0; i < len; i++) d[i] += raw[i] * 0.28;

    // Stereo width — tiny time offset on right channel
    if (ch === 1) {
      for (let i = len - 1; i >= 3; i--) d[i] = d[i - 3] * 0.92;
    }
  }

  return buf;
};
