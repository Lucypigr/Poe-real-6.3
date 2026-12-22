// Stable IDs. The first twelve bases and twenty stats belong to the original save.
export const slots = "兵器 衣甲 足具 指環 頭盔 手套 副手 腰帶 項鍊".split(" ");
export const families =
  "單手劍 戰斧 鐮刀 雙手劍 戰錘 匕首 長弓 法杖 魔杖 胸甲 鞋子 戒指 頭盔 手套 盾牌 腰帶 項鍊 法器".split(
    " ",
  );
export const bases = (
  "夜誓劍 斷罪斧 燼鐮 殉道甲 灰羽衣 墓衛鎧 荒途靴 輕羽靴 夜行靴 殘月戒 燭骨戒 血珀戒 " +
  "晨星劍 沉鐘劍 黑棘大劍 灰堡巨刃 守誓重劍 裂盾斧 斬首斧 鐵禱錘 碎岩錘 日蝕錘 蛇牙 暮刃 骨刺 鴉木弓 弦月弓 哀歌弓 荒火杖 雷楔杖 白骨杖 霜杖 星芒杖 蝕心杖 " +
  "玄鐵甲 巡禮靴 玄曜戒 祭司冠 棘盔 白銀盔 夜梟盔 皮護手 刃爪 符文護手 鐵鱗手甲 風鷹盾 聖墓盾 棘盾 獄門盾 旅者帶 赤金帶 祭火帶 夜織帶 雨滴墜 骨珠鏈 心焰墜 暗星鏈 烙印書 亡魂燈 碎星鏡 黑日球"
).split(" ");
export const mods = (
  "威力 生命 靈力 護甲 迅捷 回靈 再生 暴率 暴傷 吸血 斬擊 焚葬 霜槍 連鎖 旋風 突進 冷卻 節能 歷練 處決 " +
  "物傷 近戰 重擊 連斬 破甲追擊 近身 遠襲 滿血突擊 負傷奮戰 物理穿甲 " +
  "火傷 冰傷 雷傷 闇傷 法術 元素 雷鏈增幅 隕星 冰碎 火場 " +
  "攻速 施速 近戰暴率 法暴 投射暴率 召喚暴率 低血暴率 首擊暴傷 暴擊回靈 暴擊護盾 " +
  "投射威力 彈速 射程 範圍 分裂傷 返程傷 連射 箭雨 散射 穿魂 " +
  "毒傷 流血 燃傷 緩速時間 凍結時間 灼燒追擊 異常增傷 瘟疫 持續時間 引導汲血 " +
  "召喚威力 召喚生命 召喚攻速 召喚時長 軍團 巨像 火靈 獵犬 幽魂 主僕協攻 " +
  "格擋 物抗 火抗 冰抗 雷抗 腐抗 護盾增幅 低血減傷 反擊 近身減傷 " +
  "擊殺回靈 擊殺回血 擊殺護盾 靈力增幅 生命增幅 血契節制 陷阱 威誓 回避時間 護衛時間"
).split(" ");
export const typesOf = [
  0,
  1,
  2,
  9,
  9,
  9,
  10,
  10,
  10,
  11,
  11,
  11,
  0,
  0,
  3,
  3,
  3,
  1,
  1,
  4,
  4,
  4,
  5,
  5,
  5,
  6,
  6,
  6,
  7,
  7,
  7,
  8,
  8,
  8,
  9,
  10,
  11,
  ...[12, 13, 14, 15, 16, 17].flatMap((f) => [f, f, f, f]),
];
export const slot = (b: number) =>
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 6][typesOf[b]];
export const two = (b: number) => [3, 6, 7].includes(typesOf[b]);
export const dual = (b: number) => [0, 1, 5, 8].includes(typesOf[b]);
export const rank = (b: number) =>
  typesOf.slice(0, b).filter((f) => f === typesOf[b]).length;
export const need = (b: number) => (b < 12 ? 1 : 1 + rank(b));
// Specific techniques are gated by the weapon. Core skills stay universal.
export const techniques = [
  "連斬起手快 15%",
  "近戰對低血目標額外處決 18%",
  "旋斬範圍 +20%",
  "蓄力技能威力 ×1.18",
  "重擊破甲四秒",
  "近戰暴擊回靈 4",
  "直射彈額外穿透一人",
  "法術範圍 +12%",
  "法術耗靈 -12%",
];
const signatures = [
  [40, 23, 80],
  [24, 29, 19],
  [21],
  [22, 20, 47],
  [53, 22, 24],
  [7, 60, 61],
  [50, 51, 52],
  [30, 32, 70],
  [31, 41, 33],
  [3, 41, 86, 1],
  [4, 98, 63, 87],
  [7, 40, 9, 53],
  [2, 80, 84, 86],
  [40, 42, 41, 20],
  [80, 81, 88, 89],
  [1, 3, 82, 94],
  [5, 95, 93, 67],
  [96, 74, 36, 75],
];
export const innate = (b: number) => [
  signatures[typesOf[b]][rank(b)],
  4 + rank(b),
];

export const core = (b: number) => [
  [0, 1, 4, 2, 3, 0, 3, 1, 2][slot(b)],
  4 + rank(b) * 2 + (two(b) ? 4 : 0),
];
export const relics =
  "裂城者 地脈戰甲 飲夜雙刃 疾影護手 星墜長弓 回響指環 雷獄法杖 風暴之眼 霜墓權杖 寒寂王冠 焚界之杖 灰燼聖衣 腐王匕首 瘟疫之心 血誓之刃 赤脈項鍊 亡者號令 骸骨之契 巨靈核心 守墓者之印 深淵刻印 災厄法器 不屈壁壘 逆刃王冠".split(
    " ",
  );
export const relicBase = [
  20, 5, 23, 42, 27, 10, 29, 53, 31, 37, 28, 4, 22, 56, 12, 54, 30, 11, 60, 9,
  36, 57, 48, 40,
];
export const boons =
  "重擊延伸半威力震波|重擊後免傷0.35秒|三連暴擊追加一擊|連斬後下次直擊追加60%|首擊分出兩箭|直射彈道回返一次|雷擊標記兩秒並向鄰敵跳電|每第三次雷鏈命中爆發|冰擊碎裂受緩速敵人|冰擊延長緩速並得護盾|火擊點燃並蔓延至兩人|燃燒者死亡爆出餘燼|連擊疊毒最多五層|毒殺向兩人傳毒|耗血獲等量護盾|吸血時積累護盾|直擊號令一名亡靈追打|召喚消散時震爆|巨像重擊追加震盪|巨像在側分攤一半傷害|引爆後在近敵追加一次爆炸|符印一秒後自動爆破|格擋後再反擊一次|格擋反擊命中獲盾".split(
    "|",
  );
export const materials = "鐵砂 靈灰 星屑 晶核 銀露 封蠟 淨鹽 餘燼".split(" ");
export const actions = "鍛造 蝕刻 重鑄 精煉 校準 封印 洗除 分解".split(" ");
export type Item = {
  base: number;
  tier: number;
  props: number[][];
  level?: number;
  ember?: number;
  seal?: number;
  lock?: boolean;
  unique?: number;
};
export const label = (i: Item) =>
  i.unique == null ? bases[i.base] : relics[i.unique];
export const blank = () => ({
  vault: [] as Item[],
  materials: materials.map(() => 0),
  filter: {
    tier: 0,
    level: 0,
    slot: -1,
    base: -1,
    mod: -1,
    grade: 5,
    path: -1,
  },
});
export type Stock = ReturnType<typeof blank> & {
  level: number;
  bag: Item[];
  gear: (Item | null)[];
};
export const focus = [
  [22, 53, 24],
  [7, 8, 40],
  [50, 51, 54],
  [32, 36, 13],
  [31, 38, 64],
  [30, 62, 39],
  [60, 67, 66],
  [9, 69, 95],
  [70, 74, 73],
  [75, 71, 72],
  [96, 53, 68],
  [78, 80, 88],
];
export const gradeAt = (t: number) => [0, 8, 5, 3, 2, 1][t];
export const pool = mods.map((name, k) => ({
  name,
  prefix: k % 2 === 0,
  group: Math.floor(k / 2),
  min: k < 20 ? 1 : 1 + (k % 3),
  weight: 10 - (k % 5) * 2,
  slots:
    k >= 80 && k < 90
      ? [1, 2, 3, 4, 6, 7, 8]
      : k >= 20 && k < 60
        ? [0, 3, 4, 5, 6, 8]
        : k >= 70 && k < 80
          ? [0, 1, 3, 4, 6, 8]
          : slots.map((_, i) => i),
}));
export function range(k: number, t: number) {
  const unit = [
    5, 6, 7, 9, 42, 43, 44, 45, 46, 48, 49, 80, 90, 91, 92,
  ].includes(k)
    ? 1
    : k === 1
      ? 4
      : 2;
  return [1 + (5 - t) * unit, (6 - t) * unit + 1];
}
type RNG = () => number;
const pick = (rng: RNG, n: number) => Math.min(n - 1, Math.floor(rng() * n));
function weighted(ids: number[], weight: (id: number) => number, rng: RNG) {
  let x = rng() * ids.reduce((s, k) => s + weight(k), 0);
  return ids.find((k) => (x -= weight(k)) < 0) ?? ids[ids.length - 1];
}
export function legal(i: Item, k: number) {
  const a = pool[k],
    rolls = i.props.slice(1);
  return (
    a &&
    a.min <= (i.level ?? 1) &&
    a.slots.includes(slot(i.base)) &&
    k !== i.props[0][0] &&
    !rolls.some(([m]) => pool[m].group === a.group) &&
    rolls.filter(([m]) => pool[m].prefix === a.prefix).length < 2
  );
}
function extra(i: Item, rng: RNG, craft = false) {
  const options = pool.map((_, k) => k).filter((k) => legal(i, k));
  const k = weighted(options, (k) => pool[k].weight, rng),
    t = weighted(
      [5, 4, 3, 2, 1].filter(
        (n) => gradeAt(n) <= i.level! && (!craft || n > 1),
      ),
      (n) => [0, 1, 5, 12, 25, 35][n],
      rng,
    );
  const [a, b] = range(k, t);
  i.props.push([k, a + pick(rng, b - a + 1), t]);
}
export function create(
  base: number,
  level: number,
  tier: number,
  rng: RNG,
  unique?: number,
): Item {
  const i: Item = {
    base,
    level,
    tier,
    props: [core(base)],
    ember: unique == null ? 10 : 0,
  };
  if (unique != null) i.unique = unique;
  const total = [0, 1, 3, 2][tier];
  for (let n = 0; n < total; n++) extra(i, rng);
  return i;
}
// The first three monster families and six expedition families each guard a pair.
export const quarry = [0, 1, 2, 4, 5, 6, 7, 8, 9];
export function drop(rng: RNG, level: number, kind: number, elite = -1) {
  const boss = kind === 3,
    rare = elite >= 0,
    il = Math.min(
      100,
      level + Number(kind >= 4) + Number(rare) + 2 * Number(boss),
    );
  const p = rng(),
    tier =
      boss || p < (rare ? 0.13 : 0.032)
        ? 3
        : p < (rare ? 0.59 : 0.26)
          ? 2
          : p < 0.68
            ? 1
            : 0;
  if (tier === 3) {
    const home = quarry.indexOf(kind) * 2;
    const u = boss ? 18 + pick(rng, 6) : home + pick(rng, 2);
    return create(relicBase[u], il, 3, rng, u);
  }
  const b = weighted(
    typesOf.map((_, j) => j).filter((j) => need(j) <= level),
    (j) =>
      (need(j) === Math.min(4, il) ? 7 : 4) *
      (slot(j) === (rare ? elite : kind) % 9 ? 3 : 1),
    rng,
  );
  return create(b, il, tier, rng);
}
export function reward(d: Stock, kind: number, elite: number, rng: RNG) {
  const bonus = kind === 3 ? 4 : elite >= 0 ? 2 : 1;
  d.materials[0] += bonus + 1;
  d.materials[7] += bonus;
  d.materials[1 + ((kind + (elite < 0 ? 0 : elite)) % 6)] += bonus;
  d.materials[1 + pick(rng, 6)]++;
}
export function visible(i: Item, f: Stock["filter"]) {
  if (i.tier === 3 || i.lock) return true;
  return (
    i.tier >= f.tier &&
    need(i.base) >= f.level &&
    (f.slot < 0 || slot(i.base) === f.slot) &&
    (f.base < 0 || f.base === i.base) &&
    ((f.mod < 0 && f.path < 0 && f.grade === 5) ||
      i.props
        .slice(1)
        .some(
          ([k, , t]) =>
            (t ?? 5) <= f.grade &&
            (f.mod < 0 || k === f.mod) &&
            (f.path < 0 || focus[f.path].includes(k)),
        ))
  );
}
export function fitsHand(main: number | undefined, off: number | undefined) {
  return (
    off == null ||
    (!two(main ?? -1) &&
      (slot(off) === 6 || (main != null && dual(main) && dual(off))))
  );
}
export function wear(d: Stock, index: number, left = false) {
  const i = d.bag[index];
  if (
    !Number.isInteger(index) ||
    !i ||
    (i.unique == null && need(i.base) > d.level)
  )
    return false;
  const s = left ? 6 : slot(i.base),
    gear = d.gear.slice();
  if (left && !dual(i.base)) return false;
  const back = gear[s] ? [gear[s]!] : [];
  gear[s] = i;
  if (!fitsHand(gear[0]?.base, gear[6]?.base)) {
    if (s !== 0) return false;
    back.push(gear[6]!);
    gear[6] = null;
  }
  if (d.bag.length + back.length - 1 > 64 && back.length > 1) return false;
  d.bag.splice(index, 1);
  d.bag.push(...back);
  d.gear = gear;
  return true;
}
export function cost(op: number) {
  const a = materials.map(() => 0);
  if (op < 7) {
    a[op] = [8, 2, 2, 4, 1, 3, 2][op];
    a[7] = [3, 1, 2, 3, 1, 2, 1][op];
  }
  return a;
}
export const heat = [0, 2, 2, 3, 1, 1, 1, 0];
export function scrap(d: Stock, items: Item[]) {
  if (
    !items.length ||
    new Set(items).size !== items.length ||
    items.some((i) => i.lock || i.tier === 3 || !d.bag.includes(i))
  )
    return false;
  for (const i of items) {
    d.bag.splice(d.bag.indexOf(i), 1);
    d.materials[0] += 1 + i.tier;
    d.materials[1] += i.tier;
    d.materials[7]++;
  }
  return true;
}
// Quote on copies. Commit both materials and item only after all constraints pass.
export function craft(
  d: Stock,
  op: number,
  item: Item | undefined,
  p: number,
  base: number,
  rng: RNG,
  preview = false,
) {
  const bill = cost(op);
  if (
    !actions[op] ||
    !Number.isInteger(op) ||
    !bases[base] ||
    !Number.isInteger(base) ||
    !Number.isInteger(p)
  )
    return "無效操作";
  if (op === 0) {
    if (d.bag.length >= 64) return "背包已滿";
    if (d.level < need(base)) return "等級不足";
  } else {
    if (
      !item ||
      !validItem(item) ||
      !d.bag.includes(item) ||
      item.lock ||
      item.tier === 3
    )
      return "收藏或傳奇受保護";
    if (op === 7) {
      if (!preview) scrap(d, [item]);
      return "";
    }
    if (!item.level) return "舊裝保留原值，可換裝或分解";
    if (item.ember! < heat[op]) return "承載量不足";
    if (op === 1 && item.props.length >= 5) return "已滿四詞綴";
    if (op >= 2 && op !== 2 && (!item.props[p] || p < 1 || p === item.seal))
      return "請選未封印詞綴";
    if (op === 2 && item.props.length <= 1 + Number(!!item.seal))
      return "沒有可重鑄詞綴";
    if (
      op === 3 &&
      (item.props[p][2] <= 2 || item.level < gradeAt(item.props[p][2] - 1))
    )
      return "已達物品等級或製作上限 T2";
    if (op === 5 && item.seal) return "已有封印";
  }
  if (bill.some((n, k) => n > d.materials[k])) return "材料不足";
  if (preview) return "";
  const i = op === 0 ? create(base, d.level, 0, rng) : structuredClone(item!);
  const prop = i.props[p];
  if (op === 1) extra(i, rng, true);
  if (op === 2) {
    const n = i.props.length,
      locked = i.seal ? i.props[i.seal] : null;
    i.props = i.props.slice(0, 1);
    if (locked) i.props.push(locked);
    while (i.props.length < n) extra(i, rng, true);
    if (locked && i.seal)
      [i.props[1], i.props[i.seal]] = [i.props[i.seal], i.props[1]];
  }
  if (op === 3 || op === 4) {
    if (op === 3) prop[2]--;
    const [lo, hi] = range(prop[0], prop[2]);
    prop[1] = lo + pick(rng, hi - lo + 1);
  }
  if (op === 5) i.seal = p;
  if (op === 6) {
    i.props.splice(p, 1);
    if (i.seal && i.seal > p) i.seal--;
  }
  i.ember = i.ember! - heat[op];
  i.tier = Math.min(2, i.props.length - 1);
  bill.forEach((n, k) => (d.materials[k] -= n));
  if (op === 0) d.bag.push(i);
  else Object.assign(item!, i);
  return "";
}

const int = (v: number, lo: number, hi: number) =>
  Number.isInteger(v) && v >= lo && v <= hi;
export function validItem(i: Item) {
  if (
    !i ||
    !int(i.base, 0, 60) ||
    !int(i.tier, 0, 3) ||
    !Array.isArray(i.props) ||
    (i.lock != null && typeof i.lock !== "boolean")
  )
    return false;
  if (i.level === undefined)
    return (
      i.ember === undefined &&
      i.seal === undefined &&
      i.unique === undefined &&
      i.base < 12 &&
      i.props.length === i.tier + 1 &&
      i.props.every(
        (p) => Array.isArray(p) && int(p[0], 0, 19) && int(p[1], 0, 29),
      )
    );
  if (
    !int(i.level, 1, 1e6) ||
    !int(i.ember!, 0, 10) ||
    i.props.length > 5 ||
    JSON.stringify(i.props[0]) !== JSON.stringify(core(i.base))
  )
    return false;
  if (i.tier === 3) {
    if (
      !int(i.unique!, 0, 23) ||
      relicBase[i.unique!] !== i.base ||
      i.ember !== 0 ||
      i.props.length !== 3
    )
      return false;
  } else if (
    i.unique !== undefined ||
    i.tier !== Math.min(2, i.props.length - 1)
  )
    return false;
  if (i.seal !== undefined && !int(i.seal, 1, i.props.length - 1)) return false;
  return i.props.every((row, n) => {
    if (!n) return true;
    if (!Array.isArray(row)) return false;
    const [k, v, t] = row;
    if (
      !int(k, 0, 99) ||
      !int(t, 1, 5) ||
      gradeAt(t) > i.level! ||
      !legal({ ...i, props: i.props.slice(0, n) }, k)
    )
      return false;
    const [a, b] = range(k, t);
    return int(v, a, b);
  });
}
export function migrate(d: Stock) {
  const def = blank();
  for (const k of ["vault", "materials", "filter"] as const)
    if (!(k in d)) Object.assign(d, { [k]: def[k] });
  if (
    !Array.isArray(d.vault) ||
    !d.vault.every(validItem) ||
    !Array.isArray(d.materials) ||
    d.materials.length !== 8 ||
    !d.materials.every((n) => int(n, 0, 1e12)) ||
    !d.filter ||
    Object.keys(def.filter).some(
      (k, i) =>
        !int(
          d.filter[k as keyof Stock["filter"]],
          [0, 0, -1, -1, -1, 1, -1][i],
          [3, 100, 8, 60, 99, 5, 11][i],
        ),
    )
  )
    throw Error("倉庫資料異常");
  if (d.gear.length === 4) d.gear.push(null, null, null, null, null);
  if (!fitsHand(d.gear[0]?.base, d.gear[6]?.base)) throw Error("副手不相容");
}
export function moveItem(d: Stock, it: Item) {
  const from = d.bag.includes(it) ? d.bag : d.vault,
    to = from === d.bag ? d.vault : d.bag;
  if (!from.includes(it) || to.length >= (to === d.bag ? 64 : 240))
    return false;
  from.splice(from.indexOf(it), 1);
  to.push(it);
  return true;
}
