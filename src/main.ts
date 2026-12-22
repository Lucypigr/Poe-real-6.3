import {atlasUI} from "./atlas-ui"
import {waypoint,saveHero,here,retryRun,regions,titles} from "./atlas"
import { starmap } from "./starmap";
import { workshop } from "./workshop";
import { label, visible } from "./arsenal";
import { EngineInstrumentation } from "@babylonjs/core";
import { paths, learn, schools, families, capacity } from "./grimoire";
import { runes, elites, hues, builds, notes, fits, unlock } from "./runes";
import { icon } from "./heraldry";
import "./style.css";
import { lab, setup } from "./lab";
import { config, adapt, gpuBound, initialScale } from "./perf";
import { world } from "./world";
import {
  Game,
  point,
  angle,
  dist,
  skills,
  restore,
  types,
  rarity,
  colors,
} from "./game";
import { resume, play, ambience } from "./audio";
const el = (s: string) => document.querySelector<HTMLElement>(s)!;
const canvas = document.querySelector("canvas")!,
  panel = document.querySelector("dialog")!;
const url = new URL(location.href),
  params = url.searchParams;
const test = params.has("perf") ? config(params) : null;
if (test && params.get("perf") !== "run") {
  setup(test);
  await new Promise<void>(() => {});
}
const q =
  test?.q ??
  Math.max(
    0,
    Math.min(
      3,
      Number(
        params.get("q") ?? (matchMedia("(pointer:coarse)").matches ? 1 : 2),
      ) | 0,
    ),
  );
const count =
  test?.count ??
  [20, 50, 100].find((n) => n === Number(params.get("stress"))) ??
  0;
const key = "rift-oath.m01",
  mode = test?.api ?? (params.get("api") || "auto");
const keys = ["1", "2", "3", "4", "5", "Space"];
const buttons = skills.slice(0, 6).map(([name], i) => {
  const b = document.createElement("button");
  b.className = "skill";
  b.title = name;
  b.setAttribute("aria-label", name);
  b.style.setProperty(
    "--c",
    ["#ffe29b", "#ff773c", "#69ddff", "#bb9bff", "#ffd27e", "#68fdd2"][i],
  );
  b.innerHTML = icon(i) + "<span>" + keys[i] + "</span><b></b>";
  el("#actions").append(b);
  return b;
});
let timer = 0;
function say(s: string) {
  el("#toast").textContent = s;
  clearTimeout(timer);
  timer = window.setTimeout(() => (el("#toast").textContent = ""), 1850);
}
let lastSave: string | null = null;
let writable = !count,
  data: Game["data"] | undefined;
try {
  const raw = count ? null : localStorage.getItem(key);
  lastSave = raw;
  if (raw && !count) data = restore(raw);
} catch {
  writable = false;
}
function save() {
  if (!writable) return;
  try {
    if (localStorage.getItem(key) !== lastSave) {
      writable = false;
      say("另一分頁已更新存檔，請重新載入");
      return;
    }
    saveHero(g)
    const next = JSON.stringify(g.data);
    if (next !== lastSave) {
      localStorage.setItem(key, next);
      lastSave = next;
    }
  } catch {
    writable = false;
    say("儲存失敗，請保留此分頁");
  }
}
function enter() {
  const game = new Game(data, save, count);
  if (!count && !game.data.atlas.run && (params.has("elite") || params.has("hunt")))
    game.expedition(params.has("elite"));
  return game;
}
let g = enter();
const held = new Set<string>();
let stick = point(),
  moving = point(),
  padId = -1,
  attack = false,
  dir: number | undefined,
  aimDistance = 5,
  queued = -1,
  expires = 0;
const aims = new Map<number, { x: number; y: number; id: number }>();
function clear() {
  held.clear();
  aims.clear();
  stick = point();
  padId = -1;
  attack = false;
  queued = -1;
  el("#pad div").style.transform = "";
}
function dialog(title: string, html: string, close = true) {
  clear();
  panel.innerHTML =
    (close ? '<button class="close" aria-label="關閉">✕</button>' : "") +
    "<h2>" +
    title +
    "</h2>" +
    html;
  if (!panel.open) panel.showModal();
  if (close) el(".close").onclick = () => panel.close();
  panel.oncancel = (e) => {
    if (!close) e.preventDefault();
  };
}
const tint = [
  "#ffe29b",
  "#ff773c",
  "#69ddff",
  "#bb9bff",
  "#ffd27e",
  "#68fdd2",
  "#ffba68",
  "#ebadff",
  "#ba96ff",
  "#ff7840",
  "#86eaff",
  "#5fffd7",
  ...Array.from(
    { length: 24 },
    (_, i) =>
      ["#f99b6e", "#d7bdff", "#ffc75a", "#95db82", "#7cebd6", "#eecc89"][
        Math.floor(i / 4)
      ],
  ),
];
function refresh() {
  buttons.forEach((b, i) => {
    const id = g.data.bar[i];
    b.title = skills[id][0];
    b.setAttribute("aria-label", b.title);
    b.style.setProperty("--c", tint[id]);
    b.innerHTML = icon(id) + "<span>" + keys[i] + "</span><b></b>";
  });
}
refresh();
function book(slot = 1, id = g.data.bar[slot], focus = 0) {
  const { bar, level, sockets } = g.data,
    rs = sockets[id],
    spec = g.spec(id);
  const tile = (k: number) =>
    '<i style="color:' + tint[k] + '">' + icon(k) + "</i>";
  const button = (
    cmd: string,
    i: number,
    content: string,
    on = false,
    disabled = false,
  ) =>
    "<button data-" +
    cmd +
    '="' +
    i +
    '" ' +
    (disabled ? "disabled" : "") +
    ' aria-pressed="' +
    on +
    '">' +
    content +
    "</button>";
  const strip = bar
    .map((k, i) => button("slot", i, keys[i] + " " + skills[k][0], i === slot))
    .join("");
  const heading = (name: string) =>
    '<strong class="category">' + name + "</strong>";
  const list = skills
    .map(
      ([n], k) =>
        (k === 0
          ? heading("初始誓印")
          : k >= 12 && k % 4 === 0
            ? heading(schools[(k - 12) / 4])
            : "") +
        button(
          "spell",
          k,
          tile(k) +
            n +
            (level < learn(k) ? " Lv." + learn(k) : "") +
            (bar.includes(k) ? " · " + keys[bar.indexOf(k)] : ""),
          k === id,
        ),
    )
    .join("");
  const socketsUI = Array.from({ length: capacity(level) }, (_, i) => i)
    .map((i) =>
      button(
        "socket",
        i,
        i + 1 + "　" + (runes[rs[i]]?.[0] ?? "空槽"),
        i === focus,
      ),
    )
    .join("");
  const choices = runes
    .map(([n, d], r) =>
      fits(id, r)
        ? button(
            "rune",
            r,
            (r >= 12 ? "〔" + families[Math.floor((r - 12) / 6)] + "〕" : "") +
              n +
              (unlock(r) > level ? " · Lv." + unlock(r) : "") +
              "<small>" +
              d +
              "</small>",
            rs.includes(r),
            level < learn(id) || unlock(r) > level || rs.includes(r),
          )
        : "",
    )
    .join("");
  const presets = builds
    .map(([n, k, r, t], j) =>
      button("build", j, n, k === id && rs.includes(r) && rs.includes(t)),
    )
    .join("");
  const profiles = g.data.profiles
    .map(
      (v, i) =>
        button("record", i, "記錄 " + (i + 1)) +
        button(
          "recall",
          i,
          v ? "讀取 · " + skills[v.bar[1]][0] : "未記錄",
          false,
          !v,
        ),
    )
    .join(" ");
  const guides = paths
    .map(([name, k, ...rs], i) =>
      button(
        "path",
        i,
        name +
          " · " +
          skills[k][0] +
          (level < learn(k) ? " Lv." + learn(k) : ""),
        k === id && rs.every((r) => sockets[k].includes(r)),
        level < learn(k),
      ),
    )
    .join("");
  dialog(
    "誓印　/　符文共鳴",
    '<section class="codex"><div class="strip">' +
      strip +
      '</div><div class="cols"><div class="spells">' +
      list +
      "</div><div><header>" +
      tile(id) +
      skills[id][0] +
      " " +
      button(
        "equip",
        id,
        level < learn(id)
          ? "Lv." + learn(id) + " 解鎖"
          : bar[slot] === id
            ? "已裝備"
            : "裝至 " + keys[slot],
        false,
        level < learn(id) || bar[slot] === id,
      ) +
      "</header><p>" +
      notes[id] +
      "　基礎威力 " +
      skills[id][5] +
      "　命中前威力 " +
      Math.round(g.potency(spec) * spec.power) * (id === 35 ? 0 : 1) +
      "<br>生命 " +
      Number(spec.blood.toFixed(2)) +
      "　靈力 " +
      Number(spec.price.toFixed(2)) +
      "　冷卻 " +
      Number(spec.cool.toFixed(2)) +
      "s　起手 " +
      Number(spec.wind.toFixed(2)) +
      "s<br>威力 ×" +
      Number(spec.power.toFixed(2)) +
      "　範圍 ×" +
      Number(spec.area.toFixed(2)) +
      "　持續 ×" +
      spec.time +
      "</p>" +
      socketsUI +
      button("remove", focus, "拔除", false, rs[focus] === undefined) +
      '<p>Lv.6 開第三槽。只列相容符文，每枚基礎消耗 +2。更換自動保存。</p><div class="choices">' +
      choices +
      "</div></div></div><p>推薦構築 · 套用至 " +
      keys[slot] +
      " 與已解鎖符文</p>" +
      presets +
      heading("十二流派 · 依序裝入已解鎖符文") +
      guides +
      heading("保存整組快捷欄與符文 · 記錄會覆寫該組") +
      profiles +
      '<hr><a href="' +
      "?q=" +
      q +
      "&api=" +
      mode +
      '">原地城</a>　<a href="?hunt=1&q=' +
      q +
      "&api=" +
      mode +
      '">裂界獵場</a>　<a href="?elite=1&q=' +
      q +
      "&api=" +
      mode +
      '">菁英地城 ↗</a>　重入前庭，保留進度</section>',
  );
  const redraw = (k = id, f = focus) => {
    const top = panel.scrollTop;
    const scrolls = Array.from(
      panel.querySelectorAll(".spells,.choices"),
      (e) => e.scrollTop,
    );
    refresh();
    book(slot, k, f);
    panel.scrollTop = top;
    panel
      .querySelectorAll(".spells,.choices")
      .forEach((e, i) => (e.scrollTop = scrolls[i]));
  };
  panel.querySelectorAll<HTMLButtonElement>(".codex button").forEach(
    (b) =>
      (b.onclick = () => {
        const x = b.dataset;
        if (x.record != null || x.recall != null) {
          g.profile(Number(x.record ?? x.recall), x.recall != null);
          refresh();
          book(slot);
          panel.scrollTop = 0;
          return;
        }
        if (x.slot != null) {
          book(+x.slot);
          return;
        }
        if (x.spell != null) {
          book(slot, +x.spell, 0);
          panel.scrollTop = 0;
          return;
        }
        if (x.socket != null) return redraw(id, +x.socket);
        if (x.equip != null) g.slot(slot, id);
        if (x.remove != null)
          g.bind(
            id,
            rs.filter((_, j) => j !== focus),
          );
        if (x.rune != null) {
          const next = rs.slice();
          next.splice(focus, 1, +x.rune);
          g.bind(id, next);
          // Keep replacements selected so removal still targets the edited rune.
          return redraw(
            id,
            focus < rs.length
              ? focus
              : Math.min(capacity(level) - 1, next.length),
          );
        }
        if (x.path != null) {
          const [, k, ...all] = paths[+x.path];
          if (g.slot(slot, k))
            g.bind(
              k,
              all.filter((r) => unlock(r) <= level).slice(0, capacity(level)),
            );
          refresh();
          book(slot, k, 0);
          panel.scrollTop = 0;
          return;
        }
        if (x.build != null) {
          const [, k, r, t] = builds[+x.build];
          g.slot(slot, k);
          g.bind(
            k,
            [r, t].filter((n) => level >= unlock(n)),
          );
          return redraw(k, 0);
        }
        redraw();
      }),
  );
}
el("#stars").onclick = () => starmap(g, panel, dialog, () => writable);
el("#book").onclick = () => book();

function bag() {
  workshop(g, panel, dialog, () => writable);
}
function pickup() {
  const i = g.pickup();
  if (i) {
    play(10);
    say("獲得　" + label(i));
  }
}
function retry() {
  if (count) return;
  retryRun(g)
  data = g.data;
  g = enter();
  refresh();
  panel.close();
  clear();
}
el("#take").onclick = pickup;
el("#again").onclick = retry;
el("#bag").onclick = bag;
function cast(i: number, a?: number, range = 5) {
  if (panel.open || !g.hp) return;
  const id = g.data.bar[i];
  if ((id === 5 || id === 32) && a === undefined && (moving.x || moving.z))
    a = angle(point(), moving);
  if (g.action >= 0) {
    queued = i;
    aimDistance = range;
    dir = a;
    expires = performance.now() + 650;
    return;
  }
  if (!g.cast(id, a, range)) {
    const c = g.spec(id);
    if (g.cores.has(9) && [11, 28, 30, 31].includes(id))
      say("唯一巨靈只允許召喚巨像");
    else if (g.hp <= c.blood) say("生命不足");
    else if (g.mp < c.price) say("靈力不足");
  }
}
function input() {
  // Safari can ignore the viewport zoom limit. Gameplay uses Pointer Events,
  // so cancel native tap gestures only on surfaces that need no click or scroll.
  for (const surface of [canvas, el("#pad"), el("#actions")]) {
    surface.addEventListener(
      "touchend",
      (e) => {
        if (e.cancelable) e.preventDefault();
      },
      { passive: false },
    );
  }
  document.addEventListener("dblclick", (e) => e.preventDefault());
  document.addEventListener("gesturestart", (e) => e.preventDefault(), {
    passive: false,
  });

  addEventListener("pointerdown", resume);
  addEventListener("keydown", resume);
  window.onkeydown = (e) => {
    if (panel.open) {
      if (e.code === "KeyB" && panel.querySelector(".item")) panel.close();
      return;
    }
    if (e.repeat) return;
    held.add(e.code);
    const i = [
      "Digit1",
      "Digit2",
      "Digit3",
      "Digit4",
      "Digit5",
      "Space",
    ].indexOf(e.code);
    if (i >= 0) {
      e.preventDefault();
      cast(i);
    }
    if(e.code==="KeyM")el("#realm").click()
    if(e.code==="KeyF")el("#use").click()
    if (e.code === "KeyT") el("#stars").click();
    if (e.code === "KeyK") book();
    if (e.code === "KeyE") pickup();
    if (e.code === "KeyB") bag();
    if (e.code === "Escape") settings();
  };
  window.onkeyup = (e) => held.delete(e.code);
  const pad = el("#pad");
  pad.onpointerdown = (e) => {
    if (padId !== -1) return;
    padId = e.pointerId;
    pad.setPointerCapture(padId);
    drag(e);
  };
  function drag(e: PointerEvent) {
    if (e.pointerId !== padId) return;
    const r = pad.getBoundingClientRect(),
      dx = e.clientX - r.x - r.width / 2,
      dy = e.clientY - r.y - r.height / 2;
    const len = Math.max(38, Math.hypot(dx, dy));
    stick = point(dx / len, -dy / len);
    el("#pad div").style.transform =
      "translate(" + stick.x * 38 + "px," + -stick.z * 38 + "px)";
  }
  pad.onpointermove = drag;
  pad.onlostpointercapture = (e) => {
    if (e.pointerId === padId) {
      stick = point();
      padId = -1;
      el("#pad div").style.transform = "";
    }
  };
  buttons.forEach((b, id) => {
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      aims.set(e.pointerId, { id, x: e.clientX, y: e.clientY });
    };
    b.onpointerup = (e) => {
      const start = aims.get(e.pointerId);
      if (!start) return;
      const dx = e.clientX - start.x,
        dy = start.y - e.clientY;
      const len = Math.hypot(dx, dy);
      cast(id, len > 14 ? Math.atan2(dx, dy) : undefined, len / 13);
      aims.delete(e.pointerId);
    };
    b.onlostpointercapture = (e) => aims.delete(e.pointerId);
  });
  canvas.onpointerdown = (e) => {
    if (e.button || e.pointerType === "touch") return;
    canvas.setPointerCapture(e.pointerId);
    attack = true;
    const c = w.project(g.p, 0);
    dir = Math.atan2(e.clientX - c.x, (c.y - e.clientY) * 1.25);
    cast(0, dir);
  };
  canvas.onlostpointercapture = () => (attack = false);
  window.onblur = () => {
    clear();
    if (!panel.open && g.hp && !count) settings();
  };
  document.onvisibilitychange = () => {
    if (document.hidden) clear();
  };
}
function settings() {
  dialog(
    "裂界 · 幽燼誓約",
    '<a class="lablink" href="?perf=1">效能測試　↗</a>' +
      "<p>K 開啟符文與菁英地城。沿長廊往北，擊敗沉鐘之王。離開後保留等級與裝備，下次從前庭出發。</p><p>WASD 移動，按住左鍵攻擊，B 開背包，E 拾取。點按自動選敵，拖曳技能指定方向，箭雨、結界及符印可拉遠指定落點。</p>" +
      g.data.bar
        .map(
          (id, i) =>
            keys[i] +
            "　" +
            skills[id][0] +
            "　" +
            Number(g.spec(id).price.toFixed(2)) +
            " 靈力　" +
            Number(g.spec(id).cool.toFixed(2)) +
            " 秒",
        )
        .join("<br>") +
      '<p>畫質 <select id="quality">' +
      ["低", "中", "高", "極高"]
        .map((n, i) => '<option value="' + i + '">' + n + "</option>")
        .join("") +
      '</select> <select id="api"><option value="auto">自動</option><option value="gl">WebGL 2</option><option value="gpu">WebGPU</option></select></p><small>' +
      `渲染 ${canvas.width} × ${canvas.height} · ` +
      w.engine.name +
      " · " +
      w.engine.getFps().toFixed(1) +
      " FPS · " +
      (writable ? "自動存檔" : "唯讀") +
      '</small><br><button id="apply">套用並重入地城</button><button id="resume">繼續</button>',
  );
  const quality = panel.querySelector<HTMLSelectElement>("#quality")!,
    api = panel.querySelector<HTMLSelectElement>("#api")!;
  quality.value = String(q);
  api.value = mode;
  el("#apply").onclick = () => {
    params.set("q", quality.value);
    params.set("api", api.value);
    location.assign(url);
  };
  el("#resume").onclick = () => panel.close();
}
const w = await world(canvas, mode, q, g.mobs.length).catch((e) => {
  el("#loading span").textContent = "渲染初始化失敗 · " + e.message;
  const b = document.createElement("button");
  b.textContent = "使用 WebGL 2 重新載入";
  b.onclick = () => {
    params.set("api", "gl");
    location.assign(url);
  };
  el("#loading").append(b);
  throw e;
});
if(g.data.atlas.run)await w.loadRealm(g.data.atlas.run.zone)
const atlas=atlasUI(()=>g,w.loadRealm,dialog,panel,retry,save,()=>writable,say)
const monitor = test ? lab(w, g, test) : null;
const gpuTimer = monitor?.gpu ?? new EngineInstrumentation(w.engine);
if (!monitor) {
  if (!count && !params.has("fixed") && w.engine.getCaps().timerQuery) {
    try {
      gpuTimer.captureGPUFrameTime = true;
    } catch {}
  }
  w.scene.onDisposeObservable.addOnce(() => gpuTimer.dispose());
}
let gpuCount = 0;
if (!test) input();
let reduced = false;
function targetScale() {
  return initialScale(
    q,
    canvas.clientWidth,
    canvas.clientHeight,
    devicePixelRatio,
  );
}
function resize() {
  w.engine.setHardwareScalingLevel(targetScale());
}
resize();
window.onresize = resize;
if (monitor) document.onvisibilitychange = () => monitor.pause();
addEventListener("pagehide", (e) => {
  if (!e.persisted) {
    monitor?.dispose();
    w.engine.stopRenderLoop();
    w.scene.dispose();
    w.engine.dispose();
  }
});
el("#settings").onclick = settings;
const labels = new Map<object, HTMLElement>();
function place(node: HTMLElement, p: typeof g.p, h: number) {
  const v = w.project(p, h);
  node.style.left = v.x + "px";
  node.style.top = v.y + "px";
}
function ui() {
  const hp = Math.ceil(g.hp),
    mp = Math.floor(g.mp);
  el("#level").textContent = String(g.data.level);
  el(".hp span").textContent =
    hp + " / " + g.max + (g.shield >= 1 ? " ◈" + Math.floor(g.shield) : "");
  el(".mp span").textContent = mp + " / " + g.mana;
  for (const [name, f] of [
    [".hp", g.hp / g.max],
    [".mp", g.mp / g.mana],
    [".xp", g.data.xp / g.need],
  ] as const)
    el(name).style.setProperty("--p", 100 * f + "%");
  el("#area").textContent = count
    ? "試煉 · " + count
    : g.won
      ? "誓約已成"
      : g.p.z < 8
        ? "灰燼前庭"
        : g.p.z < 18
          ? "懺悔長廊"
          : "沉鐘聖所";
  if(g.data.atlas.run)el("#area").textContent=regions[g.data.atlas.run.zone]+" · "+titles[here(g.data.atlas.run).kind]
  if(!count)atlas.update()
  const king = g.mobs.find((m) => m.kind === 3);
  el("#boss").hidden = !king || (!g.data.atlas.run&&g.p.z < 18);
  if (king) {
    el("#boss").textContent =
      "沉鐘之王" +
      (king.hp <= 260 ? " · 震怒" : "") +
      "　" +
      Math.ceil(king.hp / 5.2) +
      "%";
    el("#boss").style.setProperty("--p", king.hp / 5.2 + "%");
  }
  el("sup").textContent = g.data.bag.length ? String(g.data.bag.length) : "";
  const drop = g.nearestLoot();
  el("#take").hidden = !drop;
  if (drop) {
    el("#take").style.color = colors[drop.item.tier];
    el("#take").textContent =
      g.data.bag.length >= 64
        ? "背包已滿 · 請入庫"
        : "拾取　" + rarity[drop.item.tier] + " · " + label(drop.item);
  }
  el("#again").hidden = !g.won;
  buttons.forEach(
    (b, i) =>
      (b.lastElementChild!.textContent =
        g.mine && g.data.bar[i] === 33
          ? "爆"
          : g.cd[g.data.bar[i]] > 0.05
            ? g.cd[g.data.bar[i]].toFixed(1)
            : ""),
  );
  const objects = new Set<object>(g.mobs);
  const occupied: { x: number; y: number }[] = [];
  function mark(l: Game["loot"][number]) {
    if (
      occupied.length >= 8 ||
      dist(l, g.p) > 10 ||
      !visible(l.item, g.data.filter)
    )
      return;
    const v = w.project(l, 1);
    if (
      occupied.some(
        (p) => Math.abs(p.x - v.x) < 132 && Math.abs(p.y - v.y) < 27,
      )
    )
      return;
    occupied.push(v);
    objects.add(l);
  }
  if (drop) mark(drop);
  for (const l of g.loot) if (l.item.tier === 3) mark(l);
  for (const l of g.loot) if (l.item.tier !== 3) mark(l);

  for (const [key, node] of labels)
    if (!objects.has(key)) {
      node.remove();
      labels.delete(key);
    }
  let closest: (typeof g.mobs)[number] | undefined,
    range = 6;
  for (const m of g.mobs)
    if (m.kind >= 4) {
      const d = dist(m, g.p);
      if (d < range) {
        closest = m;
        range = d;
      }
    }
  for (const obj of objects as Set<
    (typeof g.mobs)[number] | (typeof g.loot)[number]
  >) {
    const loot = "item" in obj;
    if (!labels.has(obj)) {
      const n = document.createElement(loot ? "em" : "i");
      labels.set(obj, n);
      el("#labels").append(n);
      if (!loot && obj.elite >= 0) {
        n.style.borderColor = hues[obj.elite];
        n.style.color = hues[obj.elite];
      }
      if (loot) {
        n.textContent =
          (obj.item.tier === 3 ? "✦ 傳奇 · " : "◆ ") + label(obj.item);
        n.style.color = colors[obj.item.tier];
      }
    }
    const node = labels.get(obj)!;
    node.hidden = dist(obj, g.p) > 10 || (!loot && obj.kind === 3);
    if (!node.hidden) {
      place(node, obj, loot ? 1 : 2.34);
      if (!loot && obj.kind >= 4) {
        if (obj === closest)
          node.dataset.title =
            (obj.elite >= 0 ? elites[obj.elite] + " · " : "") +
            types[obj.kind][0] +
            (obj.freeze > 0 ? " ❄" : obj.burn ? " 🔥" : "");
        else delete node.dataset.title;
      }
      if (!loot)
        node.style.setProperty(
          "--p",
          (100 * obj.hp) / types[obj.kind][1] + "%",
        );
    }
  }
}
let loadMs = 0;
const sample: number[] = [];
let frames = 0,
  dead = 0,
  adjust = 0;
if (import.meta.env.DEV || params.has("probe"))
  Object.assign(window, { getGame: () => g, w, ui, waypoint, readyMs: () => loadMs, sample });
w.engine.runRenderLoop(() => {
  if (
    panel.open ||
    document.hidden ||
    matchMedia("(orientation:portrait) and (pointer:coarse)").matches
  ) {
    monitor?.pause();
    return;
  }
  if (monitor?.meter.done) return;
  const started = monitor?.start() ?? 0;
  const ms = w.engine.getDeltaTime(),
    dt = Math.min(0.12, ms / 1000);
  // Resize before rendering. WebGPU must submit the preceding frame before its targets are replaced.
  if (
    (test ? test.adaptive : !count && !params.has("fixed")) &&
    (adjust += dt) > 6
  ) {
    adjust = 0;
    const current = w.engine.getHardwareScalingLevel();
    const next = adapt(current, targetScale(), w.engine.getFps(), reduced);
    const gpu = gpuTimer.captureGPUFrameTime
      ? gpuTimer.gpuFrameTimeCounter
      : null;
    const confirmed =
      gpu &&
      gpuBound(gpu.count - gpuCount, gpu.average / 1e6, w.engine.getFps());
    gpuCount = gpu?.count ?? 0;
    if (!confirmed && next.scale > current) next.scale = current;
    if (w.engine.getFps() < 24) next.reduced = true;
    if (Math.abs(current - next.scale) > 0.01)
      w.engine.setHardwareScalingLevel(next.scale);
    if (next.reduced !== reduced) {
      reduced = next.reduced;
      w.budget(reduced);
    }
  }
  moving = point(
    stick.x + Number(held.has("KeyD")) - Number(held.has("KeyA")),
    stick.z + Number(held.has("KeyW")) - Number(held.has("KeyS")),
  );
  if (queued >= 0 && g.action < 0) {
    if (performance.now() < expires) cast(queued, dir, aimDistance);
    queued = -1;
  }
  if (attack && g.action < 0 && !g.cd[g.data.bar[0]]) cast(0, dir);
  if (frames >= 4 && !count)
    for (let left = dt; left > 0; left -= 1 / 60)
      g.tick(Math.min(left, 1 / 60), moving);
  if (monitor && frames >= 5)
    for (let left = dt; left > 0; left -= 1 / 60)
      monitor.trial.tick(g, Math.min(left, 1 / 60));
  for (const f of g.fx.splice(0)) {
    if (f.id === 70) {
      if (!test) play(70);
      continue;
    }
    w.effect(f.id===86?{...f,id:7}:f);
    if (!test) play(f.id>=80?6:f.id);
    if (f.id === 7)
      say(
        "Lv. " +
          g.data.level +
          (g.data.level <= 16
            ? "　星脈 +" + (g.data.level === 16 ? 2 : 4)
            : "") +
          (g.data.level === 6
            ? "　第三槽解鎖"
            : g.data.level <= 7
              ? "　解鎖誓印 · 點選「符」"
              : "　誓印提升"),
      );
    if (f.value) {
      const n = document.createElement("strong");
      n.textContent = String(f.value);
      n.style.color = f.id === 9 ? "#ff7361" : "#ffe4ab";
      el("#labels").append(n);
      place(n, f.p, 1.9);
      n.onanimationend = () => n.remove();
    }
  }
  const renderStart = monitor ? performance.now() : 0;
  w.draw(g, dt, dist(moving, point()));
  if (!test && g.hp > 0)
    ambience(
      g.action < 0 ? Math.hypot(moving.x, moving.z) : 0,
      (g.p.z>18||!!g.data.atlas.run)&&g.mobs.some((m)=>m.kind===3),g.data.atlas.run?.zone,
    );
  const sceneCost = monitor ? performance.now() - renderStart : 0;
  ui();
  if (++frames === 4) {
    loadMs = performance.now();
    el("#loading").hidden = true;
    el("#hud").hidden = false;
    if (!writable && !count)
      dialog("存檔保護", "原存檔無法讀取，已停用寫入並保留原資料。");
  }
  if (frames > 5) {
    sample.push(ms);
    if (sample.length > 1800) sample.shift();
  }
  monitor?.end(started, sceneCost, reduced);
  if (!g.hp && (dead += dt) > 1.1) {
    dead = 0;
    dialog(
      "誓火未熄",
      '<p>已保留等級、背包與裝備。</p><button id="retry">重新挑戰</button>',
      false,
    );
    el("#retry").onclick = retry;
  }
});
