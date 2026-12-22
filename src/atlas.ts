import { type Game, spawn, point, dist, type P, type Enemy } from "./game";
import { need, create, validItem, craft } from "./arsenal";
export const regions =
  "幽燼大教堂 亡者墓窟 熔獄鍛造所 永霜修道院 腐月深林 裂界禁域".split(" ");
export const titles = "門庭 戰庭 柱陣 長廊 囚殿 秘庫 遺壇 王座".split(" ");
export const events =
  "被詛咒的寶箱 幽魂祭壇 失落寶庫 異界裂隙 古代神龕 亡者伏擊 流浪商人 破碎符印 幽燼鍛爐 菁英囚牢 貪婪祭儀 時限封印".split(
    " ",
  );
export const risks = "地刺 落石 噴焰 凍土 毒霧 脈衝".split(" ");
export const pools = [
  [0, 16, 45, 50],
  [2, 30, 54, 58],
  [1, 20, 34, 44],
  [4, 31, 36, 59],
  [6, 23, 26, 52],
  [9, 33, 56, 60],
];
export const mineral = [1, 7, 0, 4, 6, 3];
const packs = [
  [0, 1, 4, 7],
  [0, 2, 9, 8],
  [4, 7, 5, 6],
  [2, 6, 7, 4],
  [5, 1, 6, 9],
  [8, 9, 6, 5],
];
export const danger = "巡衛 射手 混編 菁英 伏擊 圍城 休整 探索 首領".split(" ");
export const difficulties = ["巡禮", "苦行", "劫燼"];
export const directions = ["北", "東", "南", "西"];
export const dirs = [
  { x: 0, z: 1 },
  { x: 1, z: 0 },
  { x: 0, z: -1 },
  { x: -1, z: 0 },
];
export function random(seed: number) {
  let a = seed >>> 0;
  return () => (a = (Math.imul(1664525, a) + 1013904223) >>> 0) / 4294967296;
}
export type Room = {
  x: number;
  z: number;
  id: number;
  kind: number;
  model: number;
  w: number;
  h: number;
  doors: number[];
  stones: P[];
  risk: P | null;
  style: number;
  event: number;
  seen: boolean;
  state: "idle" | "warning" | "active" | "done" | "failed";
  time: number;
  step: number;
  clue: number;
  clock: number;
  hits: number;
  enemies: Enemy[];
  loot: Game["loot"];
};
export type Run = {
  v: 1;
  seed: number;
  zone: number;
  tier: number;
  at: number;
  boss: number;
  rooms: Room[];
  finished: boolean;
  fallback: boolean;
  buff: number;
  duration: number;
  hero: P & { hp: number; mp: number; cd: number[] };
  rng: number;
};
export const blankAtlas = () => ({ unlocked: 1, run: null as Run | null });
export const here = (a: Run) => a.rooms[a.at];
export const door = (r: Room, i: number, margin = 0) =>
  point(dirs[i].x * (r.w - margin), dirs[i].z * (r.h - margin));
export const free = (r: Room, x: number, z: number, radius = 0.48) =>
  Math.abs(x) <= r.w &&
  Math.abs(z) <= r.h &&
  r.stones.every((p) => (p.x - x) ** 2 + (p.z - z) ** 2 > (0.72 + radius) ** 2);
export const templates = Array.from({ length: 48 }, (_, model) => {
  const k = model % 8,
    d = model >> 3,
    w = [6, 8, 7, 5, 7, 5, 6, 8][k] - (d % 2) * 0.35,
    h = [5, 6, 7, 7, 6, 5, 6, 7][k] - Math.floor(d / 2) * 0.25;
  const sets = [
    [],
    [[1, 1]],
    [
      [1, 1],
      [-1, -1],
      [1, -1],
      [-1, 1],
    ],
    [
      [1, 1],
      [-1, 1],
    ],
    [
      [1, -1],
      [-1, 1],
    ],
    [[1, -1]],
    [
      [1, 1],
      [-1, -1],
    ],
    [
      [1, 1],
      [-1, 1],
    ],
  ];
  return {
    model,
    w,
    h,
    rotation: 0,
    stones: sets[k].map(([x, z]) => ({
      x: x * (2 + d * 0.16) * (d % 2 ? -1 : 1),
      z: z * (2 + (k === 7 ? 2 : 0) + d * 0.15),
    })),
  };
});
function group(
  zone: number,
  tier: number,
  r: Room,
  style: number,
  rng: () => number,
) {
  const count =
    style === 8
      ? 1 + tier
      : style === 6 || style === 7
        ? 0
        : Math.min(
            Math.floor((r.w * r.h) / 3),
            [3, 4, 5, 3, 5, 9][style] + tier * 2 + Math.floor(zone / 3),
          );
  const out: Enemy[] = [];
  for (let i = 0; i < count; i++) {
    const k =
      style === 8 && !i
        ? 3
        : style === 1
          ? [2, 6][i % 2]
          : style === 0
            ? packs[zone][i % 2]
            : packs[zone][Math.floor(rng() * 4)];
    const elite =
      (style === 3 && !i) || (tier === 2 && i === 1) || (style === 8 && i === 2)
        ? Math.floor(rng() * 6)
        : -1;
    for (let n = 0; n < 128; n++) {
      const x = k === 3 ? 0 : (rng() - 0.5) * (2 * r.w - 2),
        z = k === 3 ? 2 : (rng() - 0.5) * (2 * r.h - 2);
      if (
        !free(r, x, z, 1) ||
        Math.hypot(x, z) < 1.7 ||
        out.some((e) => Math.hypot(e.x - x, e.z - z) < 1.25) ||
        dirs.some(
          (_, j) => Math.hypot(door(r, j).x - x, door(r, j).z - z) < 2.7,
        )
      )
        continue;
      const m = spawn(k, x, z, elite);
      m.cd = 1.35 + i * 0.07;
      out.push(m);
      break;
    }
  }
  return out;
}
function layout(
  seed: number,
  zone: number,
  tier: number,
  fallback = false,
): Run {
  const rng = random(seed),
    n = fallback ? 6 : 6 + Math.floor(rng() * 3),
    sign = rng() < 0.5 ? 1 : -1,
    rooms: Room[] = [];
  function room(x: number, z: number, kind: number, event = -1) {
    const t = templates[zone * 8 + kind],
      id = rooms.length;
    const style =
      kind === 7
        ? 8
        : kind === 0
          ? 6
          : kind === 4
            ? 3
            : kind > 4
              ? 7
              : kind === 3
                ? 1
                : Math.floor(rng() * 3) + (rng() < 0.35 ? 3 : 0);
    const r: Room = {
      ...t,
      x,
      z,
      id,
      kind,
      doors: [-1, -1, -1, -1],
      event,
      style,
      seen: id === 0,
      state: "idle",
      clock: 0,
      time: 0,
      step: 0,
      hits: 0,
      clue: Math.floor(rng() * 3),
      risk:
        kind > 0 && kind !== 5 && kind !== 6
          ? point((rng() < 0.5 ? -1 : 1) * (t.w - 1.75), -2)
          : null,
      loot: [],
      enemies: [],
    };
    if (r.risk && !free(r, r.risk.x, r.risk.z, 0.9))
      r.risk = point(2.2, -r.h + 1.25);
    if (style !== 4) r.enemies = group(zone, tier, r, style, rng);
    else {
      r.state = "warning";
      r.time = 2.4;
    }
    rooms.push(r);
    return id;
  }
  function link(i: number, j: number) {
    const a = rooms[i],
      b = rooms[j],
      k = dirs.findIndex((v) => v.x === b.x - a.x && v.z === b.z - a.z);
    a.doors[k] = j;
    b.doors[(k + 2) % 4] = i;
  }
  const deck = [1, 2, 3, 4];
  for (let i = 3; i; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  for (let i = 0; i < n; i++) {
    room(0, i, i === 0 ? 0 : i === n - 1 ? 7 : deck[(i - 1) % 4]);
    if (i) link(i - 1, i);
  }
  const a = 1 + Math.floor(rng() * (n - 3)),
    b = n - 2;
  link(a, room(sign, a, 6, Math.floor(rng() * 12)));
  link(n, room(2 * sign, a, 5, 2));
  link(
    b,
    room(-sign, b, 6, (rooms[n].event + 1 + Math.floor(rng() * 11)) % 12),
  );
  if (!fallback && rng() < 0.7) {
    link(n + 2, room(-sign, b - 1, 4));
    link(n + 3, b - 1);
  }
  if (!fallback && rng() < 0.5) link(1, room(-sign, 1, 5, 2));
  if (!fallback && rng() < 0.45)
    link(n + 1, room(sign * 3, a, 6, Math.floor(rng() * 12)));
  if (!fallback && rng() < 0.55) {
    rooms[b].doors[0] = -1;
    rooms[n - 1].doors[2] = -1;
    rooms[n - 1].x = sign;
    rooms[n - 1].z = b;
    link(b, n - 1);
  }
  return {
    v: 1,
    seed,
    zone,
    tier,
    rooms,
    at: 0,
    boss: n - 1,
    finished: false,
    fallback,
    buff: 0,
    duration: 0,
    hero: { x: 0, z: -2, hp: 1, mp: 1, cd: [] },
    rng: seed,
  };
}
export function valid(a: Run, initial = false) {
  const rooms = a.rooms;
  if (
    a.v !== 1 ||
    !regions[a.zone] ||
    !difficulties[a.tier] ||
    !Array.isArray(rooms) ||
    rooms.length < 8 ||
    rooms.length > 14 ||
    !rooms[a.at] ||
    rooms[0].kind !== 0 ||
    rooms[a.boss]?.kind !== 7 ||
    rooms.filter((r) => r.kind === 7).length !== 1 ||
    !rooms.some((r) => r.kind === 5 && r.event === 2) ||
    rooms.filter((r) => r.kind === 6).length < 2
  )
    return false;
  if (
    !Number.isInteger(a.seed) ||
    !Number.isInteger(a.rng) ||
    !Number.isInteger(a.zone) ||
    !Number.isInteger(a.tier) ||
    !Number.isInteger(a.at) ||
    !Number.isInteger(a.boss) ||
    !Number.isFinite(a.duration) ||
    a.duration < 0 ||
    a.duration > 65 ||
    ![0, 1, 2, 3].includes(a.buff) ||
    typeof a.finished !== "boolean"
  )
    return false;
  const h = a.hero;
  if (
    ![h.x, h.z, h.hp, h.mp, ...h.cd].every(Number.isFinite) ||
    h.hp < 0 ||
    h.mp < 0 ||
    !free(here(a), h.x, h.z, 0.3)
  )
    return false;
  const visited = new Set([0]),
    cells = new Set<string>();
  for (const id of visited) {
    const r = rooms[id],
      key = r.x + "/" + r.z;
    if (
      cells.has(key) ||
      r.id !== id ||
      r.model !== a.zone * 8 + r.kind ||
      !templates[r.model] ||
      r.doors.length !== 4 ||
      r.w < 4 ||
      r.h < 4 ||
      r.w > 8 ||
      r.h > 7 ||
      r.stones.some((p) => Math.min(Math.abs(p.x), Math.abs(p.z)) < 1.9) ||
      (r.risk && Math.min(Math.abs(r.risk.x), Math.abs(r.risk.z)) < 1.9)
    )
      return false;
    if (
      !["idle", "warning", "active", "failed", "done"].includes(r.state) ||
      ![r.x, r.z, r.id, r.kind, r.event, ...r.doors].every(Number.isInteger) ||
      ![r.w, r.h, r.clock, r.time, r.hits].every(Number.isFinite)
    )
      return false;
    cells.add(key);
    for (let k = 0; k < 4; k++) {
      const j = r.doors[k];
      if (j === -1) continue;
      const s = rooms[j];
      if (
        !s ||
        s.doors[(k + 2) % 4] !== id ||
        s.x !== r.x + dirs[k].x ||
        s.z !== r.z + dirs[k].z
      )
        return false;
      visited.add(j);
    }
    if (
      (r.event !== -1 && !events[r.event]) ||
      !r.loot.every((l) => validItem(l.item)) ||
      !r.enemies.every((e) => Number.isFinite(e.hp) && free(r, e.x, e.z, 0.3))
    )
      return false;
    if (
      initial &&
      ((r.kind === 7 && !r.enemies.some((e) => e.kind === 3)) ||
        r.enemies.some((e) => !free(r, e.x, e.z, 1)))
    )
      return false;
  }
  return cells.size === rooms.length;
}
export function generate(seed: number, zone: number, tier: number, tries = 4) {
  if (!Number.isInteger(seed) || !regions[zone] || !difficulties[tier])
    throw Error("地城參數錯誤");
  for (let i = 0; i < Math.min(4, tries); i++) {
    const a = layout((seed + i) >>> 0, zone, tier);
    if (valid(a, true)) return a;
  }
  const a = layout(61001, zone, tier, true);
  if (!valid(a, true)) throw Error("地城安全檢查失敗");
  return a;
}

export function clearRoom(r: Room) {
  return !r.enemies.length && r.state !== "warning" && r.state !== "active";
}
export function target(r: Room) {
  if (r.kind === 7) return point(0, r.h - 1);
  if (r.event === 7) return point((r.step - 1) * 2, 0);
  return point();
}
export const radius = [1.3, 1.5, 1.45, 1.55, 1.65, 1.5];
export const phase = (r: Room) => r.clock % 6;
export function saveHero(g: Game) {
  const a = g.data.atlas.run;
  if (!a) return;
  a.hero = { ...g.p, hp: g.hp, mp: g.mp, cd: g.cd.slice() };
  const r = here(a);
  r.enemies = g.mobs;
  r.loot = g.loot;
}
export function mount(g: Game) {
  const a = g.data.atlas.run;
  if (!a) return;
  const r = here(a);
  r.seen = true;
  g.clock = r.clock;
  g.mobs = r.enemies;
  g.loot = r.loot;
  g.p = point(a.hero.x, a.hero.z);
  g.hp = Math.min(g.max, a.hero.hp);
  g.mp = Math.min(g.mana, a.hero.mp);
  if (a.hero.cd.length === g.cd.length) g.cd = a.hero.cd.slice();
  g.random = () =>
    (a.rng = (Math.imul(1664525, a.rng) + 1013904223) >>> 0) / 4294967296;
}
export function start(g: Game, zone: number, tier: number, seed: number) {
  const d = g.data.atlas;
  if (d.run || zone >= d.unlocked || !g.hp) return false;
  d.run = generate(seed, zone, tier);
  Object.assign(d.run.hero, { hp: g.max, mp: g.mana });
  mount(g);
  g.save();
  return true;
}
export function travel(g: Game, k: number) {
  const a = g.data.atlas.run;
  if (!a || !g.hp || g.action >= 0) return false;
  const r = here(a),
    id = r.doors[k];
  if (!a.rooms[id] || !clearRoom(r) || dist(g.p, door(r, k)) > 1.95)
    return false;
  saveHero(g);
  a.at = id;
  const next = here(a);
  Object.assign(a.hero, door(next, (k + 2) % 4, 1));
  mount(g);
  g.save();
  return true;
}
export function leave(g: Game, abandon = false) {
  const a = g.data.atlas.run;
  if (
    !a ||
    (!abandon &&
      (!a.finished ||
        !clearRoom(here(a)) ||
        a.at !== a.boss ||
        dist(g.p, target(here(a))) > 2))
  )
    return false;
  g.data.atlas.run = null;
  g.save();
  return true;
}
export function retryRun(g: Game) {
  const a = g.data.atlas.run;
  if (!a || g.hp > 0) return;
  const r = here(a);
  if (r.state === "active" || r.state === "warning") {
    r.state = "failed";
    r.time = 0;
  }
  a.at = 0;
  a.duration = 0;
  a.hero = { x: 0, z: -2, hp: g.max, mp: g.mana, cd: [] };
  mount(g);
  g.save();
}
function prize(g: Game, r: Room, num: number) {
  const a = g.data.atlas.run!,
    bases = pools[a.zone];
  g.data.materials[mineral[a.zone]] += num + a.tier;
  for (let i = 0; i < num; i++) {
    const base = bases[Math.floor(g.random() * bases.length)];
    r.loot.push({
      ...point(i * 0.52, r.kind === 7 ? r.h - 1 : 0),
      item: create(
        base,
        Math.max(need(base), g.data.level),
        g.random() < 0.45 + a.tier * 0.2 ? 2 : 1,
        g.random,
      ),
    });
  }
  g.emit(86, g.p);
}
export function spoils(g: Game, m: Enemy) {
  const a = g.data.atlas.run!;
  if (m.kind === 3) {
    if (!a.finished) {
      a.finished = true;
      g.data.wins++;
      g.data.atlas.unlocked = Math.min(
        6,
        Math.max(g.data.atlas.unlocked, a.zone + 2),
      );
      prize(g, here(a), 2 + a.tier);
    }
  } else {
    if (g.random() < 0.18 + a.tier * 0.09 + (m.elite >= 0 ? 0.25 : 0))
      g.data.materials[mineral[a.zone]]++;
    if (g.random() < (m.elite >= 0 ? 0.4 : 0.09) + a.tier * 0.04) {
      const b = pools[a.zone][Math.floor(g.random() * 4)];
      g.loot.push({
        x: m.x,
        z: m.z,
        item: create(
          b,
          Math.max(need(b), g.data.level),
          m.elite >= 0 ? 2 : 1,
          g.random,
        ),
      });
    }
  }
}
export function interact(g: Game, choice = 0) {
  const a = g.data.atlas.run;
  if (!a || !g.hp) return "無法啟動";
  const r = here(a),
    e = r.event;
  if (
    e < 0 ||
    r.state !== "idle" ||
    !clearRoom(r) ||
    dist(target(r), g.p) > 1.95
  )
    return "靠近遺物並清空敵人";
  if (
    !Number.isInteger(choice) ||
    choice < -1 ||
    choice > (e === 7 ? 2 : [1, 6, 8].includes(e) ? 1 : 0)
  )
    return "無效選項";
  if (choice < 0) {
    r.state = "failed";
    g.save();
    return "已放棄";
  }
  if ([0, 3, 5, 9, 10, 11].includes(e)) {
    if (e === 10) {
      if (g.hp <= g.max * 0.25) return "生命不足";
      g.hp -= g.max * 0.25;
    }
    r.state = "warning";
    r.time = 2.4;
  } else {
    if (e === 1 || e === 4) {
      if (e === 1) {
        if (g.hp <= g.max * 0.15) return "生命不足";
        g.hp -= g.max * 0.15;
      }
      a.buff = e === 4 ? 3 : choice === 1 ? 2 : 1;
      a.duration = e === 4 ? 40 : 65;
    } else if (e === 6) {
      const d = g.data.materials;
      if (d[0] < 12) return "鐵砂不足";
      d[0] -= 12;
      d[choice === 1 ? 5 : 3] += 2;
    } else if (e === 7) {
      if (choice !== (r.clue + r.step) % 3) r.state = "failed";
      else if (++r.step < 3) {
        g.emit(86, g.p);
        g.save();
        return "前往下一枚符印";
      } else prize(g, r, 2);
    } else if (e === 8) {
      const base = choice === 1 ? 3 : 0;
      const err = craft(g.data, 0, undefined, 0, base, g.random);
      if (err) return err;
      g.data.materials[7]++;
    } else prize(g, r, 3);
    if (r.state === "idle") r.state = "done";
    g.emit(86, g.p);
  }
  g.save();
  return r.state === "failed"
    ? "封印破碎"
    : r.state === "warning"
      ? "伏擊將至"
      : "已完成";
}
export function advanceRoom(g: Game, dt: number) {
  const a = g.data.atlas.run!,
    r = here(a);
  r.clock = g.clock;
  a.duration = Math.max(0, a.duration - dt);
  if (r.state === "warning" && (r.time -= dt) <= 0) {
    const e = r.event;
    r.state = "active";
    r.time = e === 11 ? 35 : 0;
    const enemies = group(
      a.zone,
      a.tier,
      r,
      e === 9 ? 3 : e === 3 ? 2 : e === 10 ? 5 : 4,
      g.random,
    );
    for (const m of enemies) {
      if (dist(g.p, m) < 2) m.cd = 2;
      if (e === 3) m.elite = 4;
      if (e === 9) m.elite = Math.floor(g.random() * 6);
      g.emit(86, m);
      g.mobs.push(m);
    }
    g.save();
  }
  if (r.state === "active") {
    if (!g.mobs.length) {
      r.state = "done";
      if (r.event >= 0) prize(g, r, r.event === 10 ? 4 : r.event === 9 ? 3 : 2);
      g.save();
    } else if (r.event === 11 && (r.time -= dt) <= 0) {
      r.state = "failed";
      g.save();
    }
  }
  if (r.risk) {
    const t = phase(r),
      k = a.zone;
    if (t >= 2.5 && t - dt < 2.5) g.emit(80 + k, r.risk, r.risk, radius[k]);
    if (t < 2.5) r.hits = 0;
    if (t >= 2.5 && t < 4.1 && dist(g.p, r.risk) < radius[k]) {
      if (k === 3) g.chill = Math.max(g.chill, 0.75);
      if (r.hits <= r.clock && g.immune <= 0) {
        const repeat = k === 4 || k === 2;
        r.hits = r.clock + (repeat ? 0.45 : 2);
        const v = Math.ceil(
          g.max * (repeat ? 0.032 : 0.12) * (1 + a.tier * 0.25),
        );
        const blocked = Math.min(v, g.shield);
        g.shield -= blocked;
        g.hp = Math.max(0, g.hp - v + blocked);
        g.emit(9, g.p, g.p, 0, v - blocked);
      }
    }
  }
}
const routes = new WeakMap<Room, Map<number, P[]>>();
export function clearLine(r: Room, a: P, b: P, size: number) {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  return r.stones.every((o) => {
    const t = Math.max(
      0,
      Math.min(
        1,
        ((o.x - a.x) * dx + (o.z - a.z) * dz) / (dx * dx + dz * dz || 1),
      ),
    );
    return (
      (o.x - a.x - t * dx) ** 2 + (o.z - a.z - t * dz) ** 2 > (size + 0.72) ** 2
    );
  });
}
export function waypoint(r: Room, a: P, b: P, size = 0.48) {
  if (clearLine(r, a, b, size)) return b;
  let cache = routes.get(r);
  if (!cache) routes.set(r, (cache = new Map()));
  let way = cache.get(size);
  if (!way) {
    way = [point()];
    for (const o of r.stones)
      for (let i = 0; i < 8; i++) {
        const x = o.x + Math.cos((i * Math.PI) / 4) * (size + 0.98),
          z = o.z + Math.sin((i * Math.PI) / 4) * (size + 0.98);
        if (free(r, x, z, size)) way.push(point(x, z));
      }
    cache.set(size, way);
  }
  const queue = [a],
    first = [a],
    seen = new Set<P>();
  for (let i = 0; i < queue.length; i++) {
    if (i && clearLine(r, queue[i], b, size)) return first[i];
    for (const p of way)
      if (!seen.has(p) && clearLine(r, queue[i], p, size)) {
        seen.add(p);
        queue.push(p);
        first.push(i ? first[i] : p);
      }
  }
  return a;
}
