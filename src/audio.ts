let ctx: AudioContext;
export function resume() {
  if (!window.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
}
export function play(id: number) {
  if (!ctx) return;
  const page = id - 30;
  if (page >= 0)
    id = [
      11, 4, 5, 0, 12, 13, 12, 18, 1, 3, 2, 14, 16, 23, 15, 14, 16, 11, 1, 23,
      5, 15, 0, 7, 23, 22,
    ][page];
  const t = ctx.currentTime,
    f = [
      385, 116, 1450, 760, 240, 520, 84, 670, 160, 106, 880, 72, 611, 935, 166,
      1250, 321, 83, 1533, 664, 136, 900, 1440, 589, 118,
    ][id];
  const duration =
    [
      0.17, 0.61, 0.29, 0.32, 0.46, 0.3, 0.43, 0.64, 0.09, 0.18, 0.21, 0.59,
      0.3, 0.44, 0.74, 0.5, 0.83, 0.25, 0.13, 0.12, 0.26, 0.14, 0.46, 0.26,
      0.16,
    ][id] * (page >= 0 ? 0.8 + (page % 4) * 0.12 : 1);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.09, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  gain.connect(ctx.destination);
  const tone = ctx.createOscillator();
  tone.type = id === 3 ? "sawtooth" : "triangle";
  tone.frequency.setValueAtTime(f * (0.96 + Math.random() * 0.08), t);
  tone.frequency.exponentialRampToValueAtTime(
    f * ([7, 10, 5, 13, 16, 23].includes(id) ? 2 : 0.24),
    t + duration,
  );
  tone.connect(gain);
  tone.start();
  tone.stop(t + duration);
  // Strike transients and delayed, inharmonic metal resonances.
  if (id < 6 || id === 8 || (id >= 11 && id <= 16)) {
    const resonance = [
      131, 57, 2294, 1280, 185, 536, 0, 0, 965, 0, 0, 64, 874, 525, 134, 1760,
      259,
    ][id];
    const count = id === 4 ? 3 : 2;
    for (let k = 0; k < count; k++) {
      const at = t + (id === 4 ? 0.082 : 0.024) * k;
      const partial = ctx.createOscillator(),
        env = ctx.createGain();
      partial.type = id === 3 ? "square" : "sine";
      partial.frequency.setValueAtTime(resonance * (1 + 0.73 * k), at);
      partial.frequency.exponentialRampToValueAtTime(
        resonance * (id === 2 ? 1.04 : 0.42),
        at + duration,
      );
      env.gain.setValueAtTime(0.001, at);
      env.gain.exponentialRampToValueAtTime(
        id === 3 ? 0.016 : 0.058,
        at + 0.006,
      );
      env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      partial.connect(env).connect(ctx.destination);
      partial.start(at);
      partial.stop(at + duration + 0.01);
    }
  }
  const data = ctx.createBuffer(
    1,
    Math.ceil(ctx.sampleRate * duration),
    ctx.sampleRate,
  );
  const a = data.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  source.buffer = data;
  filter.type = "bandpass";
  filter.frequency.value = f * 4;
  filter.Q.value = 0.7;
  source.connect(filter).connect(gain);
  source.start();
}
