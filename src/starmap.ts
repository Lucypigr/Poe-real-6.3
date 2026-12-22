import { Game, skills, mods } from "./game";
import { learn } from "./grimoire";
import { runes, unlock } from "./runes";
import {
  arts,
  conflict,
  domains,
  fee,
  gear,
  guides,
  inks,
  jobs,
  legal,
  node,
  nodes,
  points,
  rank,
  recommended,
  type Plan,
} from "./stars";
import "./starmap.css";

const glyphs = [
  "M-8 7L6 -7L9 -9L7 -3L-6 9M-8 -1L1 8",
  "M-9 6L7 -7M-5 -7L7 -7L7 5M-7 -2L2 7",
  "M2 -10L-7 2H0L-3 10L8 -3H1Z",
  "M0 -10Q-13 2 0 9Q12 6 5 -5L1 2Z",
  "M0 -9L8 1L0 10L-8 1ZM0 -4V4",
  "M-8 -7L0 -4L8 -7Q8 5 0 10Q-8 4 -8 -7Z",
];
function xy(id: number) {
  if (!id) return [0, 0];
  const { d, lane, row } = node(id),
    a = ((d * 60 - 120 + (lane + 0.5) * 10) * Math.PI) / 180,
    r = 215 + row * 83 + (lane % 3 === 1 ? 0 : 16);
  return [Math.cos(a) * r, Math.sin(a) * r];
}
const button = (cmd: string, label: string, disabled = false) =>
  `<button data-do="${cmd}" ${disabled ? "disabled" : ""}>${label}</button>`;
export function starmap(
  g: Game,
  panel: HTMLDialogElement,
  dialog: (a: string, b: string) => void,
  writable: () => boolean,
) {
  const lv = g.data.level,
    total = points(lv);
  const current = (): Plan => ({
    ids: g.data.stars.ids.slice(),
    job: g.data.stars.job,
  });
  let draft = current(),
    sel = 0,
    j = Math.max(0, draft.job),
    slot = 0,
    mode = 0,
    msg = "",
    confirm = "",
    z = 1,
    x = 0,
    y = 0;
  const options = (a: string[]) =>
    a.map((v, i) => `<option value="${i}">${v}</option>`).join("");
  dialog(
    "裂界星脈",
    `<div id="sky"><div id="orbits"><div class="atlasTools"><input type="search" placeholder="名稱或效果" aria-label="搜尋星脈"><select aria-label="領域"><option value="-1">全部領域</option>${options(domains.map((v, i) => v + " · " + ["近戰", "投射陷阱", "霜雷", "火毒", "召喚", "生存"][i]))}<optgroup label="技能分類">${["近戰", "投射", "陷阱", "元素", "持續", "召喚", "格擋", "資源"].map((t, i) => `<option value="${6 + i}">${t}</option>`).join("")}</optgroup></select>${button("home", "中心")}${button("focus", "定位")}</div><svg id="atlas" viewBox="-690 -690 1380 1380"></svg><div class="atlasZoom">${button("minus", "−")}${button("plus", "＋")} <span></span></div></div><div id="inspector"><header>${button("map", "星脈")}${button("guide", "專精")}${button("log", "收藏")}</header><article></article><footer></footer></div></div>`,
  );
  const el = <T extends HTMLElement = HTMLElement>(s: string) =>
    panel.querySelector<T>(s)!;
  const svg = panel.querySelector<SVGSVGElement>("svg#atlas")!,
    input = el<HTMLInputElement>("input"),
    filter = el<HTMLSelectElement>("select"),
    body = el("article");
  panel.addEventListener(
    "close",
    () => {
      if (!panel.open) panel.replaceChildren();
    },
    { once: true },
  );
  const camera = () =>
    svg
      .querySelector("#pan")
      ?.setAttribute("transform", `translate(${x} ${y}) scale(${z})`);
  function focus(id: number, zoom = 2.8) {
    const [a, b] = xy(id);
    z = zoom;
    x = -a * z;
    y = -b * z;
    camera();
  }
  const types = [
    /物傷|近|重擊|連斬|破甲|攻速|斬擊|暴率|鐵誓/,
    /射|彈|遠襲|分裂|穿魂|箭|迴返|返程|散射|星軌/,
    /陷阱|符印|災印|範圍|冷卻/,
    /雷|冰|霜|燃|火|法術|元素|凍/,
    /燃|毒|瘟|異常|持續|緩速|引導|汲/,
    /召喚|軍團|巨像|巨靈|主僕|幽魂|獵犬|火靈/,
    /反擊|格擋|護衛|護盾/,
    /靈|生命|吸血|再生|節能|血契|回血|回靈/,
  ];
  const matches = () =>
    nodes.filter(
      (n) =>
        (+filter.value < 0 ||
          n.d === +filter.value ||
          types[+filter.value - 6]?.test(domains[n.d] + n.name + n.text)) &&
        (domains[n.d] + n.name + n.text).includes(input.value.trim()),
    );
  function draw() {
    const on = new Set([0, ...draft.ids]),
      lit = new Set(matches().map((n) => n.id));
    let lines = "",
      stars = "",
      base = "";
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      base += `<g transform="rotate(${i * 60})" color="${inks[i]}"><path d="M0 -115L-324 -561Q0 -692 324 -561Z" fill="currentColor" opacity=".047"/><path d="M-300 -520L0 0L300 -520" fill="none" stroke="#947955" stroke-width="2" opacity=".4"/></g><text x="${640 * Math.sin(a)}" y="${12 - 640 * Math.cos(a)}" text-anchor="middle" font-size="40" font-weight="bold" fill="${inks[i]}">${domains[i]}</text>`;
    }
    for (const n of nodes) {
      const [a, b] = xy(n.id),
        picked = on.has(n.id),
        open =
          n.links.some((k) => on.has(k)) &&
          lv >= n.level &&
          ((n.core !== 8 && n.core !== 9) ||
            !conflict({ ...draft, ids: [...draft.ids, n.id] })) &&
          draft.ids.length < total,
        color = n.d === 3 && n.lane < 3 ? "#ff924d" : inks[n.d],
        core = n.core >= 0,
        adv = n.row > 2;
      for (const k of n.links)
        if (k < n.id) {
          const [u, v] = xy(k),
            both = on.has(k) && picked;
          lines += `<path d="M${a} ${b}L${u} ${v}" stroke="${both ? "#ffdf94" : on.has(k) || picked ? color : "#605847"}" stroke-width="${both ? 6 : 2.4}" opacity="${both ? 1 : 0.76}"/>`;
        }
      stars += `<g data-id="${n.id}" transform="translate(${a} ${b}) scale(${core ? 1.85 : adv ? 1.29 : 1})" opacity="${lit.has(n.id) ? 1 : 0.18}" color="${color}"><title>${n.name}　${n.text}</title><circle r="19" fill="#0d101b" stroke="currentColor" stroke-opacity=".5"/>${sel === n.id ? '<circle r="24" fill="none" stroke="white" stroke-width="3"/>' : ""}${core ? '<path d="M0 -24L7 -9L22 0L8 9L0 24L-8 9L-22 0L-7 -9Z" stroke="currentColor" fill="#312535" stroke-width="2"/>' : ""}<${adv ? 'rect x="-12" y="-12" width="24" height="24" transform="rotate(45)"' : 'circle r="14"'} fill="${picked ? "url(#sun)" : "url(#gem)"}" stroke="${picked ? "#fff3bc" : "currentColor"}" stroke-width="${picked || open ? 3.6 : 1.6}"/><path d="${glyphs[n.d]}" stroke="${picked ? "#271810" : "currentColor"}" stroke-width="2.3" fill="none"/>${open && !picked ? '<circle r="3.2" cy="-18" fill="#fff3ae"/>' : ""}</g>`;
    }
    svg.innerHTML = `<defs><radialGradient id="gem" cy=".3"><stop stop-color="#404660"/><stop offset="1" stop-color="#040814"/></radialGradient><radialGradient id="sun"><stop stop-color="#fff5bd"/><stop offset="1" stop-color="#da8634"/></radialGradient></defs><g id="pan">${base}${[100, 120, 205, 315, 398, 481, 564, 610].map((r) => `<circle r="${r}" fill="none" stroke="#ad8854" stroke-opacity=".42" stroke-width="2" stroke-dasharray="${r === 120 ? "3 9" : "0"}"/>`).join("")}${lines}${stars}<g data-id="0" fill="#11131c" stroke="#ebc483" stroke-width="3"><circle r="77"/>${Array.from({ length: 6 }, (_, i) => `<path transform="rotate(${60 * i})" d="M0 -93L22 -32L0 -12L-22 -32Z"/>`).join("")}<circle r="13" fill="url(#sun)"/></g></g>`;
    camera();
    el(".atlasZoom span").textContent =
      "可用 " +
      (total - g.data.stars.ids.length) +
      "　已用 " +
      g.data.stars.ids.length +
      " / " +
      total;
  }
  function render() {
    draw();
    const n = node(sel),
      p = g.data.stars,
      paid = fee(p, draft, lv),
      ok = legal(draft, lv),
      diff =
        p.job !== draft.job ||
        p.ids.length !== draft.ids.length ||
        draft.ids.some((k) => !p.ids.includes(k));
    el("header")
      .querySelectorAll("button")
      .forEach((b, i) => b.setAttribute("aria-pressed", String(i === mode)));
    let h = "";
    if (mode === 1) {
      const [, id, ...rs] = guides[j];
      h = `<select id="profession" aria-label="專精">${options(jobs)}</select><h3>${skills[id][0]} L${learn(id)} · ${domains[j >> 1]}</h3>${rs.map((r) => runes[r][0] + " L" + unlock(r)).join("／")}<p>${gear[j]}</p>${arts[j].map((s, i) => `<div style="color:${i < rank(lv) ? "#efd29e" : "#a3a8b6"}">Lv.${[3, 6, 10][i]}　${s}</div>`).join("")}${button("choose", "選用專精")}${button("none", "卸下")}<p>套入推薦星脈與專精，技能與裝備自行搭配。</p>${[3, 7, 16].map((l, i) => button("preset" + l, ["初期", "中期", "成熟"][i] + " L" + l)).join("")}${button("preset0", "依目前等級")}`;
    } else if (mode === 2) {
      h =
        "<h3>星圖收藏</h3>儲存規劃不影響戰鬥。" +
        p.plans
          .map(
            (q, i) =>
              `<div>${i + 1} · ${q ? (jobs[q.job] || "自由") + " " + q.ids.length + " 點" : "空白"} ${button("load" + i, "讀", !q)}${button("store" + i, "存")}</div>`,
          )
          .join("") +
        button("reset", "完整重置預覽");
    } else if (n) {
      const known = draft.ids.includes(sel),
        add = {
          ...draft,
          ids: known
            ? draft.ids.filter((k) => k !== sel)
            : draft.ids.concat(sel),
        },
        can = legal(add, 16);
      h = `<small>${domains[n.d]}　/　${n.core >= 0 ? "核心" : n.row >= 3 ? "進階" : "基礎"}　·　Lv.${n.level}　1 點</small><h3 style="color:${inks[n.d]}">${n.name}</h3>${n.text}<div>${button("flip", known ? "退回規劃" : "加入規劃", !can)}${!can ? (conflict(add) ? "巨靈與軍團互斥" : known ? "會斷開後續節點" : "需連線且最多 60 點") : ""}</div>連接任一<br>${n.links.map((k) => button("go" + k, node(k)?.name ?? "起點")).join("")}`;
    } else
      h =
        "<h3>六域交會</h3>從中央金線起步，亮點可配置。圓形為基礎、菱形為進階、星芒為核心。拖移或雙指縮放。<p>初始 2 點，每級 +4，Lv.16 補 2 點達上限 60。Lv.3 起可選專精。Lv.8 起每退 5 點收 1 鐵砂，不足進位，換專精另收 2。</p>" +
        button("guide", "查看推薦流派") +
        button("reset", "重置預覽");
    if (mode === 0 && !sel)
      h +=
        "<p>目前專精 · " +
        (jobs[p.job] || "未選") +
        "　Lv." +
        lv +
        "<br>起始 2 ＋ 升級 " +
        (total - 2) +
        " − 配置 " +
        p.ids.length +
        " ＝ " +
        (total - p.ids.length) +
        " 點</p>";
    if (mode === 0 && (input.value || +filter.value >= 0)) {
      if (!sel) h = "";
      h +=
        "<section>搜尋結果 " +
        matches().length +
        "<br>" +
        matches()
          .map((m) => button("go" + m.id, m.name))
          .join("") +
        "</section>";
    }
    if (diff) {
      const preview = new Game({ ...g.data, stars: { ...p, ...draft } });
      const skill = draft.job < 0 ? g.data.bar[1] : guides[draft.job][1];
      const detail = (a: Game) => {
        const c = a.spec(skill);
        return [
          a.max,
          c.price.toFixed(1),
          c.blood.toFixed(1),
          c.cool.toFixed(2) + "s",
        ].join(" / ");
      };
      h +=
        "<p>" +
        skills[skill][0] +
        " · 生命上限 / 靈耗 / 血耗 / 冷卻<br>" +
        detail(g) +
        "<br>→ " +
        detail(preview) +
        "</p>";
      const changes = preview.stats.flatMap((v, i) =>
        v !== g.stats[i] ? [mods[i] + " " + g.stats[i] + " → " + v] : [],
      );
      h +=
        "<h3>配置前 → 規劃後</h3>" +
        (changes.join(" · ") || "基礎屬性不變") +
        "<p>" +
        [...new Set([p.job, draft.job])]
          .filter((i) => i >= 0 && p.job !== draft.job)
          .map((i) => jobs[i] + (draft.job === i ? " ＋" : " －"))
          .join(" ") +
        draft.ids
          .filter((k) => node(k).core >= 0)
          .map((k) => node(k).name)
          .join(" · ") +
        "</p>";
    }
    body.innerHTML = h;
    body.scrollTop = confirm === "apply" ? body.scrollHeight : 0;
    if (mode === 1)
      el<HTMLSelectElement>("#profession").onchange = (e) => {
        j = +(e.target as HTMLSelectElement).value;
        msg = confirm = "";
        render();
      };
    if (mode === 1) el<HTMLSelectElement>("#profession").value = String(j);
    el("footer").innerHTML =
      `<div>${msg || (confirm === "store" ? "確認寫入第 " + (slot + 1) + " 格？" : conflict(draft) ? "巨靈與軍團互斥" : !ok ? "等級或點數不足，僅可收藏" : confirm ? "確認消耗 " + paid + " 鐵砂？" : "規劃 " + draft.ids.length + " 點 · " + (jobs[draft.job] || "無專精"))}</div>${confirm ? button("yes", "確認") + button("cancel", "取消") : button("apply", "套用 · 鐵砂 " + paid + "/" + g.data.materials[0], !ok || !diff || paid > g.data.materials[0]) + button("undo", "還原")}`;
  }
  function select(id: number, center = true) {
    sel = id;
    mode = 0;
    msg = confirm = "";
    if (center) focus(id, id ? 3 : 1);
    render();
  }
  el("#sky").onclick = (e) => {
    const cmd = (e.target as Element).closest("button")?.dataset.do;
    if (!cmd) return;
    const old = confirm;
    if (cmd === "home") return select(0);
    if (cmd === "focus") return focus(sel);
    if (cmd.startsWith("go")) return select(+cmd.slice(2));
    if (cmd === "plus" || cmd === "minus")
      return zoom(cmd === "plus" ? 1.4 : 1 / 1.4);
    msg = confirm = "";
    if (cmd === "map") mode = 0;
    if (cmd === "guide") {
      mode = 1;
      if (draft.job >= 0) j = draft.job;
    }
    if (cmd === "log") mode = 2;
    if (cmd === "flip")
      draft.ids = draft.ids.includes(sel)
        ? draft.ids.filter((k) => k !== sel)
        : draft.ids.concat(sel);
    if (cmd === "reset") {
      draft = { ids: [], job: -1 };
      msg = "重置預覽 · 退還 " + g.data.stars.ids.length + " 點並卸下專精";
    }
    if (cmd === "choose") {
      if (conflict({ ...draft, job: j })) msg = "先退回唯一巨靈";
      else draft.job = j;
    }
    if (cmd === "none") draft.job = -1;
    if (cmd === "undo") draft = current();
    if (cmd.startsWith("preset")) draft = recommended(j, +cmd.slice(6) || lv);
    if (cmd.startsWith("load")) {
      draft = structuredClone(g.data.stars.plans[+cmd.slice(4)]!);
      j = Math.max(0, draft.job);
    }
    if (cmd.startsWith("store")) {
      slot = +cmd.slice(5);
      confirm = "store";
    }
    if (cmd === "apply") {
      confirm = "apply";
    }
    if (cmd === "yes" && old)
      msg = g.configure(draft, old === "store" ? slot : -1, writable)
        ? old === "store"
          ? "已收藏"
          : "已配置"
        : "無法儲存，未扣款";
    render();
  };
  input.oninput = filter.onchange = () => {
    mode = sel = 0;
    msg = confirm = "";
    render();
    body.scrollTop = 0;
  };
  const pointers = new Map<number, number[]>();
  let drag = false,
    start = [0, 0];
  function zoom(k: number, u = 0, v = 0) {
    const next = Math.max(0.65, Math.min(8, z * k));
    x = u + ((x - u) * next) / z;
    y = v + ((y - v) * next) / z;
    z = next;
    camera();
  }
  svg.onwheel = (e) => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * 0.001));
  };
  svg.onpointerdown = (e) => {
    svg.setPointerCapture(e.pointerId);
    start = [e.clientX, e.clientY];
    pointers.set(e.pointerId, start);
    drag = pointers.size > 1;
  };
  svg.onpointermove = (e) => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    const a = e.clientX,
      b = e.clientY,
      r = svg.getBoundingClientRect(),
      scale = 1380 / Math.min(r.width, r.height);
    if (Math.hypot(a - start[0], b - start[1]) > 6) drag = true;
    if (!drag) return;
    const other = Array.from(pointers.values()).find((q) => q !== last);
    if (other)
      zoom(
        Math.hypot(a - other[0], b - other[1]) /
          Math.max(1, Math.hypot(last[0] - other[0], last[1] - other[1])),
        (other[0] - r.left - r.width / 2) * scale,
        (other[1] - r.top - r.height / 2) * scale,
      );
    else {
      x += (a - last[0]) * scale;
      y += (b - last[1]) * scale;
      camera();
    }
    pointers.set(e.pointerId, [a, b]);
  };
  svg.onpointerup = (e) => {
    if (!pointers.delete(e.pointerId) || drag) return;
    const k = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("g[data-id]")
      ?.getAttribute("data-id");
    if (k) select(+k, false);
  };
  svg.onpointercancel = (e) => {
    pointers.delete(e.pointerId);
    drag = true;
  };
  render();
}
