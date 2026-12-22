import {blankAtlas,valid as validRun,here,free,clearLine,waypoint,mount,advanceRoom,spoils} from "./atlas"
import {
  blankStars,
  fee,
  legal,
  node,
  rank,
  readStars,
  type Plan,
} from "./stars";
import {
  bases,
  mods,
  blank,
  migrate,
  validItem,
  slot,
  wear,
  drop,
  reward,
  visible,
  innate,
  typesOf,
  dual,
  need as needLevel,
  type Item,
} from "./arsenal";
export { bases, mods, type Item } from "./arsenal";
import { pages, capacity, learn } from "./grimoire";
import { tags, runes, elements, fits, unlock } from "./runes";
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
  ...pages.map((p) => p.slice(0, 7)),
] as [string, string, number, number, number, number, number][];
export const rarity = ["凡品", "魔印", "稀有", "傳奇"],
  colors = ["#d9d5c9", "#71caff", "#ffcf63", "#ff8645"];
// Preserve the M03 seeded fixture generator for historical benchmark replay.
export function roll(rng = Math.random, boss = false): Item {
  const base = Math.floor(rng() * 12),
    v = rng(),
    tier = boss ? 3 : v < 0.38 ? 0 : v < 0.74 ? 1 : v < 0.96 ? 2 : 3;
  const pool = mods.slice(0, 20).map((_, i) => i);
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
  wounded: false,
  retreat: 0,
  freeze: 0,
  broken: 0,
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
  atlas:blankAtlas(),stars: blankStars(),
  profiles: Array<{ bar: number[]; sockets: number[][] } | null>(3).fill(null),
  bar: [0, 1, 2, 3, 4, 5],
  sockets: skills.map(() => [] as number[]),
  ...blank(),
  version: 1,
  level: 1,
  xp: 0,
  bag: [] as Item[],
  gear: Array<Item | null>(9).fill(null),
  wins: 0,
});
export function restore(raw: string) {
  const d = JSON.parse(raw);
  const valid = (v: number, n = 1e6) => Number.isInteger(v) && v >= 0 && v < n;
  if (
    d?.version !== 1 ||
    !valid(d.level) ||
    !d.level ||
    !valid(d.xp) ||
    !valid(d.wins) ||
    !Array.isArray(d.bag) ||
    !d.bag.every(validItem) ||
    !Array.isArray(d.gear) ||
    ![4, 9].includes(d.gear.length) ||
    !d.gear.every(
      (i: Item | null, k: number) =>
        i === null ||
        (validItem(i) &&
          (slot(i.base) === k || (k === 6 && dual(i.base))) &&
          (!i.level || i.unique != null || needLevel(i.base) <= d.level)),
    )
  )
    throw Error("存檔格式不支援");
  if (d.bar === undefined && d.sockets === undefined)
    Object.assign(d, { bar: fresh().bar, sockets: fresh().sockets });
  if (Array.isArray(d.sockets) && d.sockets.length === 12)
    d.sockets.push(...fresh().sockets.slice(12));
  const invalid = (x: { bar: number[]; sockets: number[][] }) =>
    !Array.isArray(x.bar) ||
    x.bar.length !== 6 ||
    new Set(x.bar).size !== 6 ||
    !x.bar.every(
      (i: number) => valid(i, skills.length) && learn(i) <= d.level,
    ) ||
    !Array.isArray(x.sockets) ||
    x.sockets.length !== skills.length ||
    !x.sockets.every(
      (rs: number[], i: number) =>
        Array.isArray(rs) &&
        (rs.length === 0 || learn(i) <= d.level) &&
        rs.length <= capacity(d.level) &&
        new Set(rs).size === rs.length &&
        rs.every(
          (r) => valid(r, runes.length) && fits(i, r) && d.level >= unlock(r),
        ),
    );
  if (d.profiles === undefined) d.profiles = fresh().profiles;
  if (
    invalid(d) ||
    !Array.isArray(d.profiles) ||
    d.profiles.length !== 3 ||
    d.profiles.some((x: typeof d) => x !== null && invalid(x))
  )
    throw Error("符文存檔異常");
  migrate(d);
 d.atlas??=blankAtlas()
 if(!Number.isInteger(d.atlas.unlocked)||d.atlas.unlocked<1||d.atlas.unlocked>6||d.atlas.run!==null&&!validRun(d.atlas.run))throw Error("地城進度異常")

  d.stars = readStars(d.stars, d.level);
  return d as ReturnType<typeof fresh>;
}
type Cast = {
  root: { id: number; budget: number; hits: number; repeat: boolean };
  blood: number;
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
  back: boolean;
  travel: number;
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
  moving: boolean;
  hp: number;
  cast: Cast;
  left: number;
  cd: number;
  a: number;
  strike: number;
};
type Hit = {
  sourceId: number;
  depth: number;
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
  // All playable rooms fit the same 100-cell stride. Bias negative world
  // coordinates into a dense array. Keep the exact cell order for steering.
  private grid: (Enemy[] | undefined)[] = new Array(5000);
  private occupied: number[] = [];
  private buckets: Enemy[][] = [];
  private recell() {
    const grid = this.grid, keys = this.occupied;
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i], bucket = grid[key]!;
      bucket.length = 0;
      this.buckets.push(bucket);
      grid[key] = undefined;
    }
    keys.length = 0;
    for (const m of this.mobs) {
      const k = 1050 + Math.floor(m.x) + Math.floor(m.z) * 100;
      let bucket = grid[k];
      if (!bucket) {
        keys.push(k);
        grid[k] = bucket = this.buckets.pop() ?? [];
      }
      bucket.push(m);
    }
  }
  private near(p: P, r: number) {
    const list: Enemy[] = [];
    for (let x = Math.floor(p.x - r); x <= p.x + r; x++)
      for (let z = Math.floor(p.z - r); z <= p.z + r; z++) {
        const bucket = this.grid[1050 + x + z * 100];
        if (bucket)
          for (const m of bucket) if (m.hp > 0 && dist(m, p) < r) list.push(m);
      }
    return list;
  }
  profile(index: number, load: boolean) {
    if (!Number.isInteger(index) || index < 0 || index >= 3) return false;
    const source = load ? this.data.profiles[index] : this.data;
    if (!source) return false;
    const copy = {
      bar: source.bar.slice(),
      sockets: source.sockets.map((rs) => rs.slice()),
    };
    if (load) Object.assign(this.data, copy);
    else this.data.profiles[index] = copy;
    this.save();
    return true;
  }
  slot(i: number, id: number) {
    if (
      !Number.isInteger(i) ||
      i < 0 ||
      i >= 6 ||
      !skills[id] ||
      learn(id) > this.data.level
    )
      return false;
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
      learn(id) > this.data.level ||
      rs.length > capacity(this.data.level) ||
      new Set(rs).size !== rs.length ||
      rs.some((r) => !fits(id, r) || unlock(r) > this.data.level)
    )
      return false;
    this.data.sockets[id] = [...rs];
    this.save();
    return true;
  }
  get weapon() {
    const main = this.data.gear[0];
    return main?.level ? typesOf[main.base] : -1;
  }
  potency(c: Cast) {
    const id = c.id;
    return (
      (skills[id][5] +
        this.stats[0] * (c.rs.includes(41) ? 2 : 1) +
        this.data.level * 2) *
      (id < 6 ? 1 + this.stats[10 + id] / 50 : 1)
    );
  }
  get blessing(){const run=this.data.atlas.run;return run&&run.duration>0?run.buff:0}
  spec(id: number): Cast {
    const rs = this.data.sockets[id],
      has = (r: number) => rs.includes(r),
      fast =
        (has(6) ? 0.75 : 1) /
        (1 +
          (tags[id].includes("attack")
            ? this.stats[40] * (this.cores.has(0) ? 0.5 : 1) +
              (this.cores.has(1) && this.beatEnd > this.clock
                ? this.beat * 6
                : 0)
            : this.stats[41]) /
            100) /
        (this.oath > this.clock
          ? tags[id].includes("attack")
            ? 1.35
            : 1.2
          : 1),
      cost =
        (skills[id][2] + rs.length * 2) *
        Math.max(0.5, 1 - this.stats[17] / 100) *
        (has(42) ? 0.55 : 1) *
        (this.weapon === 8 && tags[id].includes("spell") ? 0.88 : 1),
      pay = has(43) ? 1 : this.cores.has(10) ? 0.4 : 0,
      s = skills[id];
    return {
      id,
      rs,
      root: { id: 0, budget: 2048, hits: 0, repeat: false },
      blood:
        (pay * cost + (id === 35 ? Math.ceil(this.max * 0.15) : 0)) *
        Math.max(0.5, 1 - this.stats[95] / 100),
      area:
        (this.weapon === 2 && [4, 13].includes(id)
          ? 1.2
          : this.weapon === 7 && tags[id].includes("spell")
            ? 1.12
            : 1) *
        (1 + this.stats[53] / 100) *
        (has(4) ? 1.35 : 1) *
        (has(5) ? 0.75 : 1),
      power:(this.blessing===1?1.35:1)*
        (this.cores.has(10) && pay * cost > 0 ? 1.22 : 1) *
        (this.cores.has(8) && tags[id].includes("minion") ? 0.85 : 1) *
        (this.cores.has(9) && id === 29 ? 1.75 : 1) *
        (this.weapon === 3 && tags[id].includes("charge") ? 1.18 : 1) *
        (this.oath > this.clock ? 1.5 : 1) *
        (has(18) ? 1.4 : 1) *
        (has(22) ? 1.75 : 1) *
        (has(36) ? 0.85 : 1) *
        (has(34) ? 1.35 : 1) *
        (has(42) ? 0.85 : 1) *
        (has(5) ? 1.5 : 1) *
        (has(0) ? 0.78 : 1),
      time: (has(7) ? 1.5 : 1) * (1 + this.stats[68] / 100),
      wind:
        s[4] *
          fast *
          (id === 15 && this.weapon === 0 ? 0.85 : 1) *
          (has(18) ? 1.25 : 1) *
          (has(22) ? 1.5 : 1) +
        (has(34) ? 0.4 : 0),
      price: cost * (1 - pay),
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
  uniques = new Set<number>();
  private combo = 0;
  private streak = 0;
  private charged = false;
  private shocked = new WeakMap<Enemy, number>();
  private ward(v: number) {
    this.shield = Math.min(
      this.max * 0.5,
      this.shield + v * (1 + this.stats[86] / 100),
    );
  }
  stats = mods.map(() => 0);
  get max() {
    return Math.round(
      (120 + this.data.level * 20 + this.stats[1] * 3) *
        (1 + this.stats[94] / 100),
    );
  }
  get mana() {
    return Math.round((100 + this.stats[2] * 2) * (1 + this.stats[93] / 100));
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
 if(!count)mount(this)
  }
  private chosen = new Set<number>();
  cores = new Set<number>();
  private stage(j: number) {
    return this.data.stars.job === j ? rank(this.data.level) : 0;
  }
  private beat = 0;
  private beatEnd = 0;
  private counters = 0;
  private counterEnd = 0;
  configure(p: Plan, slot = -1, writable = () => true) {
    const d = this.data,
      old = d.stars;
    if (
      !Number.isInteger(slot) ||
      slot < -1 ||
      slot >= 5 ||
      !legal(p, slot < 0 ? d.level : 16) ||
      !writable()
    )
      return false;
    const cost = slot < 0 ? fee(old, p, d.level) : 0;
    if (cost > d.materials[0]) return false;
    const next = { ids: p.ids.slice(), job: p.job };
    d.stars = { ...old, plans: old.plans.slice() };
    if (slot < 0) Object.assign(d.stars, next);
    else d.stars.plans[slot] = next;
    d.materials[0] -= cost;
    try {
      this.save();
      if (!writable()) throw Error();
    } catch {
      d.stars = old;
      d.materials[0] += cost;
      return false;
    }
    if (slot < 0) {
      this.beat = this.counters = 0;
      this.recalc();
      // Retire summons whose snapshotted power or count would violate the new contract.
      if (
        [8, 9].some(
          (k) =>
            old.job === k ||
            p.job === k ||
            this.cores.has(k) ||
            old.ids.some((id) => node(id).core === k),
        )
      )
        this.spirits.length = 0;
    }
    return true;
  }
  recalc() {
    this.stats.fill(0);
    this.uniques.clear();
    for (const i of this.data.gear)
      if (i) {
        for (const [k, v] of i.props) this.stats[k] += v;
        if (i.level) {
          const [k, v] = innate(i.base);
          this.stats[k] += v;
        }
        if (i.unique != null) this.uniques.add(i.unique);
      }
    if (this.data.gear[6] && dual(this.data.gear[6]!.base)) this.stats[40] += 6;
    this.chosen = new Set(this.data.stars.ids);
    this.cores.clear();
    for (const id of this.data.stars.ids) {
      const n = node(id);
      if (n.core >= 0) this.cores.add(n.core);
      for (const [k, v] of n.attrs) this.stats[k] += v;
    }
    this.combo = this.streak = 0;
    this.charged = false;
    this.shield = Math.min(this.shield, this.max * 0.5);
    this.hp = Math.min(this.max, this.hp);
    this.mp = Math.min(this.mana, this.mp);
  }
  equip(i: number, left = false) {
    if (!wear(this.data, i, left)) return false;
    this.recalc();
    this.save();
    return true;
  }
  unwear(k: number) {
    const d = this.data,
      it = d.gear[k];
    if (
      !it ||
      d.bag.length >= 64 ||
      (k === 0 && d.gear[6] && dual(d.gear[6].base))
    )
      return false;
    d.gear[k] = null;
    d.bag.push(it);
    this.recalc();
    this.save();
    return true;
  }
  nearestLoot() {
    let found;
    for (const l of this.loot)
      if (dist(l, this.p) < 2.6 && visible(l.item, this.data.filter)) {
        if (l.item.tier === 3) return l;
        found ??= l;
      }
    return found;
  }
  pickup() {
    if (this.data.bag.length >= 64) return;
    const l = this.nearestLoot();
    if (!l) return;
    const item = this.loot.splice(this.loot.indexOf(l), 1)[0].item;
    this.data.bag.push(item);
    this.save();
    return item;
  }
  move(p: P, a: number, r: number) {
    if(this.data.atlas.run){
    const room=here(this.data.atlas.run),size="kind" in p&&p.kind===3?.85:.48
    const n=Math.max(1,Math.ceil(Math.abs(r)/.17))
    for(let i=0;i<n;i++){
     const q=step(p,a,r/n)
     if(free(room,q.x,p.z,size))p.x=q.x
     if(free(room,p.x,q.z,size))p.z=q.z
    }
    return
    }
    const q = step(p, a, r),
      z = Math.max(-7, Math.min(map.end, q.z));
    if (Math.abs(q.x) <= map.width(z)) p.z = z;
    p.x = Math.max(-map.width(p.z), Math.min(map.width(p.z), q.x));
  }
  emit(id: number, p: P, to = p, a = this.a, value?: number) {
    this.fx.push({ id, p: point(p.x, p.z), to: point(to.x, to.z), a, value });
  }
  cast(id: number, direction?: number, distance = 5) {
    if (!skills[id] || learn(id) > this.data.level) return false;
    if (
      this.hp <= 0 ||
      this.action >= 0 ||
      !Number.isFinite(distance) ||
      !Number.isFinite(direction ?? 0)
    )
      return false;
    if (this.cores.has(9) && tags[id].includes("minion") && id !== 29)
      return false;
    if (id === 33 && this.mine) {
      this.recell();
      this.detonate();
      return true;
    }
    const spec = this.spec(id),
      { price, wind } = spec;
    if (
      this.hp <= 0 ||
      this.action >= 0 ||
      this.cd[id] > 0 ||
      this.mp < price ||
      this.hp <= spec.blood
    )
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
          : (id >= 8 && id <= 10) || id >= 12
            ? Math.max(0.5, distance)
            : 5,
      ),
    );
    if (this.cores.has(1) && tags[id].includes("attack")) {
      this.beat = this.beatEnd > this.clock ? Math.min(5, this.beat + 1) : 1;
      this.beatEnd = this.clock + 1.5;
    }
    this.hp -= spec.blood;
    if (spec.blood && this.uniques.has(14)) this.ward(spec.blood);
    if (this.charged && this.uniques.has(3) && tags[id].includes("attack")) {
      spec.power *= 1.6;
      this.charged = false;
    }
    spec.root.id = ++this.seq;
    if (spec.rs.includes(33)) this.thorns = { c: spec, end: this.clock + 4 };
    this.mp -= price;
    this.current = spec;
    this.cd[id] = spec.cool;
    this.action = id;
    this.elapsed = 0;
    this.duration =
      wind +
      (id === 25
        ? 1.8 * spec.time
        : id === 15
          ? 0.58
          : id === 17
            ? 0.49
            : (id === 4 ? 0.36 : 0.21) * (spec.rs.includes(6) ? 0.75 : 1));
    return true;
  }
  // Delayed hits retain the original cast and its finite trigger budget.
  private seq = 0;
  private pending: { at: number; run: () => void }[] = [];
  private locks = new Map<number, number>();
  private dots = new Map<
    Enemy,
    Map<
      number,
      {
        c: Cast;
        left: number;
        next: number;
        stacks: number;
        x: number;
        z: number;
        gen: number;
      }
    >
  >();
  private brands = new Map<Enemy, { c: Cast; total: number }>();
  private prey?: Enemy;
  private oath = 0;
  private guard?: { c: Cast; end: number };
  private thorns?: { c: Cast; end: number };
  shield = 0;
  mine?: { at: P; c: Cast; end: number };
  private later(delay: number, run: () => void) {
    if (this.pending.length < 256)
      this.pending.push({ at: this.clock + delay, run });
  }
  private ready(key: number, delay: number) {
    if ((this.locks.get(key) ?? 0) > this.clock) return false;
    this.locks.set(key, this.clock + delay);
    return true;
  }
  private dot(m: Enemy, c: Cast, key: number, gen = 0) {
    if (m.hp <= 0) return;
    const map = this.dots.get(m) ?? new Map(),
      old = map.get(key);
    const span = key === 24 ? 0.5 : 1;
    map.set(key, {
      c,
      left: key === 24 ? 3 * c.time : 3,
      next: old?.next ?? span,
      stacks:
        key === 25
          ? Math.min((old?.stacks ?? 0) + 1, this.cores.has(7) ? 7 : 5)
          : 1,
      x: m.x,
      z: m.z,
      gen,
    });
    this.dots.set(m, map);
  }
  private updateTimers(dt: number) {
    for (let i = this.pending.length - 1; i >= 0; i--) {
      if (this.pending[i].at <= this.clock + 1e-7)
        this.pending.splice(i, 1)[0].run();
    }
    if (this.mine && this.mine.end <= this.clock) this.detonate();
    for (const [m, map] of this.dots) {
      if (m.hp <= 0) {
        this.dots.delete(m);
        continue;
      }
      for (const [k, d] of map) {
        d.next -= dt;
        d.left -= dt;
        if (d.next <= 1e-7) {
          d.next += k === 24 ? 0.5 : 1;
          if (k === 24 && d.gen < (this.stage(7) >= 3 ? 4 : 2)) {
            const n = this.near(m, 3).find(
              (n) => n !== m && !this.dots.get(n)?.has(24),
            );
            if (n) {
              this.dot(n, d.c, 24, d.gen + 1);
              this.emit(54, m, n);
            }
          }
          this.damage(
            m,
            d.c,
            k === 24
              ? 0.55
              : k === 25
                ? 0.12 * d.stacks * (1 + this.stats[60] / 100)
                : (dist(d, m) > 0.1 ? 0.36 : 0.18) * (1 + this.stats[61] / 100),
            m,
            true,
          );
          d.x = m.x;
          d.z = m.z;
        }
        if (d.left <= 1e-7) map.delete(k);
      }
      if (!map.size) this.dots.delete(m);
    }
  }
  private burst(c: Cast, p: P, r: number, mult = 1, proc = false) {
    for (const m of this.near(p, r)) this.damage(m, c, mult, p, proc);
  }
  private detonate() {
    if (!this.mine) return;
    const { at, c } = this.mine;
    this.mine = undefined;
    this.emit(55, at, at, 3 * c.area);
    const echo = this.near(at, 4 * c.area)[0];
    this.burst(c, at, 3 * c.area);
    if (this.stage(3) >= 3)
      this.later(0.55, () => {
        this.emit(55, at, at, 2);
        this.burst(c, at, 2, 0.6, true);
      });
    if (this.cores.has(3)) {
      const targets = this.near(at, 6)
        .slice(0, 2)
        .map((m) => ({ x: m.x, z: m.z }));
      targets.forEach((pos, i) =>
        this.later(0.2 + i * 0.2, () => {
          this.emit(55, pos, pos, 2);
          this.burst(c, pos, 2, 0.35, true);
        }),
      );
    }
    if (echo && this.uniques.has(20))
      this.later(0.24, () => {
        this.emit(55, echo, echo, 2);
        this.burst(c, echo, 2, 0.65, true);
      });
  }
  private summon(c: Cast) {
    const k = c.id,
      has = (r: number) => c.rs.includes(r);
    if (k === 28 && this.chosen.has(139)) this.ward(4);
    if (this.cores.has(9)) {
      if (k !== 29) return;
      this.spirits.length = 0;
    }
    const count = this.cores.has(9)
      ? 1
      : (k === 28 ? 3 + Number(!!this.stage(8)) : has(11) ? 2 : 1) +
        Number(has(36)) +
        Number(this.cores.has(8));
    for (let i = 0; i < count; i++) {
      if (k === 11 && this.spirits.filter((s) => s.cast.id === 11).length >= 4)
        this.spirits.splice(
          this.spirits.findIndex((s) => s.cast.id === 11),
          1,
        );
      if (this.spirits.length >= 8) this.spirits.shift();
      this.spirits.push({
        ...step(
          this.p,
          this.a + i * 2.4 - (k === 29 ? 1.09 : 0.45),
          k === 29 ? 1.76 : 0.85,
        ),
        moving: false,
        a: this.a,
        cast: c,
        hp:
          ((k === 29 ? 280 : 60) + this.data.level * 5) *
          (1 + this.stats[71] / 100) *
          (k === 29
            ? (this.cores.has(9) ? 2 : 1) * (this.stage(9) ? 1.5 : 1)
            : 1),
        left:
          (k === 29 ? 12 : k === 28 || k === 30 ? 10 : 9) *
          c.time *
          (has(37) ? 0.75 : 1) *
          (1 + this.stats[73] / 100),
        cd: 0,
        strike: 0,
      });
    }
  }
  private special(c: Cast) {
    const { id, area, time } = c,
      p = this.p,
      a = this.a,
      q = { ...this.aim },
      old = { ...p };
    const target = this.near(q, 2).sort((u, v) => dist(u, q) - dist(v, q))[0];
    const repeat = (n: number, interval: number, fn: (i: number) => void) => {
      fn(0);
      for (let i = 1; i < n; i++) this.later(i * interval, () => fn(i));
    };
    const volley = (offset = 0) => {
      for (const d of c.rs.includes(0) ? [0, -0.22, 0.22] : [0])
        this.launch(c, p, a + d + offset);
    };
    this.emit(id + 18, p, q, a);
    switch (id) {
      case 12: {
        const seen = new Set<Enemy>();
        repeat(3, 0.09, (i) => {
          const at = step(old, a, 1 + i * 1.5);
          this.emit(17, at, at, 1.6 * area);
          for (const m of this.near(at, 1.6 * area))
            if (!seen.has(m)) {
              seen.add(m);
              this.damage(m, c);
            }
        });
        break;
      }
      case 13:
        repeat(Math.ceil(6 * time), 0.25, (i) => {
          if (i) this.emit(4, p);
          this.burst(c, p, 3 * area);
        });
        break;
      case 14:
        this.move(p, a, Math.max(0, dist(p, q) - 0.65));
        this.emit(5, old, p);
        this.burst(c, p, 2 * area);
        break;
      case 15:
        repeat(3, 0.21, (i) => {
          if (i === 2 && this.uniques.has(3)) this.charged = true;
          this.emit(i === 2 ? 4 : 0, p, p, a);
          for (const m of this.near(p, 3 * area))
            if (Math.cos(a - angle(p, m)) > 0)
              this.damage(m, c, i === 2 ? 2 : 1);
        });
        break;
      case 16:
      case 18:
      case 22:
        volley();
        break;
      case 17:
        repeat(5, 0.1, (i) => {
          volley();
          if (i) this.emit(35, p, q, a);
        });
        break;
      case 19: {
        const n = c.rs.includes(0) ? 7 : 5;
        for (let i = 0; i < n; i++)
          this.launch(c, p, a + (i - (n - 1) / 2) * 0.23);
        break;
      }
      case 20:
        this.later(0.8, () => {
          this.emit(1, q);
          this.emit(17, q, q, 3 * area);
          this.burst(c, q, 3 * area);
        });
        break;
      case 21: {
        const seen = new Set<Enemy>();
        let from: P = old;
        const hop = () => {
          const m = this.near(from, seen.size ? 5 : 9)
            .filter(
              (m) =>
                !seen.has(m) &&
                (seen.size || Math.cos(angle(old, m) - a) > 0.4),
            )
            .sort((u, v) => dist(from, u) - dist(from, v))[0];
          if (!m) return;
          this.emit(3, from, m);
          this.damage(m, c, 1 + 0.15 * seen.size, from);
          seen.add(m);
          from = m;
          if (seen.size < (c.rs.includes(3) ? 10 : 7)) this.later(0.09, hop);
        };
        hop();
        break;
      }
      case 23:
      case 27:
        this.fields.push({
          ...q,
          cast: c,
          radius: (id === 23 ? 1.3 : 3.5) * area,
          left: (id === 23 ? 4 : 5) * time,
          next: 0,
          serial: 0,
        });
        break;
      case 24:
        if (target) {
          this.dot(target, c, 24);
          this.damage(target, c);
        }
        break;
      case 25:
        repeat(Math.ceil(6 * time), 0.3, () => {
          if (target?.hp > 0 && dist(target, p) < 8) {
            this.emit(54, target, p);
            this.damage(target, c);
          }
        });
        break;
      case 26:
        if (target) {
          const brand = { c, total: 0 };
          this.brands.set(target, brand);
          this.damage(target, c);
          this.later(2, () => {
            this.brands.delete(target);
            this.emit(55, target, target, 3 * area);
            this.burst(
              c,
              target,
              3 * area,
              1 + Math.min(12, (0.45 * brand.total) / skills[id][5]),
            );
          });
        }
        break;
      case 28:
      case 29:
      case 30:
      case 31:
        this.summon(c);
        break;
      case 32:
        this.move(p, a, 3);
        this.immune =
          0.65 * (1 + this.stats[98] / 100) * (c.rs.includes(47) ? 1.6 : 1);
        this.emit(5, old, p);
        this.burst(c, old, 2);
        break;
      case 33:
        this.mine = {
          at: q,
          c,
          end: this.clock + (this.uniques.has(21) ? 1 : this.stage(3) ? 2 : 5),
        };
        break;
      case 34:
        this.guard = {
          c,
          end:
            this.clock +
            1.6 * (1 + this.stats[99] / 100) * (c.rs.includes(47) ? 1.6 : 1),
        };
        break;
      case 35:
        this.oath = this.clock + 4 * time * (1 + this.stats[97] / 100);
        break;
    }
  }
  random = Math.random;
  private launch(c: Cast, p: P, a: number, parent?: Enemy) {
    if (this.shots.length >= 64) return;
    this.shots.push({
      x: p.x,
      z: p.z,
      a,
      cast: c,
      back: false,
      travel: 0,
      left: parent
        ? 6
        : skills[c.id][6] *
          (1 + this.stats[52] / 100) *
          (c.rs.includes(15) ? 1.5 : 1),
      limit:
        (c.id === 16 ? 6 : c.id === 7 ? 4 : 1) +
        (c.rs.includes(1) ? 3 : 0) +
        Number(!parent && this.weapon === 6) +
        Number(!parent && !!this.stage(2)) +
        Number(!parent && this.chosen.has(49)),
      fork: !!parent,
      used: new Set(parent ? [parent] : []),
    });
  }
  private advance(dt: number) {
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i],
        c = s.cast;
      if (s.back) {
        s.a = angle(s, this.p);
        s.left = Math.min(s.left, dist(s, this.p));
      } else if (c.rs.includes(13)) {
        const t = this.near(s, 5).find(
          (m) => !s.used.has(m) && Math.cos(s.a - angle(s, m)) > 0.45,
        );
        if (t)
          s.a += Math.max(
            -2.094 * dt,
            Math.min(2.094 * dt, Math.sin(angle(s, t) - s.a)),
          );
      }
      for (
        let d = Math.min(
          dt *
            (1 + this.stats[51] / 100) *
            (c.rs.includes(14) ? 25.6 : c.id === 17 ? 22 : 16),
          s.left,
        );
        d > 0 && s.left > 0;
        d -= 0.4
      ) {
        const by = Math.min(d, 0.4);
        if(this.data.atlas.run){
         const q=step(s,s.a,by)
         if(!free(here(this.data.atlas.run),q.x,q.z)){s.left=0;break}
        }
        this.move(s, s.a, by);
        s.left -= by;
        s.travel += by;
        if (
          (c.rs.includes(17) || c.id === 22) &&
          s.travel >= 2 &&
          this.fields.length < 128
        ) {
          s.travel -= 2;
          this.fields.push({
            x: s.x,
            z: s.z,
            radius: 1,
            left: 1,
            next: 0,
            serial: 0,
            cast: c,
          });
        }
        for (const m of this.near(s, 0.85)) {
          if (s.used.has(m)) continue;
          s.used.add(m);
          this.emit(c.id === 2 || c.id === 22 ? 2 : 18, s, m, s.a);
          this.damage(
            m,
            c,
            (s.fork ? 0.6 * (1 + this.stats[54] / 100) : 1) *
              (s.back ? 1 + this.stats[55] / 100 : 1),
            step(s, s.a, -1),
          );
          if (c.id === 18)
            this.later(0.55, () => {
              if (m.hp > 0) {
                this.emit(54, this.p, m);
                this.damage(m, c, 1.5);
              }
            });
          if (c.id === 22 || c.rs.includes(16))
            this.burst(
              c,
              s,
              1.6,
              (c.id === 22 ? 0.35 : 0) + (c.rs.includes(16) ? 0.3 : 0),
              true,
            );
          if (
            !s.fork &&
            !s.back &&
            s.used.size === 1 &&
            (c.rs.includes(2) ||
              (this.stage(2) >= 3 && this.ready(202, 0.5)) ||
              (this.uniques.has(4) && this.ready(104, 0.2)))
          )
            for (const off of [-0.48, 0.48]) this.launch(c, s, s.a + off, m);
          if (--s.limit <= 0) {
            s.left = 0;
            break;
          }
        }
      }
      if (
        s.left <= 0 &&
        !s.back &&
        (c.id === 16 ||
          c.rs.includes(12) ||
          (!s.fork && (this.uniques.has(5) || this.cores.has(2))))
      ) {
        s.back = true;
        s.left = 24;
        s.used.clear();
        s.limit = 8;
      } else if (s.left <= 0) this.shots.splice(i, 1);
    }
    for (let i = this.fields.length - 1; i >= 0; i--) {
      const f = this.fields[i],
        c = f.cast;
      if (f.next <= 1e-7 && f.left > 1e-7) {
        const j = f.serial++;
        if (c.id >= 12 || (c.rs.includes(17) && c.id !== 8)) {
          const trail = tags[c.id].includes("bolt");
          if (c.id === 23 && j > 0) f.radius += 0.28 * c.area;
          if (!trail || !j)
            this.emit(
              c.id === 23 ? 20 : c.id === 22 ? 21 : c.id === 27 ? 45 : 18,
              f,
              f,
              f.radius,
            );
          for (const m of this.near(f, f.radius)) {
            if (c.id === 22) m.slow = 2 * (1 + this.stats[63] / 100);
            this.damage(
              m,
              c,
              trail ? (c.id === 22 && c.rs.includes(17) ? 0.3 : 0.15) : 1,
              f,
              trail,
            );
          }
          f.next += 0.5;
        } else if (c.id === 8) {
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
      const c = s.cast,
        k = c.id;
      if (s.left <= 0 || s.hp <= 0) {
        if (k === 28 && this.stage(8) >= 3) {
          this.emit(55, s, s, 2);
          this.burst(c, s, 2, 0.7, true);
        }
        if (this.uniques.has(17) && this.ready(117, 0.2)) {
          this.emit(55, s, s, 2);
          this.burst(c, s, 2, 0.75, true);
        }
        if (c.rs.includes(39)) {
          this.emit(55, s, s, 2.6);
          this.burst(c, s, 2.6, 1.5, true);
        }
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
      if (k === 31 && this.prey && this.prey.hp > 0 && dist(s, this.prey) < 12)
        enemy = this.prey;
      const dest = enemy ?? this.p;
      s.a = angle(s, dest);
      s.moving =
        dist(s, dest) >
        (enemy ? (k === 11 ? 2.7 : k === 30 ? 7 : k === 29 ? 2 : 1.25) : 1.1);
      if (s.moving)
        this.move(s, s.a, dt * (k === 31 ? 11 : k === 29 ? 3.8 : 6));
      else if (enemy && s.cd <= 0) {
        s.cd =
          ((k === 29 ? 1.7 : k === 31 ? 0.43 : k === 30 ? 1 : 0.8) *
            (c.rs.includes(37) ? 0.6 : 1)) /
          (1 + this.stats[72] / 100);
        s.strike = 0.31;
        if (k === 29) {
          if (this.uniques.has(18) && this.ready(118, 2)) {
            const at = { x: enemy.x, z: enemy.z };
            this.later(0.25, () => {
              this.emit(17, at, at, 3.6);
              this.burst(c, at, 3.6, 0.65, true);
            });
          }
          this.emit(17, enemy, enemy, 2.4 * c.area);
          for (const m of this.near(enemy, 2.4 * c.area))
            this.damage(m, c, 1, s);
        } else {
          this.emit(k === 30 ? 48 : 23, s, enemy);
          this.damage(enemy, c, k === 31 && enemy === this.prey ? 2 : 1, s);
        }
        if (
          this.cores.has(8) &&
          this.spirits.length >= 3 &&
          this.ready(208, 0.6)
        ) {
          const ally = this.spirits.find((v) => v !== s)!;
          this.emit(54, ally, enemy);
          this.damage(enemy, c, 0.6, ally, true);
        }
        if (k === 29 && this.stage(9) >= 3) this.ward(12);
        if (k === 28 && this.stage(8) >= 2)
          this.mp = Math.min(this.mana, this.mp + 2);
        if (c.rs.includes(41)) this.mp = Math.min(this.mana, this.mp + 2);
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
        this.damage(m, b.cast, 0.25 * (1 + this.stats[62] / 100), this.p, true);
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
  private riposte() {
    if (this.chosen.has(174)) this.hp = Math.min(this.max, this.hp + 3);
    const j = this.stage(11);
    if (j) this.mp = Math.min(this.mana, this.mp + 6);
    if (j >= 2) this.ward(10);
    const core = this.cores.has(11);
    if ((core || j >= 3) && this.ready(211, core ? 0.8 : 0.6)) {
      this.counters =
        this.clock < this.counterEnd ? Math.min(3, this.counters + 1) : 1;
      this.counterEnd = this.clock + 6;
      const c = this.spec(34);
      c.root.id = ++this.seq;
      this.burst(
        c,
        this.p,
        3,
        (core ? 0.35 * this.counters : 0) + (j >= 3 ? 0.55 : 0),
        true,
      );
    }
  }
  private hurt(m: Enemy, at: P, r: number, power: number) {
    if (!this.hp || this.immune > 0 || dist(this.p, at) >= r) return;
    if(this.data.atlas.run)power*=(1+this.data.atlas.run.tier*.18+this.data.atlas.run.zone*.04)*(this.blessing===2?.68:1)
    if (this.guard && this.guard.end >= this.clock) {
      const c = this.guard.c;
      this.guard = undefined;
      this.riposte();
      this.immune = 0.25;
      this.emit(4, this.p);
      this.burst(c, this.p, 4 * c.area);
      if (this.uniques.has(22)) this.burst(c, this.p, 4 * c.area, 0.7, true);
      if (c.rs.includes(32)) this.burst(c, this.p, 4 * c.area, 0.8, true);
      return;
    }
    if (this.stats[80] && this.random() < Math.min(0.4, this.stats[80] / 100)) {
      this.emit(4, this.p);
      this.immune = 0.25;
      this.riposte();
      if (this.uniques.has(22) && this.ready(122, 0.6)) {
        const c = this.spec(34);
        c.root.id = ++this.seq;
        this.burst(c, this.p, 3, 0.6, true);
      }
      return;
    }
    const defense = this.stats,
      channel =
        m.elite === 2
          ? 82
          : m.elite === 3
            ? 83
            : m.elite === 4
              ? 84
              : m.kind === 6
                ? 85
                : 81;
    const resist = Math.min(
        0.85,
        defense[3] / (50 + defense[3]) +
          (defense[channel] +
            (this.hp < this.max * 0.35 ? defense[87] : 0) +
            (dist(m, this.p) < 3 ? defense[89] : 0)) /
            100,
      ),
      incoming = Math.ceil(power * (1 - resist));
    let v = incoming;
    const pet = this.spirits.find(
      (s) =>
        s.hp > 0 &&
        (s.cast.id === 29 || s.cast.rs.includes(38)) &&
        dist(s, this.p) < 6,
    );
    if (pet) {
      const share = Math.min(
        pet.hp,
        Math.ceil(
          v *
            (pet.cast.rs.includes(38) ||
            (this.uniques.has(19) && pet.cast.id === 29)
              ? 0.5
              : 0.25),
        ),
      );
      v -= share;
      pet.hp -= share;
    }
    for (const s of this.spirits)
      if (s.cast.id >= 12 && dist(s, at) < r) s.hp -= incoming;
    const absorbed = Math.min(v, this.shield);
    this.shield -= absorbed;
    v -= absorbed;
    if (this.thorns && this.thorns.end > this.clock && this.ready(33, 1))
      this.damage(m, this.thorns.c, 0.5, this.p, true);
    this.hp = Math.max(0, this.hp - v);
    this.hit = 0.2;
    this.immune = 0.25;
    if (m.elite === 3) this.chill = 2;
    this.emit(9, this.p, this.p, 0, v);
    this.onDamage?.({
      sourceId: ++this.seq,
      depth: 0,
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
    if (proc) {
      if (!c.root.budget) return;
      c.root.budget--;
    }
    const { id, rs } = c,
      has = (r: number) => rs.includes(r),
      s = this.stats,
      element =
        has(28) || (id === 0 && this.chosen.has(84)) ? "冰" : elements[id];
    const ailments =
      (this.dots.get(m)?.size ?? 0) + Number(m.slow > 0) + Number(!!m.burn);
    if (!proc) {
      if (this.cores.has(2) && tags[id].includes("shot")) factor *= 0.85;
      if (this.cores.has(6) && element === "火") factor *= 0.85;
      if (
        (id === 33 && this.stage(3) >= 2) ||
        (this.stage(7) >= 2 && this.dots.get(m)?.has(25)) ||
        (id === 29 && this.stage(9) >= 2)
      )
        m.broken = this.clock + 4;
    }
    if (
      element === "雷" &&
      this.stage(4) &&
      (this.shocked.get(m) ?? 0) > this.clock
    )
      factor *= 1.12;
    if (has(29)) factor *= 1 + Math.min(5, ailments) * 0.12;
    if (has(21) && m.hp < types[m.kind][1] * 0.3) factor *= 1.6;
    if (!proc && has(23)) factor *= 1 + 0.08 * Math.min(5, c.root.hits++);
    if (
      !proc &&
      (id === 12 ||
        (id === 6 && this.stage(0)) ||
        id === 27 ||
        (this.weapon === 4 && id === 6) ||
        has(20))
    )
      m.broken = this.clock + 4;
    const tag = tags[id],
      pet = tag.includes("minion"),
      shot = tag.includes("shot"),
      melee = tag.includes("melee"),
      magic = !tag.includes("attack") && !pet,
      low = m.hp < types[m.kind][1] * 0.3,
      first = !m.wounded;
    const crit =
      s[7] +
      (melee ? s[42] : 0) +
      (magic ? s[43] : 0) +
      (shot ? s[44] : 0) +
      (pet ? s[45] : 0) +
      (low ? s[46] : 0);
    const critical =
      this.random() < Math.min(0.95, 0.06 + crit / 100 + (has(19) ? 0.24 : 0));
    const elementBonus =
      element === "物理"
        ? s[20]
        : element === "火"
          ? s[30]
          : element === "冰"
            ? s[31]
            : element === "雷"
              ? s[32]
              : s[33];
    const bonus =
      elementBonus +
      (melee ? s[21] : 0) +
      ([6, 12].includes(id) ? s[22] : 0) +
      (id === 15 ? s[23] : 0) +
      (m.broken > this.clock ? s[24] : 0) +
      (dist(m, this.p) < 3 ? s[25] : s[26]) +
      (this.hp === this.max ? s[27] : 0) +
      (this.hp < this.max * 0.4 ? s[28] : 0) +
      (magic ? s[34] : 0) +
      (["火", "冰", "雷"].includes(element) ? s[35] : 0) +
      (tag.includes("chain") ? s[36] : 0) +
      (id === 20 ? s[37] : 0) +
      (element === "冰" && m.slow > 0 ? s[38] : 0) +
      ([9, 23].includes(id) ? s[39] : 0) +
      (shot ? s[50] : 0) +
      (id === 17 ? s[56] : 0) +
      (id === 8 ? s[57] : 0) +
      (id === 19 ? s[58] : 0) +
      (id === 7 ? s[59] : 0) +
      (m.burn ? s[65] : 0) +
      (ailments ? s[66] : 0) +
      (id === 24 ? s[67] : 0) +
      (pet ? s[70] + (id === 11 ? s[78] : (s[74 + id - 28] ?? 0)) : 0) +
      (this.spirits.length ? s[79] : 0) +
      (id === 34 ? s[88] : 0) +
      (id === 33 ? s[96] : 0);
    factor *= 1 + Math.min(300, bonus) / 100;
    if (melee && this.weapon === 1 && low) factor *= 1.18;
    const resist =
      (m.kind === 7
        ? Math.cos(m.a - angle(m, source)) > 0.42
          ? 0.72
          : -0.35
        : m.kind === 4
          ? 0.35
          : 0) +
      (m.elite === 1 ? 0.18 : 0) -
      (m.broken > this.clock ? 0.2 : 0) -
      (has(28) && m.kind === 4 ? 0.2 : 0) -
      (element === "物理" ? Math.min(0.35, s[29] / 100) : 0);
    const v = Math.max(
      1,
      Math.round(
        this.potency(c) *
          (critical ? 1.5 + s[8] / 50 + (first ? s[47] / 100 : 0) : 1) *
          (m.hp < types[m.kind][1] * 0.3 ? 1 + s[19] / 50 : 1) *
          factor *
          c.power *
          (1 - resist),
      ),
    );
    m.wounded = true;
    m.hp -= v;
    const brand = this.brands.get(m);
    if (brand) brand.total += v;
    if (id === 25 && !proc)
      this.hp = Math.min(this.max, this.hp + 0.25 * v * (1 + s[69] / 100));
    if (has(44)) this.ward(v * 0.1);
    if (!proc && critical) {
      this.mp = Math.min(
        this.mana,
        this.mp + s[48] + (melee && this.weapon === 5 ? 4 : 0),
      );
      if (s[49]) this.ward(s[49]);
    }
    if (id === 34 && this.uniques.has(23) && this.ready(123, 0.4))
      this.ward(12);
    if (this.uniques.has(15) && (s[9] || id === 25 || has(10)))
      this.ward(v * 0.035);
    if (has(45) && critical && this.ready(45, 0.4))
      this.cd[id] = Math.max(0, this.cd[id] - 0.5);
    const lethal = m.hp <= 0;
    m.hit = 0.14;
    m.alert = true;
    this.emit(8, m, m, 0, v);
    this.hp = Math.min(
      this.max,
      this.hp + (v * (s[9] + (rs.includes(10) ? 6 : 0))) / 100,
    );
    this.onDamage?.({
      sourceId: c.root.id,
      depth: proc ? 1 : 0,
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
      if (this.chosen.size) {
        if (
          (id === 6 || id === 12) &&
          this.chosen.has(19) &&
          this.ready(319, 1)
        )
          this.mp = Math.min(this.mana, this.mp + 2);
        if (id === 15 && critical && this.chosen.has(24) && this.ready(324, 1))
          this.ward(3);
        if (
          (id === 33 && this.chosen.has(54)) ||
          (id === 29 && this.chosen.has(144))
        )
          m.slow = Math.max(m.slow, 1);
        if (id === 24 && this.chosen.has(114)) this.dot(m, c, 25);
        if (id === 25 && this.chosen.has(169) && this.ready(369, 1))
          this.mp = Math.min(this.mana, this.mp + 1);
      }
      if ((id === 6 || id === 12) && this.stage(0) >= 2 && this.ready(200, 1))
        this.ward(8);
      const u = this.uniques;
      if (this.stage(1) && tag.includes("attack") && critical) {
        this.mp = Math.min(this.mana, this.mp + 4);
        if (this.stage(1) >= 2) this.cd[id] = Math.max(0, this.cd[id] - 0.15);
        if (this.stage(1) >= 3 && this.ready(201, 0.4))
          this.damage(m, c, 0.55, m, true);
      }
      if (shot && this.stage(2) >= 2) m.slow = Math.max(m.slow, 1);
      if (id === 25 && this.stage(10)) {
        if (this.ready(210, 0.5)) this.ward(5);
        if (this.stage(10) >= 2) this.mp = Math.min(this.mana, this.mp + 2);
        if (this.stage(10) >= 3 && !first && this.ready(220, 1))
          this.damage(m, c, 0.5, m, true);
      }
      if (
        (id === 24 && this.stage(7)) ||
        (this.cores.has(7) && (id === 24 || has(25) || u.has(12)))
      ) {
        this.dot(m, c, 25);
        if (id === 24 && this.stage(7)) this.dot(m, c, 25);
        if (this.cores.has(7) && this.ready(207, 1)) {
          const other = this.near(m, 4).find((n) => n !== m);
          if (other) {
            this.emit(54, m, other);
            this.dot(other, c, 25);
          }
        }
      }
      if (u.has(2)) {
        this.streak = critical ? this.streak + 1 : 0;
        if (this.streak >= 3) {
          this.streak = 0;
          this.damage(m, c, 0.7, m, true);
        }
      }
      if (u.has(12)) this.dot(m, c, 25);
      if (tag.includes("chain")) {
        const charged = (this.shocked.get(m) ?? 0) > this.clock;
        if (this.cores.has(4) && charged && this.ready(204, 0.5)) {
          this.emit(3, this.p, m);
          this.damage(m, c, 0.6, m, true);
        }
        if (this.stage(4) >= 2 && this.ready(214, 0.4))
          this.mp = Math.min(this.mana, this.mp + 3);
        if (this.stage(4) >= 3 && charged && this.ready(224, 0.5)) {
          const dest = this.near(m, 5).find((n) => n !== m);
          if (dest) {
            this.emit(3, m, dest);
            this.damage(dest, c, 0.5, m, true);
          }
        }
        if (u.has(6)) {
          const target = this.near(m, 4).find((n) => n !== m);
          if ((this.shocked.get(m) ?? 0) > this.clock)
            this.damage(m, c, 0.45, m, true);
          this.shocked.set(m, this.clock + 2);
          if (target && this.ready(106, 0.4)) {
            this.emit(3, m, target);
            this.damage(target, c, 0.4, m, true);
          }
        }
        if (this.cores.has(4) || this.stage(4) || this.chosen.has(79))
          this.shocked.set(m, this.clock + (this.stage(4) ? 4 : 3));
        if (u.has(7) && ++this.combo % 3 === 0 && this.ready(107, 0.25)) {
          this.emit(55, m, m, 2);
          this.burst(c, m, 2, 0.5, true);
        }
      }
      if (u.has(16) && !pet && this.ready(116, 0.65)) {
        const ally = this.spirits.find(
          (x) => x.cast.id === 28 || x.cast.id === 11,
        );
        if (ally) {
          this.emit(23, ally, m);
          this.damage(m, ally.cast, 0.55, ally, true);
        }
      }
      if (!tags[id].includes("minion")) {
        this.prey = m;
        for (const pet of this.spirits)
          if (pet.cast.rs.includes(40) && this.ready(40, 1)) {
            this.emit(23, pet, m);
            this.damage(m, pet.cast, 0.7, pet, true);
          }
      }
      if (has(25)) this.dot(m, c, 25);
      if (has(26)) this.dot(m, c, 26);
      if (has(24))
        for (const n of this.near(m, 3)
          .filter((n) => n !== m)
          .slice(0, 2)) {
          this.emit(3, m, n);
          this.damage(n, c, 0.35, m, true);
        }
      if (has(30) && critical && this.ready(30, 0.5))
        this.damage(m, c, 0.65, source, true);
      if (
        has(35) &&
        !c.root.repeat &&
        m.hp > 0 &&
        m.hp < types[m.kind][1] * 0.5
      ) {
        c.root.repeat = true;
        this.later(0.25, () => {
          this.emit(54, this.p, m);
          this.damage(m, c, 0.6, this.p, true);
        });
      }
      if (element === "冰") {
        if (this.cores.has(5) && m.slow > 0 && this.ready(205, 0.7)) {
          this.emit(2, m);
          if (m.kind === 3) this.damage(m, c, 0.5, m, true);
          else m.freeze = 0.6 * (1 + s[64] / 100);
          this.burst(c, m, 2, 0.35, true);
        }
        if (this.stage(5) >= 2 && m.slow > 0 && this.ready(215, 0.6))
          this.ward(6);
        const shatter =
          (m.slow > 0 || m.freeze > 0) &&
          (rs.includes(9) || u.has(8) || this.stage(5) >= 3);
        m.slow = 2 * (1 + s[63] / 100) * (u.has(9) || this.stage(5) ? 1.5 : 1);
        if (u.has(9) && this.ready(109, 0.6)) this.ward(6);
        if (id === 10 && ++m.frost >= 3) {
          m.freeze = (m.kind === 3 ? 0.18 : 0.8) * (1 + s[64] / 100);
          m.frost = 0;
        }
        if (shatter) {
          this.emit(2, m);
          for (const n of this.near(m, 2))
            if (n !== m) this.damage(n, c, 0.45, m, true);
        }
      }
      if (
        rs.includes(8) ||
        ((u.has(10) || this.cores.has(6) || this.stage(6)) && element === "火")
      ) {
        if (m.burn && this.stage(6) >= 2 && this.ready(206, 1))
          this.mp = Math.min(this.mana, this.mp + 3);
        m.burn = {
          cast: c,
          left: this.cores.has(6) ? 5 : 3,
          tick: m.burn?.tick ?? 1,
        };
        if ((u.has(10) || this.stage(6) >= 3) && this.ready(110, 1))
          for (const n of this.near(m, 3)
            .filter((n) => n !== m)
            .slice(0, 2))
            n.burn = { ...m.burn };
      }
    }
    if (!lethal) return;
    if (m.burn && this.chosen.has(109))
      this.mp = Math.min(this.mana, this.mp + 3);
    if (this.uniques.has(11) && m.burn && this.ready(111, 0.3)) {
      this.emit(1, m);
      this.burst(c, m, 2, 0.4, true);
    }
    if (
      this.uniques.has(13) &&
      this.dots.get(m)?.has(25) &&
      this.ready(113, 0.6) &&
      c.root.budget > 0
    ) {
      c.root.budget--;
      for (const n of this.near(m, 3)
        .filter((n) => n !== m)
        .slice(0, 2))
        this.dot(n, c, 25, 2);
    }
    if (has(46)) {
      this.hp = Math.min(this.max, this.hp + 8);
      this.mp = Math.min(this.mana, this.mp + 6);
    }
    if (!proc && has(27) && (ailments || m.slow > 0 || m.burn))
      for (const n of this.near(m, 3).slice(0, 2)) {
        n.slow = Math.max(n.slow, m.slow);
        if (m.burn) n.burn = { ...m.burn };
        for (const [k, d] of this.dots.get(m) ?? []) this.dot(n, d.c, k, 2);
      }
    if (!proc && has(31) && this.ready(31, 0.35)) {
      this.emit(55, m, m, 2.5);
      this.burst(c, m, 2.5, 0.4, true);
    }
    m.state = "死亡";
    const index = this.mobs.indexOf(m);
    if (index < 0) return;
    this.mobs.splice(index, 1);
    if (rs.includes(10)) this.hp = Math.min(this.max, this.hp + 3);
    if (m.child) return;
    this.loot.push({
      ...point(m.x, m.z),
      item: drop(this.random, this.data.level, m.kind, m.elite),
    });
    if (m.elite >= 0)
      this.loot.push({
        ...point(m.x + 0.55, m.z),
        item: drop(this.random, this.data.level, m.kind, m.elite),
      });
    if (
      this.loot.at(-1)?.item.tier === 3 ||
      (m.elite >= 0 && this.loot.at(-2)?.item.tier === 3)
    )
      this.emit(70, m);
    reward(this.data, m.kind, m.elite, this.random);
    if(this.data.atlas.run&&!m.child)spoils(this,m)
    this.mp = Math.min(this.mana, this.mp + s[90]);
    this.hp = Math.min(this.max, this.hp + s[91]);
    if (s[92]) this.ward(s[92]);
    this.data.xp += Math.round((m.kind === 3 ? 150 : 35) * (1 + s[18] / 100));
    while (this.data.xp >= this.need) {
      this.data.xp -= this.need;
      this.data.level++;
      this.hp = this.max;
      this.emit(7, this.p);
    }
    if (m.kind === 3&&!this.data.atlas.run) {
      this.won = true;
      this.data.wins++;
    }
    this.save();
  }
  private impact(id: number) {
    const c = this.current,
      area = c.area;
    if (id === 6 || id === 12) {
      if (this.cores.has(0) || this.stage(0) >= 3) {
        const at = step(this.p, this.a, 2),
          mult =
            (this.cores.has(0) ? 0.55 : 0) + (this.stage(0) >= 3 ? 0.45 : 0);
        this.later(0.22, () => {
          this.emit(17, at, at, 3 * area);
          this.burst(c, at, 3 * area, mult, true);
        });
      }
      if (this.uniques.has(0)) {
        const at = step(this.p, this.a, 4.5);
        this.later(0.16, () => {
          this.emit(17, at, at, 2.6 * area);
          this.burst(c, at, 2.6 * area, 0.5, true);
        });
      }
      if (this.uniques.has(1)) this.immune = Math.max(this.immune, 0.35);
    }
    if (id >= 12) return this.special(c);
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
    if (id === 11) return this.summon(c);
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
    if (this.hp <= 0 || dt <= 0 || !Number.isFinite(dt)) return;
    this.mp = Math.min(this.mana, this.mp + dt * (9 + this.stats[5]));
    this.hp = Math.min(this.max, this.hp + dt * this.stats[6] * 0.25);
    this.immune -= dt;
    this.hit -= dt;
    this.clock += dt;
    if(this.data.atlas.run){
     advanceRoom(this,dt)
     if(!this.hp)return
     if(this.blessing===3)this.hp=Math.min(this.max,this.hp+dt*6)
    }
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
    if (this.guard && this.guard.end < this.clock) this.guard = undefined;
    if (this.thorns && this.thorns.end < this.clock) this.thorns = undefined;
    if (this.mine || this.pending.length || this.dots.size)
      this.updateTimers(dt);
    this.advance(dt);
    if (t) {
      const now = t.now();
      t.combat += now - stamp;
      stamp = now;
    }
    let calls = 0;
    for (const m of this.mobs) if (m.wind > 0 && m.kind >= 4) calls++;
    for (const m of this.guard || this.thorns ? [...this.mobs] : this.mobs) {
      if (m.hp <= 0) continue;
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
      const room=this.data.atlas.run&&here(this.data.atlas.run)
      if(room&&!clearLine(room,m,this.p,boss?.85:.48)){
        const goal=waypoint(room,m,this.p,boss?.85:.48)
        m.a=angle(m,goal);m.state="繞行";this.move(m,m.a,Math.min(stride,dist(m,goal)));continue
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
      const key = 1050 + Math.floor(m.x) + Math.floor(m.z) * 100;
      for (const offset of offsets) {
        const bucket = this.grid[key + offset];
        if (bucket)
          for (const n of bucket)
            if (n.hp > 0 && n !== m && (n.x-m.x)**2 + (n.z-m.z)**2 < 0.92**2)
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
