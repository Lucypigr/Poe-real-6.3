import {
  regions,
  titles,
  here,
  events,
  travel,
  leave,
  start,
  interact,
  clearRoom,
  door,
  directions,
  risks,
  phase,
  danger,
  mineral,
  pools,
  difficulties,
  target,
  type Run,
} from "./atlas";
import { dist, type Game } from "./game";
import { materials, bases } from "./arsenal";
import { inks } from "./courts";
import "./atlas.css";

const detail = [
  "擊退守箱人，取得兩件區域裝備",
  "支付 15% 最大生命，換取 65 秒恩賜",
  "破開夾牆後取得三件區域裝備",
  "擊退雷暴裂隙敵群，取得兩件裝備",
  "40 秒內每秒恢復 6 生命",
  "守住陣地清除亡靈，取得兩件裝備",
  "用 12 鐵砂交換兩份材料",
  "依地面光印移動，按線索依序點亮三印。選錯則封鎖",
  "用 8 鐵砂與 3 餘燼鍛造，返還 1 餘燼，限一次",
  "釋放並擊敗全菁英小隊，取得三件裝備",
  "獻祭 25% 最大生命，迎擊大群敵人，取得四件裝備",
  "35 秒內清場可得兩件裝備，逾時封鎖",
];
const icons = ["✧", "☩", "⚒", "❆", "♧", "◈"];
function chart(a: Run, mini = false) {
  const r = here(a),
    known = a.rooms.filter(
      (n) => n.seen || n.doors.some((j) => a.rooms[j]?.seen),
    );
  const spans = known.map((n) => n.x * 56),
    rows = known.map((n) => -n.z * 48);
  const left = Math.min(...spans),
    top = Math.min(...rows);
  const view = mini
    ? [r.x * 56 - 85, -r.z * 48 - 75, 170, 150]
    : [
        left - 40,
        top - 32,
        Math.max(...spans) - left + 80,
        Math.max(...rows) - top + 64,
      ];
  let roads = "",
    tokens = "";
  for (const n of known) {
    const x = n.x * 56,
      y = -n.z * 48;
    if (n.seen)
      for (const id of n.doors) {
        const dest = a.rooms[id];
        if (dest)
          roads +=
            '<path d="M' +
            x +
            " " +
            y +
            " L" +
            dest.x * 56 +
            " " +
            -dest.z * 48 +
            '" stroke="#bd9861" stroke-width="3"/>';
      }
    const label = !n.seen
      ? "?"
      : n.kind === 7
        ? a.finished
          ? "出口"
          : "王座"
        : n.event >= 0
          ? n.state === "done"
            ? "已取"
            : n.state === "failed"
              ? "失敗"
              : n.kind === 5
                ? "秘寶"
                : "事件"
          : n.kind === 0
            ? "安息"
            : titles[n.kind];
    tokens += `<g transform="translate(${x},${y})"><rect x="-19" y="-15" width="38" height="30" rx="5" fill="${n === r ? "#564128" : n.seen ? "#162735" : "#0a0b12"}" stroke="${n === r ? "#ffe3a5" : n.seen ? inks[a.zone] : "#706148"}"/><text x="0" y="4" fill="#fce6bd" stroke="none" font-size="12" text-anchor="middle">${label}</text></g>`;
  }
  return (
    '<svg viewBox="' +
    view.join(" ") +
    '">' +
    roads +
    tokens +
    '<circle class="playerDot" r="4" fill="white" stroke="#e8a83f"/></svg>'
  );
}
function dot(root: HTMLElement, g: Game) {
  const r = here(g.data.atlas.run!),
    c = root.querySelector(".playerDot")!;
  c.setAttribute("cx", String(r.x * 56 + (g.p.x / r.w) * 17));
  c.setAttribute("cy", String(-r.z * 48 - (g.p.z / r.h) * 13));
}
export function atlasUI(
  game: () => Game,
  load: (zone: number) => Promise<void>,
  dialog: (t: string, h: string, close?: boolean) => void,
  panel: HTMLDialogElement,
  reenter: () => void,
  save: () => void,
  writable: () => boolean,
  say: (s: string) => void,
) {
  const el = (s: string) => document.querySelector<HTMLElement>(s)!;
  const mini = el("#mini"),
    use = el("#use");
  let stamp = "",
    checkpoint = 0;
  function choose(z = 0, t = 0) {
    const g = game(),
      a = g.data.atlas;
    dialog(
      "裂界遠征",
      `<section class="expedition" style="--realm:${inks[z]}"><div>${regions.map((name, i) => `<button data-zone="${i}" aria-pressed="${z === i}" ${i >= a.unlocked ? "disabled" : ""}>${icons[i]}　${name}　${i >= a.unlocked ? "未開" : "L" + (i * 2 + 1)}</button>`).join("")}</div><article><small>第 ${z + 1} 域　／　${risks[z]} 警戒</small><h3>${regions[z]}</h3>${difficulties.map((name, i) => `<button data-tier="${i}" aria-pressed="${t === i}">${name}</button>`).join("")}<p>建議 Lv.${1 + 2 * z + 3 * t} · ${["標準守軍", "增援與強擊", "菁英護衛與強擊"][t]}<br>首領額外 ${2 + t} 件 · ${materials[mineral[z]]}<br>${pools[z].map((i) => bases[i]).join("、")}</p><button id="embark">進入地城</button><p>沿金色箭頭找門，清場後靠近門口。點小地圖查看路線。擊敗王座守軍解鎖下區。</p></article></section>`,
    );
    panel
      .querySelectorAll<HTMLElement>("[data-zone]")
      .forEach((b) => (b.onclick = () => choose(+b.dataset.zone!, t)));
    panel
      .querySelectorAll<HTMLElement>("[data-tier]")
      .forEach((b) => (b.onclick = () => choose(z, +b.dataset.tier!)));
    el("#embark").onclick = async () => {
      if (!writable() || !g.hp) return;
      dialog("開啟裂界", "正在點亮 " + regions[z] + "…", false);
      try {
        await load(z);
        if (start(g, z, t, crypto.getRandomValues(new Uint32Array(1))[0]))
          reenter();
        else choose();
      } catch {
        dialog("無法開啟地城", "資源載入失敗，請檢查連線後再試。");
      }
    };
  }
  function map() {
    const g = game(),
      a = g.data.atlas.run;
    if (!a) return choose();
    const r = here(a);
    dialog(
      regions[a.zone] + " · " + difficulties[a.tier],
      `<section class="expedition"><div id="mapPaper">${chart(a)}</div><article><small>SEED　${a.seed}</small><h3>${titles[r.kind]} · ${r.style === 7 ? events[r.event] : danger[r.style]}</h3>探索 ${a.rooms.filter((n) => n.seen).length} / ${a.rooms.length}　·　${a.finished ? "返回王座北側出口" : r.kind === 7 ? "擊敗沉鐘之王" : "王座 " + (r.z < a.rooms[a.boss].z ? "北" : "") + (r.x > a.rooms[a.boss].x ? "西" : r.x < a.rooms[a.boss].x ? "東" : "")}<p>${r.doors
        .map((id, i) =>
          id < 0
            ? ""
            : directions[i] +
              "門 · " +
              (a.rooms[id].seen
                ? titles[a.rooms[id].kind]
                : i % 2
                  ? "未知支路"
                  : "未探索"),
        )
        .filter(Boolean)
        .join(
          "<br>",
        )}</p><button id="out">−</button><button id="in">＋</button><button id="center">居中</button><p>白點為角色，金線為通道。清除守軍後靠近門口通行。側路可找事件與秘藏。</p><button id="quitRun">結束遠征</button></article></section>`,
    );
    const paper = el("#mapPaper"),
      svg = el("#mapPaper svg");
    dot(paper, g);
    let x = 0,
      y = 0,
      z = 1,
      sx = 0,
      sy = 0;
    function paint() {
      svg.style.transform =
        "translate(" + x + "px," + y + "px) scale(" + z + ")";
    }
    paper.onpointerdown = (e) => {
      paper.setPointerCapture(e.pointerId);
      sx = e.clientX - x;
      sy = e.clientY - y;
    };
    paper.onpointermove = (e) => {
      if (paper.hasPointerCapture(e.pointerId)) {
        x = e.clientX - sx;
        y = e.clientY - sy;
        paint();
      }
    };
    el("#out").onclick = () => {
      z = Math.max(0.6, z / 1.4);
      paint();
    };
    el("#in").onclick = () => {
      z = Math.min(5, z * 1.4);
      paint();
    };
    el("#center").onclick = () => {
      x = y = 0;
      z = 1;
      paint();
    };
    el("#quitRun").onclick = () => {
      dialog(
        "結束遠征",
        "將放棄本次地圖與未拾取物品，保留角色、解鎖及背包。<button id='confirmLeave'>確定離開</button>",
      );
      el("#confirmLeave").onclick = () => {
        if (leave(g, true)) {
          reenter();
          choose();
        }
      };
    };
  }
  function event() {
    const g = game(),
      r = here(g.data.atlas.run!),
      e = r.event;
    const options =
      e === 7
        ? ["日", "月", "星"]
        : e === 6
          ? ["晶核", "封蠟"]
          : e === 8
            ? ["夜誓劍", "殉道甲"]
            : e === 1
              ? ["威力 +35%", "承傷 −32%"]
              : ["啟動"];
    dialog(
      events[e],
      "<p>" +
        detail[e] +
        (e === 7
          ? " · 線索 " +
            [0, 1, 2].map((i) => "日月星"[(r.clue + i) % 3]).join("→") +
            " 第" +
            (r.step + 1) +
            "印"
          : "") +
        "</p>" +
        options
          .map((v, i) => "<button data-rite='" + i + "'>" + v + "</button>")
          .join("") +
        "<button data-rite='-1'>永久放棄此事件</button>",
    );
    panel.querySelectorAll<HTMLElement>("[data-rite]").forEach(
      (b) =>
        (b.onclick = () => {
          if (!writable()) return;
          const result = interact(g, +b.dataset.rite!);
          panel.close();
          say(result);
        }),
    );
  }
  function nearby(g: Game, a: Run) {
    const r = here(a);
    if (!clearRoom(r)) return -1;
    if (r.event >= 0 && r.state === "idle" && dist(g.p, target(r)) <= 1.95)
      return 4;
    if (a.finished && r.kind === 7 && dist(g.p, target(r)) <= 2) return 5;
    return r.doors.findIndex(
      (id, i) => id >= 0 && dist(g.p, door(r, i)) <= 1.95,
    );
  }
  mini.onclick = el("#realm").onclick = () => {
    if (!panel.open && game().hp && writable()) map();
  };
  use.onclick = () => {
    const g = game(),
      a = g.data.atlas.run;
    if (!a || panel.open || !writable() || !g.hp) return;
    const k = nearby(g, a);
    if (k === 4) return event();
    if (k === 5) {
      if (leave(g)) {
        reenter();
        choose(Math.min(5, a.zone + 1));
      }
      return;
    }
    if (k >= 0 && travel(g, k)) reenter();
  };
  const persist = () => {
    if (game().data.atlas.run) save();
  };
  window.addEventListener("pagehide", persist);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) persist();
  });
  return {
    update() {
      const g = game(),
        a = g.data.atlas.run;
      if (!a) {
        mini.hidden = use.hidden = true;
        stamp = "";
        return;
      }
      const r = here(a),
        k = nearby(g, a);
      mini.hidden = false;
      use.hidden = k < 0;
      const status =
        r.state === "warning"
          ? "伏擊 " + Math.ceil(r.time) + " 秒"
          : r.state === "active" && r.event === 11
            ? "封印 " + Math.ceil(r.time) + " 秒"
            : r.enemies.length
              ? "剩 " + r.enemies.length + " 敵"
              : r.event >= 0 && r.state === "idle"
                ? events[r.event]
                : r.state === "failed"
                  ? "挑戰失敗"
                  : r.kind === 7
                    ? "北側出口"
                    : r.kind === 0
                      ? "安全區 · 向北"
                      : r.state === "done"
                        ? "完成"
                        : "尋找金色門";
      const label =
        status +
        (r.risk && phase(r) < 4.1
          ? " · " + risks[a.zone] + (phase(r) < 2.5 ? "預警" : "！")
          : "") +
        (a.duration > 0
          ? " · " + ["", "力", "守", "癒"][a.buff] + Math.ceil(a.duration)
          : "");
      const key = [a.seed, r.id, r.state, label].join("/");
      if (stamp !== key) {
        stamp = key;
        mini.innerHTML =
          chart(a, true) +
          "<span>" +
          a.rooms.filter((n) => n.seen).length +
          "/" +
          a.rooms.length +
          "　" +
          label +
          "</span>";
      }
      dot(mini, g);
      if (k >= 0)
        use.textContent =
          k === 4
            ? events[r.event]
            : k === 5
              ? "通關 · 返航"
              : directions[k] +
                "門 · " +
                (!a.rooms[r.doors[k]].seen && a.rooms[r.doors[k]].kind === 5
                  ? "探查暗門"
                  : "通行");
      if (performance.now() - checkpoint > 4000) {
        checkpoint = performance.now();
        save();
      }
    },
  };
}
