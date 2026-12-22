import { type Game, rarity, colors, types } from "./game";
import { paths } from "./grimoire";
import {
  techniques,
  type Item,
  slots,
  slot,
  label,
  need,
  core,
  innate,
  rank,
  typesOf,
  families,
  mods,
  range,
  pool,
  dual,
  two,
  boons,
  materials,
  actions,
  cost,
  heat,
  craft,
  moveItem,
  scrap,
  bases,
  quarry,
  relics,
  focus,
  blank,
  legal,
} from "./arsenal";
import { crest } from "./insignia";
import { play } from "./audio";

function select(id: string, list: readonly string[], v: number, any = "") {
  return (
    '<select aria-label="' +
    id +
    '" id="' +
    id +
    '">' +
    (any ? '<option value="-1">' + any + "</option>" : "") +
    list
      .map(
        (s, k) =>
          '<option value="' +
          k +
          '" ' +
          (v === k ? "selected" : "") +
          ">" +
          s +
          "</option>",
      )
      .join("") +
    "</select>"
  );
}
const stat = ([k, v]: number[]) => mods[k] + " +" + v;
function desc(i: Item, long = false) {
  const u = i.unique,
    b = i.base;
  return (
    '<i class="relic" style="color:' +
    colors[i.tier] +
    '">' +
    crest(i) +
    '</i><font color="' +
    colors[i.tier] +
    '">' +
    (i.lock ? "★ " : "") +
    rarity[i.tier] +
    " · " +
    label(i) +
    "</font> <small>" +
    families[typesOf[b]] +
    "　iLv." +
    (i.level ?? "舊") +
    "</small><span>" +
    (long
      ? "需求 Lv." +
        (u != null ? 1 : need(b)) +
        " · " +
        (two(b) ? "雙手" : dual(b) ? "可雙持" : slots[slot(b)]) +
        " · 餘燼 " +
        (i.ember ?? "—") +
        "<br>"
      : "") +
    (i.level ? stat(innate(b)) + "　" : "") +
    i.props
      .map((p, j) => {
        const [k, , t] = p;
        return (
          (j === i.seal ? "◆" : "") +
          (t
            ? (long ? (pool[k].prefix ? "前 " : "後 ") : "") + "T" + t + " "
            : "") +
          stat(p) +
          (long && t ? " 〔" + range(k, t).join("–") + "〕" : "")
        );
      })
      .join(long ? "<br>" : "　") +
    (long && i.level && slot(b) === 0
      ? "<br>主手 · " + techniques[typesOf[b]]
      : "") +
    (u != null ? "<br>✦ " + boons[u] : "") +
    "</span>"
  );
}
const descriptions = [
  "指定凡品，10 承載",
  "加一條，最多四條",
  "重擲所有未封印詞綴，可能失去 T1",
  "提升一階，最高 T2",
  "同階重擲，可升可降",
  "保留一條，永久鎖定",
  "只移除所選詞綴",
  "永久移除，回收材料",
];
const button = (k: string, t: string) =>
  '<button data-do="' + k + '">' + t + "</button>";
export function workshop(
  g: Game,
  panel: HTMLDialogElement,
  dialog: (title: string, html: string) => void,
  writable: () => boolean,
) {
  const d = g.data;
  let page = "行囊",
    sort = 0,
    kind = -1,
    target: Item | undefined,
    base = 0,
    p = 1,
    op = 0,
    notice = "",
    confirm = false;
  const tabs = ["行囊", "幽燼熔爐", "倉庫", "篩選", "獵冊"];
  function render(keep = false) {
    const scroll = Array.from(panel.querySelectorAll(".stock"), (n) =>
      keep ? n.scrollTop : 0,
    );
    const vault = page === "倉庫",
      forge = page === "幽燼熔爐",
      stock = vault ? d.vault : d.bag;
    const rows = stock
      .map((it, j) => ({ it, j }))
      .filter(({ it }) => kind < 0 || typesOf[it.base] === kind);
    if (sort)
      rows.sort(({ it: a }, { it: b }) =>
        sort === 1
          ? b.tier - a.tier
          : sort === 2
            ? (b.level ?? 0) - (a.level ?? 0)
            : Number(!!b.lock) - Number(!!a.lock),
      );
    if (target && !stock.includes(target)) target = undefined;
    const i = target,
      gear = i ? d.gear[slot(i.base)] : null;
    const eligible = rows.map((x) => x.it).filter((x) => !x.lock && x.tier < 3);
    const toolbar =
      "<small>" +
      stock.length +
      "/" +
      (vault ? 240 : 64) +
      "</small>" +
      select("family", families, kind, "全類") +
      select("order", ["原序", "稀有度", "物等", "收藏"], sort);
    const list =
      rows
        .map(
          ({ it, j }) =>
            '<div class="parcel ' +
            (i === it ? "chosen" : "") +
            '"><button class="item" ' +
            (page === "行囊" ? "data-item" : "data-view") +
            '="' +
            j +
            '">' +
            desc(it) +
            "</button>" +
            button("view" + j, page === "行囊" ? "比較" : "查看") +
            "</div>",
        )
        .join("") || "<p>沒有符合條件的物品</p>";
    const compare = i
      ? '<div class="item">' +
        desc(i, true) +
        "</div>" +
        button("lock", i.lock ? "取消收藏" : "★ 收藏鎖定") +
        button("move", vault ? "領回" : "存入倉庫") +
        (vault
          ? ""
          : button("wear", "換裝") +
            (dual(i.base) ? button("left", "裝副手") : "") +
            button("forge", "改造")) +
        "<h3>目前裝備</h3>" +
        (gear ? '<div class="item">' + desc(gear, true) + "</div>" : "空位") +
        (dual(i.base) && d.gear[6]
          ? '<div class="item">副手 ' + desc(d.gear[6], true) + "</div>"
          : "")
      : "";
    let left =
      compare ||
      d.gear
        .map(
          (it, j) =>
            '<div class="item"><strong>' +
            slots[j] +
            "</strong>　" +
            (it ? desc(it) + button("off" + j, "卸下") : "—") +
            "</div>",
        )
        .join("") +
        "<p>生命 " +
        g.max +
        " · 靈力 " +
        g.mana +
        "<br>" +
        g.stats
          .map((v, k) => (v ? mods[k] + " +" + v : ""))
          .filter(Boolean)
          .join("　") +
        "</p><p>雙持攻速 +6%，雙手會收回副手。<br>左手兵器需搭配可雙持主手。</p>";
    let right = list,
      head = toolbar,
      sub = i ? "裝備比較" : "裝備 · " + d.bag.length + "/64";
    if (forge) {
      const bill = cost(op)
        .map((n, k) => (n ? materials[k] + " ×" + n : ""))
        .filter(Boolean)
        .join("、");
      const before = op ? (i?.ember ?? 0) : 10;
      const err = craft(d, op, i, p, base, g.random, true);
      const prop = i?.props[p];
      sub = "承載 " + before + " → " + Math.max(0, before - heat[op]);
      left =
        select("recipe", actions, op) +
        (op === 0
          ? select(
              "blank",
              bases.map((x, k) => x + " Lv." + need(k)),
              base,
            )
          : op >= 3 && op < 7 && i
            ? select(
                "affix",
                i.props.map((r, j) =>
                  j ? (j === i.seal ? "◆" : "") + stat(r) : "選詞綴",
                ),
                p,
              )
            : "") +
        "<p>" +
        descriptions[op] +
        "<br>" +
        (bill ||
          "回收 鐵砂 " +
            (1 + (i?.tier ?? 0)) +
            "、靈灰 " +
            (i?.tier ?? 0) +
            "、餘燼 1") +
        "</p>" +
        (err
          ? "<p>" + err + "</p>"
          : confirm
            ? button("accept", "確認" + actions[op]) + button("cancel", "取消")
            : button("ask", "預覽完成 · " + actions[op])) +
        (op === 0
          ? '<div class="item">' +
            desc(
              { base, level: d.level, tier: 0, props: [core(base)], ember: 10 },
              true,
            ) +
            "</div>"
          : i
            ? '<div class="item">' + desc(i, true) + "</div>"
            : "請點右列物品") +
        (prop && prop[2] && (op === 3 || op === 4)
          ? "<p>可能數值 " +
            range(prop[0], Math.max(1, prop[2] - Number(op === 3))).join("–") +
            "</p>"
          : "") +
        (i?.level && (op === 1 || op === 2)
          ? "<details><summary>詞綴池 · T5 到 " +
            (i.level >= 5
              ? "T2"
              : i.level >= 3
                ? "T3"
                : i.level >= 2
                  ? "T4"
                  : "T5") +
            "</summary>" +
            pool
              .filter((_, k) =>
                legal(
                  op === 1
                    ? i
                    : {
                        ...i,
                        props: i.props.filter((_, j) => !j || j === i.seal),
                      },
                  k,
                ),
              )
              .map(
                (a) =>
                  a.name +
                  " " +
                  range(pool.indexOf(a), 5)[0] +
                  "–" +
                  range(
                    pool.indexOf(a),
                    i.level! >= 5
                      ? 2
                      : i.level! >= 3
                        ? 3
                        : i.level! >= 2
                          ? 4
                          : 5,
                  )[1],
              )
              .join("、") +
            "</details>"
          : "");
      right =
        '<div class="ingots">' +
        materials
          .map((m, k) => "<small>" + m + " " + d.materials[k] + "</small>")
          .join("") +
        "</div>" +
        list;
    } else if (page === "篩選") {
      const f = d.filter;
      head = "進階篩選 · 傳奇始終保留";
      sub = "掉寶顯示 · 不刪除物品";
      left =
        "<p>最低稀有度 " +
        select("tier", rarity, f.tier) +
        "</p><p>最低需求 " +
        select("level", ["不限", "Lv.1", "Lv.2", "Lv.3", "Lv.4"], f.level) +
        "</p><p>部位 " +
        select("slot", slots, f.slot, "全部") +
        "</p>" +
        button("reset", "顯示全部");
      right =
        "<p>構築 " +
        select(
          "path",
          paths.map((x) => x[0]),
          f.path,
          "全部",
        ) +
        "</p><p>基底 " +
        select("base", bases, f.base, "全部") +
        "</p><p>詞綴 " +
        select("mod", mods, f.mod, "全部") +
        "</p><p>最低階級 " +
        select("grade", ["全部", "T1", "T2", "T3", "T4", "T5"], f.grade) +
        "</p><small>條件同時成立，篩選僅隱藏提示。材料自動入袋。</small>";
    } else if (page === "獵冊") {
      head = "材料來源 · 擊殺自動入袋";
      sub = "十二流派 · 指定狩獵";
      left = paths
        .map(
          ([name], k) =>
            "<p>" +
            name +
            " · " +
            types[quarry[k] ?? 3][0] +
            "<br><small>" +
            relics.slice(k * 2, k * 2 + 2).join("、") +
            " · " +
            focus[k].map((m) => mods[m]).join(" / ") +
            "</small></p>",
        )
        .join("");
      right =
        "<p>擊殺必得鐵砂、餘燼，另隨機取得一種輔材。菁英多一件裝備，沉鐘之王必掉專屬傳奇。由符文頁切換狩獵或菁英地城。</p>" +
        materials
          .map(
            (m, k) =>
              "<p>" +
              m +
              " ×" +
              d.materials[k] +
              " · " +
              (k === 7 ? "共用燃料" : actions[k]) +
              " · " +
              (k === 0 || k === 7 ? "全敵人" : types[k - 1][0] + " 等") +
              "</p>",
          )
          .join("");
    } else if (!vault) {
      left =
        (confirm
          ? "<p>永久分解目前分類中 " +
            eligible.length +
            " 件非傳奇、未收藏物品。回收鐵砂 " +
            eligible.reduce((s, i) => s + i.tier + 1, 0) +
            "、靈灰 " +
            eligible.reduce((s, i) => s + i.tier, 0) +
            "、餘燼 " +
            eligible.length +
            "</p>" +
            button("batchOK", "確認分解") +
            button("cancel", "取消")
          : button("batch", "分解本類 · " + eligible.length)) + left;
    }
    dialog(
      tabs.map((t) => button(t, t === page ? "◆ " + t : t)).join("") +
        "<small> Lv." +
        d.level +
        "　經驗 " +
        d.xp +
        "/" +
        g.need +
        "　通關 " +
        d.wins +
        "</small>",
      '<section class="inventory"><section><h3>' +
        (notice || sub) +
        '</h3><div class="stock" tabindex="0" aria-label="已裝備">' +
        left +
        "</div></section><section><h3>" +
        head +
        '</h3><div class="stock" tabindex="0" aria-label="背包物品">' +
        right +
        "</div></section></section>",
    );
    panel
      .querySelectorAll(".stock")
      .forEach((n, j) => (n.scrollTop = scroll[j] ?? 0));
    panel.querySelectorAll("select").forEach(
      (s) =>
        (s.onchange = () => {
          const n = Number(s.value);
          notice = "";
          confirm = false;
          if (s.id === "recipe") op = n;
          else if (s.id === "blank") base = n;
          else if (s.id === "affix") p = n;
          else if (s.id === "family") {
            kind = n;
            target = undefined;
          } else if (s.id === "order") sort = n;
          else {
            const k = s.id as keyof typeof d.filter;
            d.filter[k] = k === "grade" && !n ? 5 : n;
            g.save();
          }
          render();
        }),
    );
    panel
      .querySelectorAll<HTMLButtonElement>("[data-do],[data-view],[data-item]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            if (!b.isConnected) return;
            const k = b.dataset.do ?? "view" + b.dataset.view,
              armed = confirm;
            notice = "";
            confirm = false;
            const transaction =
              armed && (k === "accept" || k === "batchOK") && writable()
                ? structuredClone(d)
                : null;
            let keep = true;
            if (tabs.includes(k)) {
              page = k;
              target = undefined;
              keep = false;
              kind = -1;
              op = 0;
            } else if (k.startsWith("view") && b.dataset.item == null) {
              target = stock[Number(k.slice(4))];
              p = 1;
              if (forge && op === 0) op = 1;
              scroll[0] = 0;
            } else if (k === "cancel") {
            } else if (k === "forge") {
              page = "幽燼熔爐";
              op = 1;
              p = 1;
              keep = false;
            } else if (!writable()) notice = "唯讀，無法變更";
            else if (b.dataset.item != null || k === "wear" || k === "left") {
              if (
                !g.equip(
                  b.dataset.item != null
                    ? Number(b.dataset.item)
                    : stock.indexOf(i!),
                  k === "left",
                )
              )
                notice = "需求不足、副手不合或背包已滿";
              else {
                play(10);
                target = undefined;
              }
            } else if (k.startsWith("off")) {
              if (!g.unwear(+k.slice(3))) notice = "先卸副手或騰出空位";
            } else if (k === "lock" && i) i.lock = !i.lock;
            else if (k === "move" && i) {
              if (!moveItem(d, i)) notice = "空間不足";
            } else if (k === "reset") d.filter = blank().filter;
            else if (k === "batch" || k === "ask") {
              confirm = true;
              keep = false;
            } else if (k === "batchOK" && armed) {
              notice = scrap(d, eligible)
                ? "已分解 " + eligible.length + " 件"
                : "沒有可分解裝備";
            } else if (k === "accept" && armed) {
              const err = craft(d, op, i, p, base, g.random);
              notice = err || actions[op] + "完成";
              if (!err) {
                play(10);
                if (!op) {
                  target = d.bag.at(-1);
                  kind = -1;
                  op = 1;
                }
                p = 1;
              }
            }
            if (writable() && !confirm) g.save();
            if (transaction && !writable()) {
              Object.assign(d, transaction);
              target = undefined;
              notice = "未寫入，交易已取消，請重新載入";
            }
            render(keep);
            if ((k.startsWith("view") && b.dataset.item == null) || k === "ask")
              panel.querySelector(".stock")!.scrollTop = 0;
          }),
      );
  }
  render();
}
