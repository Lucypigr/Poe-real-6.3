import { mods } from "./arsenal";
import { paths } from "./grimoire";
export type Plan = { ids: number[]; job: number };
export const empty = (): Plan => ({ ids: [], job: -1 });
export const blankStars = () => ({
  ...empty(),
  v: 1,
  plans: Array<Plan | null>(5).fill(null),
});
export const points = (lv: number) => Math.min(60, lv * 4 - 2);
export const rank = (lv: number) =>
  Number(lv >= 3) + Number(lv >= 6) + Number(lv >= 10);
export const domains = "鐵誓 逐星 霜雷 燼瘟 魂契 血衛".split(" ");
export const inks = [
  "#ff7968",
  "#ddeaff",
  "#63ceff",
  "#acc879",
  "#ca98ff",
  "#ebb659",
];
export const cores =
  "山脈崩解 無息刃舞 無界星軌 災印共鳴 雷獄循環 永凍碎界 焚魂餘燼 萬毒歸潮 永夜軍團 唯一巨靈 鮮血誓約 不滅反擊".split(
    " ",
  );
export const rules = [
  "重擊前方追加 55% 震波，攻速加成減半",
  "1.5 秒內連攻每層加快 6%，上限五層，停手歸零",
  "直線主彈折返一次，投射直擊威力減 15%",
  "災厄符印引爆兩枚鄰近副印，各 35%，不可遞迴",
  "雷鏈感電 3 秒，再次命中感電目標放電 60%，間隔 0.5 秒",
  "冰擊兩次凍結並碎裂，首領改受額外傷害，間隔 0.7 秒",
  "火擊點燃 5 秒，直接火傷降低 15%",
  "瘟疫與毒擊疊毒至七層，傳給一名近敵，間隔 1 秒",
  "多一召喚，三僕集結時協攻，個體威力減 15%",
  "僅容一尊巨像，雙倍生命、強化重擊，禁用其他召喚，與幽冥領主、永夜軍團互斥",
  "非血魔法消耗四成轉生命，付血技能威力提高 22%",
  "格擋累積反擊至三層，每層加強反震，間隔 0.8 秒，六秒消退",
];
export const jobs =
  "裂山戰將 夜刃行者 星痕獵手 災印編織者 雷獄使徒 霜墓祭司 焚界術士 腐魂疫師 幽冥領主 巨靈契師 血誓騎士 鐵壁裁決者".split(
    " ",
  );
export const arts = [
  ["重擊破甲 4 秒", "重擊命中護盾 +8 / 秒", "重擊追加 45% 餘震"],
  ["攻擊暴擊回靈 4", "暴擊縮短該攻擊冷卻 0.15 秒", "暴擊追刃 55% / 0.4 秒"],
  ["直線主彈穿透 +1", "投射命中緩速 1 秒", "投射分岔 / 0.5 秒"],
  ["符印 2 秒自爆", "爆炸破甲 4 秒", "印心延爆 60%"],
  [
    "雷鏈感電 4 秒，再次雷擊增傷 12%",
    "雷鏈命中回靈 3 / 0.4 秒",
    "感電時跨敵跳雷 50% / 0.5 秒",
  ],
  ["霜擊緩速延長 50%", "緩速敵受冰擊結盾 6 / 0.6 秒", "冰擊碎裂波及近敵 45%"],
  ["火傷點燃", "火擊續燃時回靈 3 / 秒", "點燃擴散兩敵 / 秒"],
  ["瘟疫附雙毒", "帶毒目標受擊破甲", "瘟疫傳播加深兩代"],
  ["軍團增員一名", "軍團攻擊回靈 2", "軍團消亡爆裂 70%"],
  ["巨像生命 +50%", "巨像重擊破甲", "重擊結盾 12"],
  ["引導汲取轉盾 5 / 0.5 秒", "引導命中回靈 2", "引導重擊受傷敵追加 50% / 秒"],
  ["格擋回靈 6", "格擋結盾 10", "格擋追加 55% 反擊 / 0.6 秒"],
];
export const guides = [0, 1, 2, 10, 3, 4, 5, 6, 8, 9, 7, 11].map(
  (i) => paths[i],
);
export const gear = [
  "戰錘 · 重擊｜蓄力怕打斷",
  "匕首 · 暴率｜需連攻",
  "弓 · 分裂傷｜注意射角",
  "法器 · 陷阱｜需預判",
  "雷杖 · 雷鏈增幅｜單敵少跳",
  "魔杖 · 冰碎｜需暖機",
  "法杖 · 燃傷｜敵離場減傷",
  "匕首 · 毒傷｜疊層慢",
  "白骨杖 · 軍團｜怕清場",
  "法器 · 巨像｜追敵慢",
  "單手劍 · 吸血｜留意血量",
  "盾 · 格擋｜需迎擊",
];
// Radial order from the hub. Each sector has six spokes and five orbits.
const tracks = [
  [
    22, 20, 3, 40, 42, 23, 24, 29, 25, 7, 21, 8, 53, 28, 81, 48, 46, 47, 22, 24,
    89, 40, 42, 23, 29, 0, 16, 9, 0, 49,
  ],
  [
    50, 51, 52, 96, 4, 53, 54, 55, 44, 41, 26, 17, 58, 59, 56, 68, 57, 98, 50,
    51, 52, 96, 27, 53, 54, 0, 44, 4, 0, 16,
  ],
  [
    32, 36, 43, 31, 63, 38, 41, 13, 35, 12, 64, 83, 84, 48, 34, 49, 66, 53, 32,
    36, 7, 31, 38, 64, 35, 0, 41, 63, 0, 34,
  ],
  [
    30, 62, 39, 60, 67, 33, 37, 65, 41, 68, 66, 85, 82, 11, 53, 34, 17, 91, 30,
    62, 39, 60, 67, 68, 65, 0, 37, 33, 0, 66,
  ],
  [
    74, 70, 73, 75, 71, 72, 78, 79, 45, 86, 3, 94, 76, 77, 41, 17, 5, 90, 74,
    72, 73, 75, 71, 79, 70, 0, 45, 86, 0, 3,
  ],
  [
    1, 9, 69, 80, 88, 3, 94, 95, 6, 81, 99, 86, 87, 91, 28, 82, 83, 84, 1, 9,
    69, 80, 88, 3, 94, 0, 87, 99, 0, 86,
  ],
];
const accents = [
  [29, 53, 6, 48, 49, 40, 24, 0, 22, 7, 0, 47],
  [54, 52, 55, 68, 98, 57, 58, 0, 56, 96, 0, 59],
  [36, 48, 84, 64, 12, 83, 13, 0, 32, 38, 0, 31],
  [39, 65, 82, 66, 85, 60, 62, 0, 30, 67, 0, 68],
  [79, 45, 78, 71, 75, 76, 77, 0, 74, 72, 0, 75],
  [95, 6, 91, 99, 49, 81, 9, 0, 85, 88, 0, 80],
];
const value = (k: number) =>
  [7, 9, 48, 49, 80, 90, 91, 92, 6, 5].includes(k)
    ? 1
    : [
          16, 17, 40, 41, 42, 43, 44, 45, 46, 81, 82, 83, 84, 85, 87, 89, 94,
        ].includes(k)
      ? 3
      : 6;
const traits: Record<number, string> = {
  19: "重擊命中回靈 2 / 秒",
  24: "連斬暴擊獲盾 3 / 秒",
  49: "直線主彈穿透 +1",
  54: "符印命中緩速 1 秒",
  79: "雷鏈感電 3 秒",
  84: "裂刃轉冰傷",
  109: "燃燒擊殺回靈 3",
  114: "瘟疫附毒",
  139: "軍團初始護盾 4",
  144: "巨像重擊緩速 1 秒",
  169: "汲取命中回靈 1 / 秒",
  174: "格擋恢復 3 生命",
};
export const nodes = tracks.flatMap((track, d) =>
  track.map((k, i) => {
    const id = d * 30 + i + 1,
      lane = i % 6,
      row = Math.floor(i / 6),
      core = i === 25 || i === 28 ? 2 * d + Number(i === 28) : -1,
      level = row + 1;
    const attrs =
      core >= 0
        ? []
        : (row < 3 ? [k] : [k, accents[d][i - 18]]).map((a) => [a, value(a)]);
    const name =
      core >= 0
        ? cores[core]
        : ["初燧", "巡弧", "秘紋", "聖痕", "冠冕"][row] + "・" + mods[k];
    const text =
      core >= 0
        ? rules[core]
        : attrs.map(([a, v]) => mods[a] + " +" + v).join(" / ") +
          (traits[id] ? " · " + traits[id] : "");
    const links: number[] = [];
    if (row) links.push(id - 6);
    else if (lane === 1 || lane === 4) links.push(0);
    if (row < 4) links.push(id + 6);
    if (lane) links.push(id - 1);
    if (lane < 5) links.push(id + 1);
    if (row === 2 && lane === 0) links.push(((d + 5) % 6) * 30 + 18);
    if (row === 2 && lane === 5) links.push(((d + 1) % 6) * 30 + 13);
    return { id, d, lane, row, core, level, attrs, name, text, links };
  }),
);
export const node = (id: number) => nodes[id - 1];
const legion = nodes.find((n) => n.core === 8)!.id;
const colossus = nodes.find((n) => n.core === 9)!.id;
export function conflict(p: Plan) {
  return p.ids.includes(colossus) && (p.job === 8 || p.ids.includes(legion));
}
export function repair(raw: any, lv: number): Plan {
  const ids: number[] = [],
    pending = new Set<number>(Array.isArray(raw?.ids) ? raw.ids : []);
  const job =
    Number.isInteger(raw?.job) && raw.job >= 0 && raw.job < 12 && rank(lv)
      ? raw.job
      : -1;
  if (job === 8 || pending.has(legion)) pending.delete(colossus);
  const seen = new Set([0]);
  for (let size = -1; size !== ids.length;) {
    size = ids.length;
    for (const n of nodes)
      if (
        pending.has(n.id) &&
        !seen.has(n.id) &&
        n.level <= lv &&
        n.links.some((x) => seen.has(x)) &&
        ids.length < points(lv)
      ) {
        ids.push(n.id);
        seen.add(n.id);
      }
  }
  return { ids, job };
}
export function legal(p: Plan, lv: number) {
  const q = repair(p, lv);
  return p.job === q.job && p.ids.length === q.ids.length;
}
export function readStars(raw: any, level: number) {
  if (raw?.v !== undefined && raw.v !== 1) throw Error("星脈版本不支援");
  return {
    ...blankStars(),
    ...repair(raw, level),
    plans: Array.from({ length: 5 }, (_, i) =>
      raw?.plans?.[i] ? repair(raw.plans[i], 16) : null,
    ),
  };
}
export function fee(a: Plan, b: Plan, lv: number) {
  return lv < 8
    ? 0
    : Math.ceil(a.ids.filter((x) => !b.ids.includes(x)).length / 5) +
        (a.job >= 0 && a.job !== b.job ? 2 : 0);
}
export function recommended(j: number, lv: number): Plan {
  const offset = Math.floor(j / 2) * 30;
  const ids: number[] = [];
  for (const base of [
    offset,
    [150, 30, 0, 90, 30, 150, 60, 150, 90, 0, 90, 0][j],
    [30, 150, 60, 60, 90, 90, 150, 60, 150, 150, 0, 60][j],
    [60, 60, 150, 150, 150, 0, 30, 30, 0, 60, 60, 30][j],
  ])
    for (const lane of j % 2 ? [4, 3, 5, 2] : [1, 0, 2, 3])
      for (let row = 0; row < Math.min(5, lv); row++) {
        const id = base + row * 6 + lane + 1;
        if (
          ids.length < points(lv) &&
          !(row === 4 && base !== offset && lane % 3 === 1)
        )
          ids.push(id);
      }
  return repair({ ids, job: j }, lv);
}
