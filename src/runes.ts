export const runes = [
  ["多重投射", "另射兩枚，單發威力 ×0.78", "shot"],
  ["穿透", "再貫穿 3 名敵人", "bolt"],
  ["分裂", "首擊分叉兩枚，威力 60%，不再分裂", "bolt"],
  ["額外連鎖", "最多多跳 3 次", "chain"],
  ["擴大範圍", "半徑 ×1.35", "area"],
  ["集中傷害", "半徑 ×0.75、傷害 ×1.5", "area"],
  ["快速施放", "前搖、收招與冷卻 ×0.75", "all"],
  ["持續時間", "持續時間 ×1.5", "duration"],
  ["燃燒強化", "命中點燃，3 秒內每秒追加 25%（刷新）", "fire"],
  ["冰霜破裂", "命中減速敵人時濺射 45% 至 2 公尺內其他敵人", "cold"],
  ["生命汲取", "命中吸血 6%，擊殺再回 3 點", "all"],
  ["召喚強化", "同時召出兩名幽魂，上限 4", "minion"],
];
export const tags = [
  "area",
  "area fire",
  "shot bolt cold",
  "chain",
  "area",
  "area",
  "area",
  "shot bolt",
  "area shot",
  "area fire duration",
  "area cold duration",
  "duration minion",
];
export const notes = [
  "前方扇形斬擊",
  "目標區域爆燃",
  "冰槍命中緩速 2 秒",
  "依序跳向最多 5 個敵人",
  "環身掃擊",
  "衝刺 4.4 公尺，無敵 0.45 秒",
  "蓄力震碎前方地面",
  "直線穿透 4 個目標",
  "落下 7 支箭，逐箭判定",
  "火圈每半秒灼燒，持續 4 秒",
  "每半秒積霜，3 層凍結，2 秒後引爆",
  "幽魂自主索敵，每 0.8 秒攻擊，存續 9 秒",
];
export const builds = [
  ["近戰", 6, 4, 10],
  ["燃燒", 9, 8, 7],
  ["冰霜", 10, 9, 4],
  ["連鎖", 3, 3, 6],
  ["投射物", 7, 0, 2],
  ["召喚", 11, 11, 7],
] as const;
export const unlock = (r: number) => 2 + Math.floor(r / 3);
export function fits(id: number, r: number) {
  return (
    !!tags[id] &&
    !!runes[r] &&
    (runes[r][2] === "all" || tags[id].split(" ").includes(runes[r][2]))
  );
}
export const elements = [
  "物理",
  "火",
  "冰",
  "雷",
  "物理",
  "闇",
  "物理",
  "闇",
  "闇",
  "火",
  "冰",
  "闇",
];
export const elites = ["迅捷", "堅甲", "燃燒", "冰霜", "雷暴", "召喚"];
export const hues = [
  "#ebff75",
  "#ffd497",
  "#ff6538",
  "#76e5ff",
  "#c89aff",
  "#73ffbc",
];
