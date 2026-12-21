let ctx: AudioContext;
export function resume() {
  if (!window.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
}
export function play(id: number) {
  if (!ctx) return;
  const t = ctx.currentTime,
    f = [385, 116, 1450, 760, 240, 520, 84, 670, 160, 106, 880][id];
  const duration = [
    0.17, 0.61, 0.29, 0.32, 0.46, 0.3, 0.43, 0.64, 0.09, 0.18, 0.21,
  ][id];
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.09, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  gain.connect(ctx.destination);
  const tone = ctx.createOscillator();
  tone.type = id === 3 ? "sawtooth" : "triangle";
  tone.frequency.setValueAtTime(f * (0.96 + Math.random() * 0.08), t);
  tone.frequency.exponentialRampToValueAtTime(
    f * ([7, 10, 5].includes(id) ? 2 : 0.24),
    t + duration,
  );
  tone.connect(gain);
  tone.start();
  tone.stop(t + duration);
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
