import {
  bases,
  mods,
  typesOf,
  slots,
  slot,
  rank,
  innate,
  core,
  families,
  techniques,
  need,
  two,
  dual,
  pool,
  range,
  boons,
  relicBase,
  relics,
  quarry,
  actions,
  materials,
  cost,
  heat,
} from "../src/arsenal.ts";
const prop = ([k, v]) => mods[k] + " +" + v;
const out = console.log;
out("# M04｜裝備圖鑑與製作表\n");
out(
  "由 node scripts/catalog.mjs 讀取遊戲資料表生成。裝備 ID 0–11 與詞綴 ID 0–19 沿用 M03。既有舊物保留原數值。\n",
);
out(
  "|ID|基底|類型|部位|需求等級|基礎|固有|主手技法|\n|---:|---|---|---|---:|---|---|---|",
);
bases.forEach((x, b) =>
  out(
    "|" +
      [
        b,
        x,
        families[typesOf[b]],
        two(b) ? "雙手" : dual(b) ? "主手或雙持" : slots[slot(b)],
        need(b),
        prop(core(b)),
        prop(innate(b)),
        techniques[typesOf[b]] ?? "",
      ].join("|") +
      "|",
  ),
);
out("\n## 指定狩獵\n\n傳奇需求等級 1。成對排列，效果無需兩件同時穿戴。\n");
out("|ID|名稱|基底|獵物|專屬規則|\n|---:|---|---|---|---|");
relics.forEach((x, j) =>
  out(
    "|" +
      [
        j,
        x,
        bases[relicBase[j]],
        [
          "朽骨",
          "剝影者",
          "咒葬師",
          "重甲守衛",
          "狂襲獸",
          "腐敗法師",
          "盾衛",
          "幽魂刺客",
          "裂界召喚者",
        ][j >> 1] ?? "沉鐘之王",
        boons[j],
      ].join("|") +
      "|",
  ),
);
out("\n## 熔爐\n\n|操作|成本|承載消耗|\n|---|---|---:|");
actions.forEach((x, j) =>
  out(
    "|" +
      x +
      "|" +
      (cost(j)
        .map((n, k) => (n ? materials[k] + " ×" + n : ""))
        .filter(Boolean)
        .join("、") || "回收") +
      "|" +
      heat[j] +
      "|",
  ),
);
out(
  "\n## 詞綴\n\n隨機欄最多兩前、兩後。同組互斥。T5 至 T1 分別要求物等至少 1、2、3、5、8，權重 35、25、12、5、1。T1 僅來自掉落，校準可保留階級。\n",
);
out(
  "|ID|詞綴|類別|互斥組|物等|權重|部位|T5|T4|T3|T2|T1|\n|---:|---|---|---:|---:|---:|---|---|---|---|---|---|",
);
pool.forEach((x, j) =>
  out(
    "|" +
      [
        j,
        x.name,
        x.prefix ? "前" : "後",
        x.group,
        x.min,
        x.weight,
        x.slots.length === 9 ? "全部" : x.slots.map((n) => slots[n]).join("、"),
        ...[5, 4, 3, 2, 1].map((t) => range(j, t).join("–")),
      ].join("|") +
      "|",
  ),
);
