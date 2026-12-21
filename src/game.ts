export type P = { x: number; z: number };
export const point = (x = 0, z = 0) => ({ x, z }),
  dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z);
export function step(p: P, a: number, r: number) {
  return point(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r);
}
export const angle = (p: P, t: P) => Math.atan2(t.x - p.x, t.z - p.z);
export const skills = [
  ["裂刃", "1H_Melee_Attack_Slice_Horizontal", 0, 0.44, 0.18, 25, 2.9],
  ["焚葬", "Spellcast_Raise", 20, 2, 0.34, 56, 7],
  ["霜槍", "Spellcast_Shoot", 10, 0.86, 0.22, 38, 11],
  ["雷鏈", "Spellcast_Long", 22, 2.6, 0.42, 47, 8],
  ["迴鋒", "2H_Melee_Attack_Spin", 16, 1.7, 0.29, 49, 3.5],
  ["影躍", "Dodge_Forward", 8, 1.35, 0.07, 22, 4.4],
] as [string, string, number, number, number, number, number][];
export const bases = [
  "夜誓劍",
  "斷罪斧",
  "燼鐮",
  "殉道甲",
  "灰羽衣",
  "墓衛鎧",
  "荒途靴",
  "輕羽靴",
  "夜行靴",
  "殘月戒",
  "燭骨戒",
  "血珀戒",
];
export const mods = [
  "威力",
  "生命",
  "靈力",
  "護甲",
  "迅捷",
  "回靈",
  "再生",
  "暴率",
  "暴傷",
  "吸血",
  "斬擊",
  "焚葬",
  "霜槍",
  "連鎖",
  "旋風",
  "突進",
  "冷卻",
  "節能",
  "歷練",
  "處決",
];
export const rarity = ["凡品", "魔印", "稀有", "傳奇"],
  colors = ["#d9d5c9", "#71caff", "#ffcf63", "#ff8645"];
export type Item = { base: number; tier: number; props: number[][] };
export function roll(rng = Math.random, boss = false): Item {
  const base = Math.floor(rng() * 12),
    v = rng(),
    tier = boss ? 3 : v < 0.38 ? 0 : v < 0.74 ? 1 : v < 0.96 ? 2 : 3;
  const pool = mods.map((_, i) => i);
  const props = [
    [[0, 1, 4, 2][Math.floor(base / 3)], 4 + (base % 3) * 2 + tier * 2],
  ];
  for (let i = 0; i < tier; i++)
    props.push([
      pool.splice(Math.floor(rng() * pool.length), 1)[0],
      3 + Math.floor(rng() * 8),
    ]);
  return { base, tier, props };
}
export const map = {
  end: 34,
  width: (z: number) => (z > 8 && z < 18 ? 3.6 : 8),
  height: (z: number) => Math.min(1.2, Math.max(0, (z - 12) * 0.3)),
};
export const types = [
  ["朽骨", 48, 1.75, 1.6, 9, 0.7],
  ["剝影者", 66, 2.65, 2, 14, 0.54],
  ["咒葬師", 60, 1.1, 6, 16, 1],
  ["沉鐘之王", 520, 1.62, 3, 27, 1.1],
] as [string, number, number, number, number, number][];
export const spawn = (kind: number, x: number, z: number) => ({
  kind,
  x,
  z,
  hp: types[kind][1],
  a: Math.PI,
  cd: 0,
  wind: 0,
  slow: 0,
  hit: 0,
  target: point(),
  radius: 0,
  turn: 0,
});
export type Enemy = ReturnType<typeof spawn>;
export type FX = { id: number; p: P; to: P; a: number; value?: number };
export const fresh = () => ({
  version: 1,
  level: 1,
  xp: 0,
  bag: [] as Item[],
  gear: Array<Item | null>(4).fill(null),
  wins: 0,
});
export function restore(raw: string) {
  const d = JSON.parse(raw);
  const valid = (v: number, n = 1e6) => Number.isInteger(v) && v >= 0 && v < n;
  const item = (i: Item) =>
    i &&
    valid(i.base, 12) &&
    valid(i.tier, 4) &&
    Array.isArray(i.props) &&
    i.props.length === i.tier + 1 &&
    i.props.every(
      (p) => Array.isArray(p) && valid(p[0], 20) && valid(p[1], 30),
    );
  if (
    d?.version !== 1 ||
    !valid(d.level) ||
    !d.level ||
    !valid(d.xp) ||
    !valid(d.wins) ||
    !Array.isArray(d.bag) ||
    !d.bag.every(item) ||
    !Array.isArray(d.gear) ||
    d.gear.length !== 4 ||
    !d.gear.every(
      (i: Item | null, k: number) =>
        i === null || (item(i) && Math.floor(i.base / 3) === k),
    )
  )
    throw Error("存檔格式不支援");
  return d as ReturnType<typeof fresh>;
}
export class Game {
  p = point(0, -3);
  a = 0;
  hp = 140;
  mp = 100;
  hit = 0;
  immune = 0;
  won = false;
  mobs: Enemy[] = [];
  loot: (P & { item: Item })[] = [];
  fx: FX[] = [];
  cd = skills.map(() => 0);
  action = -1;
  elapsed = 0;
  aim = point();
  duration = 0;
  shots: (P & { a: number; left: number })[] = [];
  stats = mods.map(() => 0);
  get max() {
    return 120 + this.data.level * 20 + this.stats[1] * 3;
  }
  get mana() {
    return 100 + this.stats[2] * 2;
  }
  get need() {
    return 60 + 20 * this.data.level;
  }
  constructor(
    public data = fresh(),
    public save = () => {},
    count = 0,
  ) {
    this.recalc();
    this.hp = this.max;
    this.mp = this.mana;
    this.mobs = count
      ? Array.from({ length: count }, (_, i) =>
          spawn(i % 3, (i % 10) * 1.45 - 6.5, Math.floor(i / 10) * 1.25 - 5),
        )
      : [
          [0, -2, 2],
          [0, 2, 3],
          [2, 0, 6],
          [1, -1, 10],
          [0, 2, 13],
          [2, 0, 17],
          [1, -4, 21],
          [0, 4, 21],
          [3, 0, 28],
        ].map(([k, x, z]) => spawn(k, x, z));
  }
  recalc() {
    this.stats.fill(0);
    for (const i of this.data.gear)
      if (i) for (const [k, v] of i.props) this.stats[k] += v;
    this.hp = Math.min(this.max, this.hp);
    this.mp = Math.min(this.mana, this.mp);
  }
  equip(i: number) {
    const b = this.data.bag,
      it = b[i];
    if (!it) return;
    const slot = Math.floor(it.base / 3),
      old = this.data.gear[slot];
    this.data.gear[slot] = it;
    b.splice(i, 1);
    if (old) b.push(old);
    this.recalc();
    this.save();
  }
  pickup() {
    const i = this.loot.findIndex((l) => dist(l, this.p) < 2.6);
    if (i < 0) return;
    const item = this.loot.splice(i, 1)[0].item;
    this.data.bag.push(item);
    this.save();
    return item;
  }
  move(p: P, a: number, r: number) {
    const q = step(p, a, r),
      z = Math.max(-7, Math.min(map.end, q.z));
    if (Math.abs(q.x) <= map.width(z)) p.z = z;
    p.x = Math.max(-map.width(p.z), Math.min(map.width(p.z), q.x));
  }
  emit(id: number, p: P, to = p, a = this.a, value?: number) {
    this.fx.push({ id, p: { ...p }, to: { ...to }, a, value });
  }
  cast(id: number, direction?: number) {
    const [, , cost, cd, wind] = skills[id],
      price = cost * Math.max(0.5, 1 - this.stats[17] / 100);
    if (this.hp <= 0 || this.action >= 0 || this.cd[id] > 0 || this.mp < price)
      return false;
    const t = this.mobs
      .filter((m) => dist(m, this.p) < 10)
      .sort((a, b) => dist(a, this.p) - dist(b, this.p))[0];
    this.a = direction ?? (id !== 5 && t ? angle(this.p, t) : this.a);
    this.aim = step(
      this.p,
      this.a,
      Math.min(
        skills[id][6],
        t && direction === undefined ? dist(t, this.p) : 5,
      ),
    );
    this.mp -= price;
    this.cd[id] = cd * Math.max(0.5, 1 - this.stats[16] / 100);
    this.action = id;
    this.elapsed = 0;
    this.duration = wind + (id === 4 ? 0.36 : 0.21);
    return true;
  }
  random = Math.random;
  damage(m: Enemy, id: number) {
    const s = this.stats;
    const v = Math.round(
      (skills[id][5] + s[0] + this.data.level * 2) *
        (1 + s[10 + id] / 50) *
        (this.random() < 0.06 + s[7] / 100 ? 1.5 + s[8] / 50 : 1) *
        (m.hp < types[m.kind][1] * 0.3 ? 1 + s[19] / 50 : 1),
    );
    m.hp -= v;
    m.hit = 0.14;
    this.emit(8, m, m, 0, v);
    this.hp = Math.min(this.max, this.hp + (v * s[9]) / 100);
    if (m.hp > 0) return;
    this.mobs.splice(this.mobs.indexOf(m), 1);
    this.loot.push({
      ...point(m.x, m.z),
      item: roll(this.random, m.kind === 3),
    });
    this.data.xp += Math.round((m.kind === 3 ? 150 : 35) * (1 + s[18] / 100));
    while (this.data.xp >= this.need) {
      this.data.xp -= this.need;
      this.data.level++;
      this.hp = this.max;
      this.emit(7, this.p);
    }
    if (m.kind === 3) {
      this.won = true;
      this.data.wins++;
    }
    this.save();
  }
  impact(id: number) {
    const p = this.p,
      a = this.a;
    if (id === 0) {
      this.emit(0, p, p, a);
      for (const m of [...this.mobs])
        if (dist(m, p) < 2.9 && Math.cos(angle(p, m) - a) > 0.12)
          this.damage(m, id);
    } else if (id === 1) {
      this.emit(1, this.aim);
      for (const m of [...this.mobs])
        if (dist(m, this.aim) < 3) this.damage(m, id);
    } else if (id === 2) this.shots.push({ ...p, a, left: 11 });
    else if (id === 3) {
      let from = p;
      const used = new Set<Enemy>();
      for (let i = 0; i < 5; i++) {
        const target = this.mobs
          .filter(
            (m) =>
              !used.has(m) &&
              dist(m, from) < (i ? 5 : 8) &&
              (i || Math.cos(a - angle(from, m)) > 0.4),
          )
          .sort((u, v) => dist(u, from) - dist(v, from))[0];
        if (!target) {
          if (!i) this.emit(3, p, this.aim);
          break;
        }
        used.add(target);
        this.emit(3, from, target);
        this.damage(target, id);
        from = target;
      }
    } else if (id === 4) {
      this.emit(4, p);
      for (const m of [...this.mobs]) if (dist(m, p) < 3.5) this.damage(m, id);
    } else {
      const old = { ...p },
        hit = new Set<Enemy>();
      for (let i = 0; i < 22; i++) {
        this.move(p, a, 0.2);
        for (const m of this.mobs) if (dist(m, p) < 1.15) hit.add(m);
      }
      for (const m of hit) this.damage(m, id);
      this.immune = 0.45;
      this.emit(5, old, p);
    }
  }
  // Inject a monotonic clock only during profiling. No engine or DOM dependency.
  trace?: { now: () => number; combat: number; ai: number; collision: number };
  tick(dt: number, input = PZERO) {
    const t = this.trace;
    let stamp = t?.now() ?? 0;
    if (this.hp <= 0) return;
    this.mp = Math.min(this.mana, this.mp + dt * (9 + this.stats[5]));
    this.hp = Math.min(this.max, this.hp + dt * this.stats[6] * 0.25);
    this.immune -= dt;
    this.hit -= dt;
    this.cd = this.cd.map((v) => Math.max(0, v - dt));
    const id = this.action;
    if (id >= 0) {
      const wind = skills[id][4],
        old = this.elapsed;
      this.elapsed += dt;
      if (old < wind && this.elapsed >= wind) this.impact(id);
      if (this.elapsed >= this.duration) this.action = -1;
    } else if (input.x || input.z) {
      this.a = angle(PZERO, input);
      this.move(
        this.p,
        this.a,
        dt * (5 + this.stats[4] * 0.06) * Math.min(1, dist(PZERO, input)),
      );
    }
    for (const s of [...this.shots]) {
      this.move(s, s.a, dt * 16);
      s.left -= dt * 16;
      const m = this.mobs.find((m) => dist(m, s) < 0.85);
      if (m) {
        m.slow = 2;
        this.emit(2, s);
        this.damage(m, 2);
      }
      if (m || s.left <= 0) this.shots.splice(this.shots.indexOf(s), 1);
    }
    if (t) {
      const now = t.now();
      t.combat += now - stamp;
      stamp = now;
    }
    const grid = new Map<number, Enemy[]>();
    for (const m of this.mobs) {
      m.hit -= dt;
      m.cd -= dt;
      m.slow -= dt;
      const [, full, speed, reach, power, delay] = types[m.kind],
        boss = m.kind === 3,
        rage = boss && m.hp <= full / 2;
      const d = dist(this.p, m);
      if (m.wind > 0) {
        m.wind -= dt;
        if (m.wind <= 0) {
          this.emit(6, m.target, m.target, m.radius);
          if (dist(this.p, m.target) < m.radius && this.immune <= 0) {
            const v = Math.ceil(
              (power * (rage ? 1.35 : 1) * 50) / (50 + this.stats[3]),
            );
            this.hp = Math.max(0, this.hp - v);
            this.hit = 0.2;
            this.immune = 0.25;
            this.emit(9, this.p, this.p, 0, v);
          }
          m.cd = rage ? 0.48 : 1.25;
        }
        continue;
      }
      if (d > (boss ? 10 : 8)) continue;
      m.a = angle(m, this.p);
      if (d <= reach + (rage ? 3 : 0) && m.cd <= 0) {
        const slam = boss && m.turn++ % 2 === 0 && d < 3.5;
        m.target = slam ? point(m.x, m.z) : { ...this.p };
        m.radius = slam ? 3.9 : boss ? 2.1 : m.kind === 2 ? 1.5 : 1.1;
        m.wind = delay * (rage ? 0.68 : 1);
      } else if (d > reach * 0.77)
        this.move(
          m,
          m.a,
          dt * speed * (rage ? 1.5 : 1) * (m.slow > 0 ? 0.38 : 1),
        );
      if (t) {
        const now = t.now();
        t.ai += now - stamp;
        stamp = now;
      }
      const key = Math.floor(m.x) + Math.floor(m.z) * 100;
      for (const offset of [-101, -100, -99, -1, 0, 1, 99, 100, 101])
        for (const n of grid.get(key + offset) ?? [])
          if (dist(n, m) < 0.92) this.move(m, angle(n, m), dt * 1.6);
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key)!.push(m);
      if (t) {
        const now = t.now();
        t.collision += now - stamp;
        stamp = now;
      }
    }
    if (t) t.ai += t.now() - stamp;
  }
}
const PZERO = point();
