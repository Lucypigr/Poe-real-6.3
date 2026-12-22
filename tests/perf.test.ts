import { it, expect } from "vitest";
import { config, adapt, initialScale, Meter, p95, Trial } from "../src/perf";
import { Game } from "../src/game";

it("accepts only supported counts, backend, quality and durations", () => {
  for (const api of ["gpu", "gl", "auto"])
    for (const q of [0, 1, 2, 3])
      for (const count of [20, 50, 100]) {
        const opts = config(
          new URLSearchParams({
            api,
            q: String(q),
            seconds: "600",
            stress: String(count),
            scene: "battle",
            scale: "auto",
          }),
        );
        expect(opts).toEqual({
          api,
          q,
          seconds: 600,
          count,
          battle: true,
          adaptive: true,
        });
      }
  expect(
    config(new URLSearchParams("api=vulkan&q=7&stress=-2&seconds=3")),
  ).toMatchObject({ count: 20, api: "auto", q: 1, seconds: 60 });
});
it("uses a CSS pixel budget and hysteresis, recovers without overshooting preset", () => {
  for (let q = 0; q < 4; q++) {
    const min = initialScale(q, 844, 390);
    let r = { scale: min, reduced: false };
    for (let i = 0; i < 30; i++) r = adapt(r.scale, min, 16, r.reduced);
    expect(r.scale).toBeLessThanOrEqual(1.85);
    expect(r.reduced).toBe(true);
    expect(adapt(r.scale, min, 33, true)).toEqual(r);
    for (let i = 0; i < 30; i++) r = adapt(r.scale, min, 60, r.reduced);
    expect(r).toEqual({ scale: min, reduced: false });
  }
  expect((3840 * 2160) / initialScale(1, 3840, 2160) ** 2).toBeLessThanOrEqual(
    1500001,
  );
});
it("uses elapsed frame intervals and nearest-rank p95, stops sampling at completion", () => {
  expect(p95(Array.from({ length: 100 }, (_, i) => 100 - i))).toBe(95);
  const m = new Meter(60);
  for (const dt of [0, NaN, 10, 20, 30, 59940, 999]) m.add(dt, { draw: 2 });
  expect(m.frames).toBe(4);
  expect(m.mean("draw")).toBe(2);
  expect(m.fps).toBeCloseTo(4 / 60);
  expect(m.elapsed).toBe(60000);
});
it("static and active load modes retain requested populations and isolate progress", () => {
  for (const n of [20, 50, 100]) {
    const g = new Game(undefined, undefined, n),
      test = new Trial(n, false);
    const state = JSON.stringify(g);
    test.tick(g, 1 / 60);
    expect(JSON.stringify(g)).toBe(state);
    const run = new Trial(n, true);
    for (let i = 0; i < 600; i++) {
      run.tick(g, 1 / 60);
      g.fx.length = 0;
      if (g.mobs.length !== n) throw Error("population drift");
    }
    expect(run.skill).toBeGreaterThanOrEqual(6);
    expect(g.loot).toHaveLength(0);
    expect(g.data.bag).toHaveLength(0);
  }
});
it("retains 600 s of samples under a 120 Hz display without truncating slow frames", () => {
  const meter = new Meter(600);
  for (let i = 0; i < 72000; i++)
    meter.add(i % 100 === 0 ? 10 : 1000 / 120, { tri: 300 });
  expect(meter.done).toBe(true);
  expect(meter.frames).toBeGreaterThan(71000);
  expect(p95(meter.ms)).toBeCloseTo(1000 / 120);
  expect(meter.mean("tri")).toBe(300);
});
it("keeps the ten minute battle on camera with enemies engaging and no backlog", () => {
  const trial = new Trial(20, true),
    g = new Game(undefined, undefined, 20);
  let hits = 0;
  for (let i = 0; i < 36000; i++) {
    trial.tick(g, 1 / 60);
    hits += g.fx.filter((f) => f.id === 8).length;
    g.fx.length = 0;
    if (i % 1800 === 1799) {
      expect(g.mobs).toHaveLength(20);
      expect(Math.abs(g.p.z)).toBeLessThan(8);
      expect(hits).toBeGreaterThan(10);
      hits = 0;
    }
  }
});
it("replays identical trial inputs including crit and loot RNG", () => {
  function run() {
    const g = new Game(undefined, undefined, 20),
      driver = new Trial(20, true);
    for (let i = 0; i < 900; i++) driver.tick(g, 1 / 60);
    return [g.p, g.mobs, g.fx, driver.seed];
  }
  expect(run()).toEqual(run());
});

it("preserves fine detail on Retina while bounding the render target", () => {
  const scales = [0, 1, 2, 3].map((q) => initialScale(q, 874, 348, 3));
  expect(scales).toEqual([1, 1 / 1.35, 1 / 1.65, 0.5]);
  expect(initialScale(1, 874, 348, 2)).toBe(scales[1]);
  expect(initialScale(1, 874, 348, 1)).toBe(1.18);
  expect(initialScale(2, 874, 348, 1.25)).toBe(0.8);
  for (const [q, cap] of [960000, 1500000, 2300000, 3800000].entries()) {
    expect(
      (1920 * 1080) / initialScale(q, 1920, 1080, 3) ** 2,
    ).toBeLessThanOrEqual(cap + 1);
  }
});

it("recovers Retina density without reducing medium below CSS resolution", () => {
  const target = initialScale(1, 874, 348, 3);
  let scale = target;
  for (let i = 0; i < 20; i++) scale = adapt(scale, target, 18, false).scale;
  expect(scale).toBe(1);
  for (let i = 0; i < 20; i++) scale = adapt(scale, target, 60, false).scale;
  expect(scale).toBe(target);
});
