import { elements, fits, unlock } from "./runes";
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
  ["裂地重擊", "1H_Melee_Attack_Chop", 14, 1.65, 0.55, 73, 3],
  ["穿魂長矛", "Spellcast_Shoot", 12, 1, 0.26, 42, 13],
  ["暮影箭雨", "Spellcast_Raise", 23, 2.6, 0.48, 28, 8],
  ["灰燼結界", "Spellcast_Long", 24, 5, 0.38, 17, 7],
  ["冰封符印", "Spellcast_Raise", 21, 3.6, 0.32, 15, 7],
  ["幽魂召喚", "Spellcast_Long", 28, 6, 0.53, 28, 9],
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
  ["重甲守衛", 119, 1.05, 2.4, 22, 1.24],
  ["狂襲獸", 57, 3, 5, 13, 0.53],
  ["腐敗法師", 59, 1.25, 7, 12, 0.95],
  ["盾衛", 91, 1.55, 2, 15, 0.81],
  ["幽魂刺客", 54, 3.1, 3.6, 16, 0.56],
  ["裂界召喚者", 72, 1.4, 6, 10, 1.18],
] as [string, number, number, number, number, number][];
export const spawn = (kind: number, x: number, z: number, elite = -1) => ({
  kind,
  elite,
  home: point(x, z),
  state: "巡邏",
  alert: false,
  retreat: 0,
  freeze: 0,
  frost: 0,
  child: false,
  burn: null as null | { cast: Cast; left: number; tick: number },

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
  bar: [0, 1, 2, 3, 4, 5],
  sockets: skills.map(() => [] as number[]),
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
  if (d.bar === undefined && d.sockets === undefined)
    Object.assign(d, { bar: fresh().bar, sockets: fresh().sockets });
  if (
    !Array.isArray(d.bar) ||
    d.bar.length !== 6 ||
    new Set(d.bar).size !== 6 ||
    !d.bar.every((i: number) => valid(i, 12)) ||
    !Array.isArray(d.sockets) ||
    d.sockets.length !== 12 ||
    !d.sockets.every(
      (rs: number[], i: number) =>
        Array.isArray(rs) &&
        rs.length <= 2 &&
        new Set(rs).size === rs.length &&
        rs.every((r) => valid(r, 12) && fits(i, r) && d.level >= unlock(r)),
    )
  )
    throw Error("符文存檔異常");
  return d as ReturnType<typeof fresh>;
}
type Cast = {
  id: number;
  rs: number[];
  area: number;
  power: number;
  time: number;
  wind: number;
  price: number;
  cool: number;
};
type Shot = P & {
  a: number;
  left: number;
  cast: Cast;
  used: Set<Enemy>;
  limit: number;
  fork: boolean;
};
type Field = P & {
  cast: Cast;
  radius: number;
  left: number;
  next: number;
  serial: number;
};
type Spirit = P & {
  cast: Cast;
  left: number;
  cd: number;
  a: number;
  strike: number;
};
type Hit = {
  source: P;
  owner: Game | Enemy;
  target: Enemy | Game;
  element: string;
  skill: number;
  critical: boolean;
  resist: number;
  amount: number;
  kill: boolean;
  proc: boolean;
};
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
  shots: Shot[] = [];
  fields: Field[] = [];
  spirits: Spirit[] = [];
  hazards: (P & {
    owner: Enemy;
    left: number;
    tick: number;
    radius: number;
  })[] = [];
  chill = 0;
  clock = 0;
  current!: Cast;
  onDamage?: (event: Hit) => void;
  grid = new Map<number, Enemy[]>();
  private buckets: Enemy[][] = [];
  private recell() {
    for (const bucket of this.grid.values()) {
      bucket.length = 0;
      this.buckets.push(bucket);
    }
    this.grid.clear();
    for (const m of this.mobs) {
      const k = Math.floor(m.x) + Math.floor(m.z) * 100;
      if (!this.grid.has(k)) this.grid.set(k, this.buckets.pop() ?? []);
      this.grid.get(k)!.push(m);
    }
  }
  private near(p: P, r: number) {
    const list: Enemy[] = [];
    for (let x = Math.floor(p.x - r); x <= p.x + r; x++)
      for (let z = Math.floor(p.z - r); z <= p.z + r; z++) {
        const bucket = this.grid.get(x + z * 100);
        if (bucket)
          for (const m of bucket) if (m.hp > 0 && dist(m, p) < r) list.push(m);
      }
    return list;
  }
  slot(i: number, id: number) {
    if (!Number.isInteger(i) || i < 0 || i >= 6 || !skills[id]) return false;
    const bar = this.data.bar,
      old = bar.indexOf(id);
    if (old >= 0) bar[old] = bar[i];
    bar[i] = id;
    this.save();
    return true;
  }
  bind(id: number, rs: number[]) {
    if (
      !skills[id] ||
      rs.length > 2 ||
      new Set(rs).size !== rs.length ||
      rs.some((r) => !fits(id, r) || unlock(r) > this.data.level)
    )
      return false;
    this.data.sockets[id] = [...rs];
    this.save();
    return true;
  }
  spec(id: number): Cast {
    const rs = this.data.sockets[id],
      has = (r: number) => rs.includes(r),
      fast = has(6) ? 0.75 : 1,
      s = skills[id];
    return {
      id,
      rs,
      area: (has(4) ? 1.35 : 1) * (has(5) ? 0.75 : 1),
      power: (has(5) ? 1.5 : 1) * (has(0) ? 0.78 : 1),
      time: has(7) ? 1.5 : 1,
      wind: s[4] * fast,
      price: (s[2] + rs.length * 2) * Math.max(0.5, 1 - this.stats[17] / 100),
      cool: s[3] * fast * Math.max(0.5, 1 - this.stats[16] / 100),
    };
  }
  expedition(elite = true) {
    if (this.clock > 0 && this.p.z > -1) return false;
    this.mobs = [
      [4, -2, 2],
      [5, 2, 4],
      [6, 0, 7],
      [7, -1, 11],
      [8, 1, 15],
      [9, 0, 19],
      [1, -4, 23],
      [0, 4, 23],
      [3, 0, 28],
    ].map(([k, x, z], i) => spawn(k, x, z, elite && i < 6 ? i : -1));
    return true;
  }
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
    this.fx.push({ id, p: point(p.x, p.z), to: point(to.x, to.z), a, value });
  }
  cast(id: number, direction?: number, distance = 5) {
    if (!skills[id]) return false;
    const spec = this.spec(id),
      { price, wind } = spec;
    if (this.hp <= 0 || this.action >= 0 || this.cd[id] > 0 || this.mp < price)
      return false;
    let t: Enemy | undefined,
      nearest = 10;
    for (const m of this.mobs) {
      const range = dist(m, this.p);
      if (range < nearest) {
        nearest = range;
        t = m;
      }
    }
    this.a = direction ?? (id !== 5 && t ? angle(this.p, t) : this.a);
    this.aim = step(
      this.p,
      this.a,
      Math.min(
        skills[id][6],
        t && direction === undefined
          ? dist(t, this.p)
          : id >= 8 && id <= 10
            ? Math.max(0.5, distance)
            : 5,
      ),
    );
    this.mp -= price;
    this.current = spec;
    this.cd[id] = spec.cool;
    this.action = id;
    this.elapsed = 0;
    this.duration =
      wind + (id === 4 ? 0.36 : 0.21) * (spec.rs.includes(6) ? 0.75 : 1);
    return true;
  }
  random = Math.random;
  private launch(c: Cast, p: P, a: number, parent?: Enemy) {
    if (this.shots.length >= 64) return;
    this.shots.push({
      x: p.x,
      z: p.z,
      a,
      cast: c,
      left: parent ? 6 : skills[c.id][6],
      limit: (c.id === 7 ? 4 : 1) + (c.rs.includes(1) ? 3 : 0),
      fork: !!parent,
      used: new Set(parent ? [parent] : []),
    });
  }
  private advance(dt: number) {
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i],
        c = s.cast;
      for (let d = Math.min(dt * 16, s.left); d > 0 && s.left > 0; d -= 0.4) {
        const by = Math.min(d, 0.4);
        this.move(s, s.a, by);
        s.left -= by;
        for (const m of this.near(s, 0.85)) {
          if (s.used.has(m)) continue;
          s.used.add(m);
          this.emit(c.id === 2 ? 2 : 18, s, m, s.a);
          this.damage(m, c, s.fork ? 0.6 : 1, step(s, s.a, -1));
          if (!s.fork && s.used.size === 1 && c.rs.includes(2))
            for (const off of [-0.48, 0.48]) this.launch(c, s, s.a + off, m);
          if (--s.limit <= 0) {
            s.left = 0;
            break;
          }
        }
      }
      if (s.left <= 0) this.shots.splice(i, 1);
    }
    for (let i = this.fields.length - 1; i >= 0; i--) {
      const f = this.fields[i],
        c = f.cast;
      if (f.next <= 1e-7 && f.left > 1e-7) {
        const j = f.serial++;
        if (c.id === 8) {
          const n = c.rs.includes(0) ? 9 : 7;
          const at = step(f, j * 2.39996, f.radius * Math.sqrt(j / n));
          this.emit(19, at, at, 1.15 * c.area);
          for (const m of this.near(at, 1.15 * c.area))
            this.damage(m, c, 1, at);
          f.next += 0.85 / n;
        } else {
          this.emit(c.id === 9 ? 20 : 21, f, f, f.radius);
          for (const m of this.near(f, f.radius)) this.damage(m, c, 1, f);
          f.next += 0.5;
        }
      }
      f.next -= dt;
      f.left -= dt;
      if (f.left <= 1e-7) {
        if (c.id === 10) {
          this.emit(22, f, f, f.radius);
          for (const m of this.near(f, f.radius)) this.damage(m, c, 3, f);
        }
        this.fields.splice(i, 1);
      }
    }
    for (let i = this.spirits.length - 1; i >= 0; i--) {
      const s = this.spirits[i];
      s.left -= dt;
      s.cd -= dt;
      s.strike -= dt;
      if (s.left <= 0) {
        this.spirits.splice(i, 1);
        continue;
      }
      let enemy: Enemy | undefined,
        range = 9;
      for (const m of this.mobs) {
        const d = dist(s, m);
        if (d < range) {
          enemy = m;
          range = d;
        }
      }
      const dest = enemy ?? this.p;
      s.a = angle(s, dest);
      if (dist(s, dest) > (enemy ? 2.7 : 1.1)) this.move(s, s.a, dt * 6);
      else if (enemy && s.cd <= 0) {
        s.cd = 0.8;
        s.strike = 0.31;
        this.emit(23, s, enemy);
        this.damage(enemy, s.cast, 1, s);
      }
    }
    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const m = this.mobs[i],
        b = m.burn;
      if (!b) continue;
      b.tick -= dt;
      b.left -= dt;
      if (b.tick <= 1e-7) {
        b.tick += 1;
        this.emit(24, m);
        this.damage(m, b.cast, 0.25, this.p, true);
      }
      if (b.left <= 1e-7) m.burn = null;
    }
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      h.tick -= dt;
      h.left -= dt;
      if (h.tick <= 0) {
        h.tick += 0.6;
        this.hurt(h.owner, h, h.radius, 7);
      }
      if (h.left <= 0) this.hazards.splice(i, 1);
    }
  }
  private hurt(m: Enemy, at: P, r: number, power: number) {
    if (!this.hp || this.immune > 0 || dist(this.p, at) >= r) return;
    const resist = this.stats[3] / (50 + this.stats[3]),
      v = Math.ceil(power * (1 - resist));
    this.hp = Math.max(0, this.hp - v);
    this.hit = 0.2;
    this.immune = 0.25;
    if (m.elite === 3) this.chill = 2;
    this.emit(9, this.p, this.p, 0, v);
    this.onDamage?.({
      source: m,
      owner: m,
      target: this,
      element:
        ({ 2: "火", 3: "冰", 4: "雷" } as Record<number, string>)[m.elite] ??
        (m.kind === 6 ? "腐敗" : "物理"),
      skill: -1,
      critical: false,
      resist,
      amount: v,
      kill: !this.hp,
      proc: false,
    });
  }
  private damage(
    m: Enemy,
    c: Cast,
    factor = 1,
    source: P = this.p,
    proc = false,
  ) {
    if (m.hp <= 0 || this.hp <= 0) return;
    const { id, rs } = c,
      s = this.stats,
      element = elements[id];
    const critical = this.random() < 0.06 + s[7] / 100;
    const resist =
      (m.kind === 7
        ? Math.cos(m.a - angle(m, source)) > 0.42
          ? 0.72
          : -0.35
        : m.kind === 4
          ? 0.35
          : 0) + (m.elite === 1 ? 0.18 : 0);
    const v = Math.max(
      1,
      Math.round(
        (skills[id][5] + s[0] + this.data.level * 2) *
          (id < 6 ? 1 + s[10 + id] / 50 : 1) *
          (critical ? 1.5 + s[8] / 50 : 1) *
          (m.hp < types[m.kind][1] * 0.3 ? 1 + s[19] / 50 : 1) *
          factor *
          c.power *
          (1 - resist),
      ),
    );
    m.hp -= v;
    m.hit = 0.14;
    m.alert = true;
    this.emit(8, m, m, 0, v);
    this.hp = Math.min(
      this.max,
      this.hp + (v * (s[9] + (rs.includes(10) ? 6 : 0))) / 100,
    );
    this.onDamage?.({
      source,
      owner: this,
      target: m,
      skill: id,
      element,
      critical,
      resist,
      amount: v,
      kill: m.hp <= 0,
      proc,
    });
    if (!proc) {
      if (element === "冰") {
        const shatter = m.slow > 0 && rs.includes(9);
        m.slow = 2;
        if (id === 10 && ++m.frost >= 3) {
          m.freeze = m.kind === 3 ? 0.18 : 0.8;
          m.frost = 0;
        }
        if (shatter) {
          this.emit(2, m);
          for (const n of this.near(m, 2))
            if (n !== m) this.damage(n, c, 0.45, m, true);
        }
      }
      if (rs.includes(8))
        m.burn = { cast: c, left: 3, tick: m.burn?.tick ?? 1 };
    }
    if (m.hp > 0) return;
    m.state = "死亡";
    this.mobs.splice(this.mobs.indexOf(m), 1);
    if (rs.includes(10)) this.hp = Math.min(this.max, this.hp + 3);
    if (m.child) return;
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
  private impact(id: number) {
    const c = this.current,
      area = c.area;
    if (id >= 6) this.emit(id + 5, this.p, this.aim, this.a);
    if (id === 6) {
      const center = step(this.p, this.a, 1.7);
      this.emit(17, center, center, 3 * area);
      for (const m of this.near(center, 3 * area)) this.damage(m, c);
      return;
    }
    if (id === 2 || id === 7) {
      for (const offset of c.rs.includes(0) ? [0, -0.24, 0.24] : [0])
        this.launch(c, this.p, this.a + offset);
      return;
    }
    if (id >= 8 && id <= 10) {
      this.fields.push({
        ...this.aim,
        cast: c,
        radius: [3, 2.8, 2.6][id - 8] * area,
        left: id === 8 ? 0.85 : (id === 9 ? 4 : 2) * c.time,
        next: 0,
        serial: 0,
      });
      return;
    }
    if (id === 11) {
      for (let i = 0; i < (c.rs.includes(11) ? 2 : 1); i++) {
        if (this.spirits.length >= 4) this.spirits.shift();
        this.spirits.push({
          ...step(this.p, this.a + (i ? -1 : 1), 0.7),
          a: this.a,
          cast: c,
          left: 9 * c.time,
          cd: 0,
          strike: 0,
        });
      }
      return;
    }
    const p = this.p,
      a = this.a;
    if (id === 0) {
      this.emit(0, p, p, a);
      for (const m of [...this.mobs])
        if (dist(m, p) < 2.9 * area && Math.cos(angle(p, m) - a) > 0.12)
          this.damage(m, c);
    } else if (id === 1) {
      this.emit(1, this.aim);
      for (const m of [...this.mobs])
        if (dist(m, this.aim) < 3 * area) this.damage(m, c);
    } else if (id === 3) {
      let from = p;
      const used = new Set<Enemy>();
      for (let i = 0; i < (c.rs.includes(3) ? 8 : 5); i++) {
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
        this.damage(target, c, 1, from);
        from = target;
      }
    } else if (id === 4) {
      this.emit(4, p);
      for (const m of [...this.mobs])
        if (dist(m, p) < 3.5 * area) this.damage(m, c);
    } else {
      const old = { ...p },
        hit = new Set<Enemy>();
      for (let i = 0; i < 22; i++) {
        this.move(p, a, 0.2);
        for (const m of this.mobs) if (dist(m, p) < 1.15 * area) hit.add(m);
      }
      for (const m of hit) this.damage(m, c);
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
    this.clock += dt;
    this.chill -= dt;
    for (let i = 0; i < this.cd.length; i++)
      this.cd[i] = Math.max(0, this.cd[i] - dt);
    this.recell();
    const id = this.action;
    if (id >= 0) {
      const wind = this.current.wind,
        old = this.elapsed;
      this.elapsed += dt;
      if (old < wind && this.elapsed >= wind) this.impact(id);
      if (this.elapsed >= this.duration) this.action = -1;
    } else if (input.x || input.z) {
      this.a = angle(PZERO, input);
      this.move(
        this.p,
        this.a,
        dt *
          (this.chill > 0 ? 0.6 : 1) *
          (5 + this.stats[4] * 0.06) *
          Math.min(1, dist(PZERO, input)),
      );
    }
    this.advance(dt);
    if (t) {
      const now = t.now();
      t.combat += now - stamp;
      stamp = now;
    }
    let calls = 0;
    for (const m of this.mobs) if (m.wind > 0 && m.kind >= 4) calls++;
    for (const m of this.mobs) {
      m.hit -= dt;
      m.cd -= dt;
      m.slow -= dt;
      m.freeze -= dt;
      m.retreat -= dt;
      if (m.slow <= 0) m.frost = 0;
      const [, full, speed, reach, power, delay] = types[m.kind],
        boss = m.kind === 3,
        rage = boss && m.hp <= full / 2,
        d = dist(this.p, m);
      const stride =
        dt *
        speed *
        (rage ? 1.5 : 1) *
        (m.slow > 0 ? 0.38 : 1) *
        (m.elite === 0 ? 1.45 : 1);
      if (m.freeze > 0) {
        m.state = "凍結";
        continue;
      }
      if (m.wind > 0) {
        m.wind -= dt;
        if (m.wind <= 0) {
          this.emit(6, m.target, m.target, m.radius);
          if (m.kind === 5 || m.kind === 8) {
            const len = dist(m, m.target);
            for (let i = 0; i < Math.ceil(len / 0.15); i++)
              this.move(
                m,
                angle(m, m.target),
                Math.min(0.15, dist(m, m.target)),
              );
            m.retreat = 0.78;
          }
          this.hurt(m, m.target, m.radius, power * (rage ? 1.35 : 1));
          if (m.kind === 6 || m.elite === 2)
            this.hazards.push({
              ...m.target,
              owner: m,
              radius: m.radius,
              left: m.elite === 2 ? 3.6 : 2.5,
              tick: 0.55,
            });
          if (m.elite === 4) {
            this.emit(3, m, m.target);
            this.hazards.push({
              ...m.target,
              owner: m,
              radius: m.radius,
              left: 0.59,
              tick: 0.48,
            });
          }
          if (
            (m.kind === 9 || m.elite === 5) &&
            this.mobs.filter((n) => n.child).length < 4
          ) {
            const add = spawn(0, m.x, m.z);
            add.child = true;
            add.hp = m.elite === 5 ? 34 : 22;
            add.cd = 0.7;
            this.mobs.push(add);
          }
          m.cd = rage ? 0.48 : m.kind === 9 ? 3 : m.elite === 0 ? 0.77 : 1.25;
        }
        continue;
      }
      if (d > (boss ? 10 : 8) && (!m.alert || d > 11)) {
        m.alert = false;
        m.state = "巡邏";
        if (m.kind >= 4) {
          const goal = step(m.home, Math.floor(this.clock / 3) + m.kind, 1);
          if (dist(m, goal) > 0.1) {
            m.a = angle(m, goal);
            this.move(m, m.a, stride * 0.3);
          }
        }
        continue;
      }
      if (!m.alert && m.kind >= 4 && d > reach) {
        m.alert = true;
        m.state = "警戒";
        m.cd = 0.24;
        continue;
      }
      m.alert = true;
      m.a = angle(m, this.p);
      if (m.hit > 0 && m.kind >= 4) m.state = "受擊";
      else if (
        m.retreat > 0 ||
        ((m.kind === 6 || m.kind === 9) && d < 3 && m.cd > 0)
      ) {
        m.state = "退避";
        this.move(m, m.a, -stride);
      } else if (
        d <= reach + (rage ? 3 : 0) &&
        m.cd <= 0 &&
        (m.kind < 4 || calls < 3)
      ) {
        if (m.kind >= 4) calls++;
        const slam = boss && m.turn++ % 2 === 0 && d < 3.5;
        m.state = [2, 6, 9].includes(m.kind) ? "施法" : "攻擊";
        m.target = slam ? point(m.x, m.z) : { ...this.p };
        m.radius = slam
          ? 3.9
          : boss
            ? 2.1
            : m.elite === 4
              ? 2.25
              : [2, 4, 6, 9].includes(m.kind)
                ? 1.5
                : 1.1;
        m.wind = delay * (rage ? 0.68 : 1);
      } else if (m.kind === 8 && d > 2) {
        m.state = "繞行";
        this.move(m, m.a + 1.02, stride);
      } else if (d > reach * 0.77) {
        m.state = "追擊";
        this.move(m, m.a, stride);
      } else m.state = "警戒";
      if (t) {
        const now = t.now();
        t.ai += now - stamp;
        stamp = now;
      }
      const key = Math.floor(m.x) + Math.floor(m.z) * 100;
      for (const offset of offsets) {
        const bucket = this.grid.get(key + offset);
        if (bucket)
          for (const n of bucket)
            if (n.hp > 0 && n !== m && dist(n, m) < 0.92)
              this.move(m, angle(n, m), dt * 1.6);
      }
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
const offsets = [-101, -100, -99, -1, 0, 1, 99, 100, 101];
