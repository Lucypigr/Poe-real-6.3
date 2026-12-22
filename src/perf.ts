import { Game, spawn, point, roll } from "./game";
export const tiers = ["低", "中", "高", "極高"];
export function config(p: URLSearchParams) {
  const n = Number(p.get("stress")),
    q = Number(p.get("q") ?? 1);
  const mode = p.get("scene") ?? "";
  const extra = ["barrage", "summon", "cascade", "treasure"].includes(mode);
  return {
    ...(extra || mode === "mix" ? { mode } : {}),
    count: extra ? 100 : [20, 50, 100].includes(n) ? n : 20,
    q: tiers[q] ? q : 1,
    api: ["gpu", "gl"].includes(p.get("api")!) ? p.get("api")! : "auto",
    seconds: p.get("seconds") === "600" ? 600 : 60,
    battle: extra || mode === "mix" || p.get("scene") === "battle",
    adaptive: p.get("scale") === "auto",
  };
}
export function initialScale(
  q: number,
  width: number,
  height: number,
  dpr = 1,
) {
  // Babylon uses inverse pixel density. Keep the desktop baseline and cap
  // both DPR amplification and total pixels on tablets and large displays.
  const desktop = [1.45, 1.18, 1, 0.83][q];
  const density = Math.min(Math.max(1, dpr), [1, 1.35, 1.65, 2][q]);
  const scale = dpr > 1 ? Math.min(desktop, 1 / density) : desktop;
  return Math.max(
    scale,
    Math.sqrt((width * height) / [960000, 1500000, 2300000, 3800000][q]),
  );
}
export function adapt(
  scale: number,
  min: number,
  fps: number,
  reduced: boolean,
) {
  const next = Math.max(
    min,
    Math.min(
      min < 1 ? 1 : Math.max(min, 1.85),
      scale + (fps < 27 ? 0.12 : fps > 51 ? -0.06 : 0),
    ),
  );
  return {
    scale: next,
    reduced: fps < 24 && next >= min * 1.16 ? true : fps > 42 ? false : reduced,
  };
}
export function p95(ms: number[]) {
  const sorted = ms.slice().sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.95) - 1] ?? 0;
}
// Isolated load driver. No save callback, rewards are cleared and killed units replaced.
export class Trial {
  elapsed = 0;
  skill = 0;
  sequence = 0;
  seed = 1101;
  constructor(
    readonly count: number,
    readonly battle: boolean,
    readonly mode?: string,
  ) {}
  tick(g: Game, dt: number) {
    if (!this.battle) return;
    // Trials own a disposable Game. Isolate even a caller-supplied save callback before rune setup.
    if (this.elapsed === 0) g.save = () => {};
    if (this.elapsed === 0)
      g.random = () =>
        (this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0) /
        4294967296;
    if (this.elapsed === 0 && this.mode) {
      g.data.level = 8;
      const kit =
        this.mode === "mix"
          ? [
              [28, 36, 37, 39],
              [21, 3, 24, 6],
              [17, 0, 2, 12],
              [23, 8, 4, 7],
              [30, 36, 37, 40],
            ]
          : this.mode === "barrage"
            ? [
                [17, 0, 2, 12],
                [19, 0, 1, 17],
                [22, 0, 1, 2],
              ]
            : this.mode === "summon"
              ? [
                  [28, 36, 37, 39],
                  [29, 38, 41, 40],
                  [30, 36, 37, 40],
                  [31, 36, 40, 7],
                ]
              : this.mode === "cascade"
                ? [
                    [23, 8, 4, 7],
                    [21, 3, 24, 6],
                    [24, 25, 27, 29],
                    [27, 7, 4, 25],
                    [3, 3, 6, 24],
                  ]
                : [];
      for (const [i, ...rs] of kit) {
        if (!g.bind(i, rs)) throw Error("invalid trial setup");
        g.slot(kit.findIndex((k) => k[0] === i) + 1, i);
      }
    }
    this.elapsed += dt;
    if (g.action < 0) {
      const ids =
        this.mode === "mix"
          ? [28, 21, 17, 23, 30]
          : this.mode === "barrage"
            ? [17, 19, 22]
            : this.mode === "summon"
              ? [28, 29, 30, 31]
              : this.mode === "cascade"
                ? [23, 21, 24, 27, 3]
                : null;
      const next = ids?.find((i) => !g.cd[i]) ?? (ids ? 0 : this.skill % 6);
      if (!g.cd[next]) {
        g.mp = g.mana;
        if (g.cast(next, next === 5 ? Math.atan2(-g.p.x, -g.p.z) : undefined))
          this.skill++;
      }
    }
    g.tick(
      dt,
      point(Math.sin(this.elapsed) * 0.23, Math.cos(this.elapsed) * 0.23),
    );
    if (g.hp <= 0) g.hp = g.max;
    if (this.mode === "mix" && g.loot.length > 40)
      g.loot.splice(0, g.loot.length - 40);
    if (this.mode === "treasure") {
      while (g.loot.length < 150) {
        const i = g.loot.length;
        g.loot.push({
          x: (i % 15) - 7,
          z: Math.floor(i / 15) - 5,
          item: roll(g.random),
        });
      }
      if (g.loot.length > 150) g.loot.splice(0, g.loot.length - 150);
    }
    if (g.mobs.length < this.count) {
      if (this.mode !== "treasure" && this.mode !== "mix") g.loot.length = 0;
      g.data.level = this.mode ? 8 : 1;
      g.data.xp = 0;
      while (g.mobs.length < this.count) {
        const i = this.sequence++,
          a = i * 2.39996;
        g.mobs.push(spawn(i % 3, Math.sin(a) * 5, Math.cos(a) * 4));
      }
    }
  }
}
export class Meter {
  ms: number[] = [];
  elapsed = 0;
  sums: Record<string, number> = {};
  frames = 0;
  constructor(readonly seconds: number) {}
  get done() {
    return this.elapsed >= this.seconds * 1000;
  }
  get fps() {
    return this.elapsed ? (1000 * this.frames) / this.elapsed : 0;
  }
  add(dt: number, values: Record<string, number>) {
    if (this.done || dt <= 0 || !Number.isFinite(dt)) return;
    this.elapsed += dt;
    this.ms.push(dt);
    this.frames++;
    for (const [k, v] of Object.entries(values))
      this.sums[k] = (this.sums[k] ?? 0) + v;
  }
  mean(k: string) {
    return (this.sums[k] ?? 0) / Math.max(1, this.frames);
  }
}

// Downscale only when measured GPU work explains the slow frame.
export function gpuBound(samples: number, ms: number, fps: number) {
  return (
    samples >= 5 &&
    fps > 0 &&
    Number.isFinite(ms) &&
    ms >= Math.max(20, 750 / fps)
  );
}
