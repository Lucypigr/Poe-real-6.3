import { Game, spawn, point, roll } from "./game";
export const tiers = ["低", "中", "高", "極高"];
export function config(p: URLSearchParams) {
  const n = Number(p.get("stress")),
    q = Number(p.get("q") ?? 1);
  const mode = p.get("scene") ?? "";
  const extra = ["barrage", "summon", "cascade", "treasure"].includes(mode);
  return {
    ...(extra ? { mode } : {}),
    count: extra ? 100 : [20, 50, 100].includes(n) ? n : 20,
    q: tiers[q] ? q : 1,
    api: ["gpu", "gl"].includes(p.get("api")!) ? p.get("api")! : "auto",
    seconds: p.get("seconds") === "600" ? 600 : 60,
    battle: extra || p.get("scene") === "battle",
    adaptive: p.get("scale") === "auto",
  };
}
export function initialScale(q: number, width: number, height: number) {
  return Math.max(
    [1.45, 1.18, 1, 0.83][q],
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
      Math.max(min, 1.85),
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
    if (this.elapsed === 0)
      g.random = () =>
        (this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0) /
        4294967296;
    if (this.elapsed === 0 && this.mode) {
      if (this.mode === "barrage") {
        g.data.sockets[7] = [0, 2];
        g.data.sockets[2] = [0, 1];
      }
      if (this.mode === "summon") g.data.sockets[11] = [11, 7];
      if (this.mode === "cascade") {
        g.data.sockets[9] = [8, 4];
        g.data.sockets[3] = [3, 6];
      }
    }
    this.elapsed += dt;
    if (g.action < 0) {
      const ids =
        this.mode === "barrage"
          ? [7, 2, 8]
          : this.mode === "summon"
            ? [11, 0, 3]
            : this.mode === "cascade"
              ? [9, 3, 10, 1]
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
      if (this.mode !== "treasure") g.loot.length = 0;
      g.data.level = 1;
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
