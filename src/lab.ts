import { jobs, recommended } from "./stars";
import { EngineInstrumentation } from "@babylonjs/core";
import type { world } from "./world";
import { config, Meter, p95, tiers, Trial } from "./perf";
import type { Game } from "./game";
const get = (id: string) => document.getElementById(id)!;
const options = (arr: string[], values = arr) =>
  arr
    .map((v, i) => '<option value="' + values[i] + '">' + v + "</option>")
    .join("");
type Config = ReturnType<typeof config>;
export function setup(c: Config) {
  document.body.classList.add("lab");
  get("loading").innerHTML =
    `<form id="choose"><small>RIFT　/　M06</small><h1>效能試煉</h1>
 <input type="hidden" name="perf" value="run">
 <label>渲染後端<select name="api">${options(["自動", "WebGL 2", "WebGPU"], ["auto", "gl", "gpu"])}</select></label>
 <label>畫質<select name="q">${options(tiers, ["0", "1", "2", "3"])}</select></label>
 <label>怪物數<select name="stress">${options(["20", "50", "100"])}</select></label>
 <label>場景<select name="scene">${options(["定點待機", "自動戰鬥", "百怪 · 多重投射 / 星痕", "百怪 · 召喚軍團 / 幽冥", "百怪 · 持續與連鎖 / 雷獄", "百怪 · 150 掉落", "混戰 · 召喚與掉寶"], ["static", "battle", "barrage", "summon", "cascade", "treasure", "mix"])}</select></label>
 <label>測試時間<select name="seconds">${options(["60 秒", "10 分鐘"], ["60", "600"])}</select></label>
 <label>畫質調節<select name="scale">${options(["固定", "自適應"], ["fixed", "auto"])}</select></label>
 <footer><a href="./">返回遊戲</a><button>開始測試</button></footer>
 <p>請保持橫向與前景。戰鬥會自動施法、補員，不寫入存檔。</p></form>`;
  const form = get("choose") as HTMLFormElement;
  const sync = () => {
    const force = !["battle", "static", "mix"].includes(form.scene.value);
    if (force) form.stress.value = "100";
    form.stress.disabled = force;
  };
  form.scene.onchange = sync;
  queueMicrotask(sync);
  for (const [k, v] of Object.entries({
    api: c.api,
    q: c.q,
    stress: c.count,
    scene: c.mode ?? (c.battle ? "battle" : "static"),
    seconds: c.seconds,
    scale: c.adaptive ? "auto" : "fixed",
  }))
    (form.elements.namedItem(k) as HTMLSelectElement).value = String(v);
}
export function lab(w: Awaited<ReturnType<typeof world>>, g: Game, c: Config) {
  const { engine, scene, shadows } = w;
  document.body.classList.add("lab", "running");
  // Only the three named stress presets opt in. Standard trials stay comparable with M04.
  const job =
    c.mode === "barrage"
      ? 2
      : c.mode === "summon"
        ? 8
        : c.mode === "cascade"
          ? 4
          : -1;
  if (job >= 0) {
    g.data.level = 8;
    g.save = () => {};
    if (!g.configure(recommended(job, 8))) throw Error("星脈壓測配置無效");
    g.hp = g.max;
    g.mp = g.mana;
  }
  const trial = new Trial(c.count, c.battle, c.mode),
    meter = new Meter(c.seconds);
  const trace = (g.trace = {
    now: () => performance.now(),
    combat: 0,
    ai: 0,
    collision: 0,
  });
  const api = engine.isWebGPU ? "WebGPU" : "WebGL 2";
  const gpu = new EngineInstrumentation(engine);
  if (engine.getCaps().timerQuery)
    try {
      gpu.captureGPUFrameTime = true;
    } catch {}
  let gpuCount = 0,
    gpuTotal = 0,
    gpuSamples = 0;
  const group = scene.renderingManager.getRenderingGroup(0);
  const prior = group.onBeforeTransparentRendering;
  let transparentStart = 0,
    transparent = 0,
    shadow = 0,
    particles = 0,
    post = 0,
    animation = 0;
  group.onBeforeTransparentRendering = () => {
    prior?.call(group);
    transparentStart = performance.now();
  };
  scene.onAfterRenderingGroupObservable.add((info) => {
    if (info.renderingGroupId === 0 && transparentStart) {
      transparent += performance.now() - transparentStart;
      transparentStart = 0;
    }
  });
  let a = 0,
    b = 0,
    d = 0;
  scene.onBeforeAnimationsObservable.add(() => (a = performance.now()));
  scene.onAfterAnimationsObservable.add(
    () => (animation += performance.now() - a),
  );
  scene.onBeforeParticlesRenderingObservable.add(() => (b = performance.now()));
  scene.onAfterParticlesRenderingObservable.add(
    () => (particles += performance.now() - b),
  );
  const map = shadows?.getShadowMap();
  map?.onBeforeBindObservable.add(() => (d = performance.now()));
  map?.onAfterUnbindObservable.add(() => (shadow += performance.now() - d));
  const watched = new WeakSet<object>();
  // Babylon 8's DefaultRenderingPipeline attaches passes to the camera.
  let passCount = 0;
  function passes() {
    for (const pp of scene.activeCamera?._postProcesses ?? []) {
      if (!pp) continue;
      if (watched.has(pp)) continue;
      watched.add(pp);
      let start = 0;
      pp.onBeforeRenderObservable.add(() => (start = performance.now()));
      pp.onAfterRenderObservable.add(() => {
        post += performance.now() - start;
        passCount++;
      });
    }
  }
  passes();
  const bar = document.createElement("section");
  bar.id = "meter";
  bar.innerHTML =
    '<output></output><button id="copy">複製報告</button><a id="restart">重設</a>';
  document.body.append(bar);
  const url = new URL(location.href);
  url.searchParams.set("perf", "1");
  (get("restart") as HTMLAnchorElement).href = url.href;
  const out = bar.querySelector("output")!;
  let report = "",
    last = -1,
    stamp = 0,
    warm = 0,
    interrupted = false,
    disposed = false,
    lastGpu = 0;
  const heap = () => {
    const mem = (
      performance as Performance & { memory?: { usedJSHeapSize: number } }
    ).memory;
    return mem ? (mem.usedJSHeapSize / 1048576).toFixed(1) + " MiB" : "N/A";
  };
  const textures = scene.textures.length;
  let summons = 0,
    drops = 0,
    shots = 0;
  const initialHeap = heap();
  const copy = get("copy");
  copy.setAttribute("disabled", "");
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(report);
      copy.textContent = "已複製";
      setTimeout(() => (copy.textContent = "複製報告"), 1700);
    } catch {
      const box = document.createElement("textarea");
      box.value = report;
      bar.append(box);
      box.focus();
      box.select();
      box.onblur = () => box.remove();
    }
  };
  const now = () => performance.now();
  function pause() {
    stamp = 0;
    interrupted = true;
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    group.onBeforeTransparentRendering = prior;
    if (gpu.captureGPUFrameTime) gpu.captureGPUFrameTime = false;
    gpu.dispose();
    g.trace = undefined;
  }
  function start() {
    passCount = shadow = particles = post = animation = transparent = 0;
    trace.combat = trace.ai = trace.collision = 0;
    return now();
  }
  function end(t: number, draw: number, reduced: boolean) {
    const cpu = now() - t;
    if (++warm <= 5 || !stamp) {
      stamp = t;
      return;
    }
    const dt = t - stamp;
    stamp = t;
    if (gpu.captureGPUFrameTime) {
      const v = gpu.gpuFrameTimeCounter;
      if (
        v &&
        v.count > gpuCount &&
        v.current > 0 &&
        Number.isFinite(v.current)
      ) {
        gpuCount = v.count;
        lastGpu = v.current / 1e6;
        gpuTotal += lastGpu;
        gpuSamples++;
      }
    }
    summons = Math.max(summons, g.spirits.length);
    drops = Math.max(drops, g.loot.length);
    shots = Math.max(shots, g.shots.length);
    const calls = engine._drawCalls.current;
    meter.add(dt, {
      cpu,
      draw,
      animation,
      shadow,
      post,
      passCount,
      particles,
      transparent,
      combat: trace.combat,
      ai: trace.ai,
      collision: trace.collision,
      calls,
      active: scene.getActiveMeshes().length,
      tri: scene.getActiveIndices() / 3,
      bones: scene.getActiveBones(),
      effects:
        g.shots.length +
        g.fields.length +
        g.spirits.length +
        g.hazards.length +
        Number(!!g.mine),
      particlesN: scene.getActiveParticles(),
    });
    if (!meter.done && last >= 0 && meter.elapsed - last < 500) return;
    last = meter.elapsed;
    passes();
    const mean = (k: string) => meter.mean(k).toFixed(3);
    const size = engine.getRenderWidth() + "×" + engine.getRenderHeight(),
      percent = p95(meter.ms).toFixed(1);
    const progress = meter.done
      ? "已完成"
      : Math.floor(meter.elapsed / 1000) + " / " + c.seconds + " s";
    out.textContent = `${api} · ${size} · ${progress}　${g.mobs.length} 隻\n即時 ${(1000 / dt).toFixed(1)}　平均 ${meter.fps.toFixed(1)} FPS　P95 ${percent} ms　DC ${calls}`;
    copy.removeAttribute("disabled");
    report = [
      "裂界 M06 · " + new Date().toISOString(),
      navigator.userAgent,
      job >= 0
        ? "星脈 · " + jobs[job] + " · " + g.data.stars.ids.length + " 點"
        : "星脈 · 未配置",
      "Babylon 8.56.2 · " +
        (c.battle
          ? "seed 1101 · 已施放 " + trial.skill + " 次"
          : "靜態 · 保留骨架動畫"),
      progress +
        " · " +
        meter.frames +
        " frames · " +
        (meter.elapsed / 1000).toFixed(2) +
        "s · 前景中斷 " +
        (interrupted ? "有" : "無"),
      api +
        " / " +
        tiers[c.q] +
        " / " +
        (c.adaptive ? "自適應" : "固定") +
        " / " +
        (reduced ? "節流" : "標準") +
        " / " +
        c.count +
        " 隻 / " +
        (c.mode ?? (c.battle ? "戰鬥" : "定點待機")),
      "CSS " +
        innerWidth +
        "×" +
        innerHeight +
        " / DPR " +
        devicePixelRatio +
        " / render " +
        size,
      "FPS " +
        meter.fps.toFixed(2) +
        " / P95 " +
        percent +
        " ms / avg " +
        (meter.elapsed / meter.frames).toFixed(2) +
        " ms",
      "CPU ms " +
        mean("cpu") +
        " / GPU ms " +
        (gpuSamples
          ? (gpuTotal / gpuSamples).toFixed(3) + " (" + gpuSamples + " samples)"
          : "N/A"),
      "Draw Calls " +
        mean("calls") +
        " / Active Meshes " +
        mean("active") +
        " / 三角面估計 (indices÷3) " +
        mean("tri"),
      "骨架 " +
        scene.skeletons.length +
        " / active bones " +
        mean("bones") +
        " / 材質 " +
        scene.materials.length +
        " / 粒子 " +
        mean("particlesN") +
        " / 在場投射物、區域及召喚 " +
        mean("effects"),
      "CPU ms 場景 " +
        mean("draw") +
        "（含動畫 " +
        mean("animation") +
        "、透明階段 " +
        mean("transparent") +
        "、粒子 " +
        mean("particles") +
        "、陰影 " +
        mean("shadow") +
        "、後製 " +
        mean("post") +
        "）",
      "CPU ms 玩家與技能 " +
        mean("combat") +
        " / 敵人 AI 與命中 " +
        mean("ai") +
        " / 空間格與分離碰撞 " +
        mean("collision"),
      "JS heap " + initialHeap + " → " + heap() + " / GPU memory N/A",
      "紋理 " +
        textures +
        " → " +
        scene.textures.length +
        " / 峰值召喚 " +
        summons +
        "、掉落 " +
        drops +
        "、投射 " +
        shots,
      "Shadow " +
        (map?.getRenderWidth() ?? "off") +
        " / post passes " +
        mean("passCount"),
    ].join("\n");
    if (meter.done) {
      bar.classList.add("finished");
      const result = document.createElement("pre");
      result.textContent = report;
      bar.append(result);
      dispose();
      engine.stopRenderLoop();
    }
  }
  return { gpu, trial, meter, start, end, pause, dispose };
}
