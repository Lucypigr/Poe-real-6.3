import * as B from "@babylonjs/core";
import "@babylonjs/loaders/glTF";
import {
  Game,
  map,
  point,
  step,
  dist,
  types,
  skills,
  colors,
  type Enemy,
  type P,
  type FX,
} from "./game";
const V = B.Vector3,
  C = B.Color3,
  hex = C.FromHexString;
const pos = (p: P, h = 0) => new V(p.x, map.height(p.z) + h, p.z);
const tau = 2 * Math.PI;
export async function world(
  canvas: HTMLCanvasElement,
  mode: string,
  q: number,
) {
  let engine: B.Engine | B.WebGPUEngine;
  try {
    if (mode === "gl" || !(await B.WebGPUEngine.IsSupportedAsync))
      throw Error("WebGPU unavailable");
    const gpu = new B.WebGPUEngine(canvas, { antialias: q >= 2 });
    const paths = (n: string) => ({
      jsPath: "./" + n + "/" + n + ".js",
      wasmPath: "./" + n + "/" + n + ".wasm",
    });
    await gpu.initAsync(paths("glslang"), paths("twgsl"));
    engine = gpu;
  } catch (err) {
    if (mode === "gpu") throw err;
    engine = new B.Engine(canvas, q >= 2);
    if (engine.webGLVersion < 2) throw Error("需要 WebGL 2");
  }
  engine.setHardwareScalingLevel([1.45, 1.18, 1, 0.83][q]);
  const scene = new B.Scene(engine),
    camera = new B.FreeCamera("eye", new V(0, 12, -12), scene);
  const instrumentation = new B.SceneInstrumentation(scene);
  camera.fov = 0.86;
  camera.minZ = 0.2;
  camera.maxZ = 48;
  scene.clearColor = new B.Color4(0.018, 0.026, 0.05, 1);
  scene.fogMode = B.Scene.FOGMODE_LINEAR;
  scene.fogStart = 15;
  scene.fogEnd = 31;
  scene.fogColor = hex("#243751");
  const sky = new B.HemisphericLight("sky", V.Up(), scene);
  sky.diffuse = hex("#c0daff");
  sky.intensity = 0.7;
  sky.groundColor = hex("#453752");
  const sun = new B.DirectionalLight("moon", new V(0.45, -1, -0.35), scene);
  sun.diffuse = hex("#accaff");
  sun.intensity = 1.19;
  sun.shadowMinZ = 1;
  sun.shadowMaxZ = 45;
  sun.shadowFrustumSize = 26;
  const shadows = q ? new B.ShadowGenerator(q === 3 ? 2048 : 1024, sun) : null;
  if (shadows) {
    shadows.usePercentageCloserFiltering = true;
    shadows.bias = 0.001;
    shadows.normalBias = 0.035;
    shadows.setDarkness(0.18);
  }
  let pipe: B.DefaultRenderingPipeline | undefined;
  if (q >= 2) {
    pipe = new B.DefaultRenderingPipeline("light", true, scene, [camera]);
    pipe.bloomEnabled = true;
    pipe.bloomThreshold = 0.73;
    pipe.bloomWeight = 0.32;
    pipe.bloomKernel = 36;
  }
  scene.imageProcessingConfiguration.toneMappingEnabled = true;
  scene.imageProcessingConfiguration.exposure = 1.32;
  scene.imageProcessingConfiguration.vignetteEnabled = true;
  scene.imageProcessingConfiguration.vignetteWeight = 3.45;
  const mat = (name: string, color: string, light = 0) => {
    const m = new B.StandardMaterial(name, scene);
    m.diffuseColor = hex(color);
    m.specularColor = new C(0.12, 0.12, 0.12);
    m.emissiveColor = m.diffuseColor.scale(light);
    m.backFaceCulling = false;
    return m;
  };
  const gold = mat("brass", "#c49047", 0.38),
    dark = mat("basalt", "#34405a"),
    red = mat("silk", "#6f1823"),
    glow = mat("ember", "#ff802d", 3);
  // Keep matte silk and stone under sky and moon. Torch intensities target PBR falloff.
  dark.maxSimultaneousLights = red.maxSimultaneousLights = 2;
  const floor = new B.PBRMaterial("schist", scene);
  floor.albedoTexture = new B.Texture("./ash.webp", scene);
  floor.bumpTexture = new B.Texture("./relief.webp", scene);
  floor.metallic = 0.18;
  floor.roughness = 0.66;
  floor.albedoColor = hex("#747f93");
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    m: B.Material,
  ) {
    const b = B.MeshBuilder.CreateBox(
      "stone",
      { width: w, height: h, depth: l },
      scene,
    );
    b.position.set(x, y, z);
    b.material = m;
    b.receiveShadows = true;
    return b;
  }
  const stat: B.Mesh[] = [];
  for (let z = -10; z <= 38; z += 4) {
    const h = map.height(z);
    for (let x = -8; x <= 8; x += 4) {
      if (Math.abs(x) > 4 && z > 8 && z < 18) continue;
      const tile = box(x, h - 0.31, z, 4, 0.6, 4, floor);
      if (z === 14) {
        tile.rotation.x = -Math.atan(0.3);
        tile.position.y -= 0.16;
      }
    }
  }
  function tube(path: B.Vector3[], r: number, m: B.Material) {
    const b = B.MeshBuilder.CreateTube(
      "inlay",
      { path, radius: r, tessellation: 7 },
      scene,
    );
    b.material = m;
    return b;
  }
  const circle = (r: number, h: number, z: number = 0, n = 64) =>
    Array.from(
      { length: n + 1 },
      (_, i) =>
        new V(Math.sin((i * tau) / n) * r, h, z + Math.cos((i * tau) / n) * r),
    );
  function seal(z: number, r: number) {
    const h = map.height(z) + 0.009;
    for (const a of [1, 0.96, 0.78, 0.29])
      stat.push(tube(circle(r * a, h, z), 0.017, gold));
    for (let i = 0; i < 12; i++) {
      const path = [0, 1, 2, 0].map((k) =>
        pos(
          step(point(0, z), ((i + k) * tau) / 12, r * (k === 1 ? 0.3 : 0.78)),
          0.01,
        ),
      );
      stat.push(tube(path, 0.012, gold));
    }
  }
  seal(0, 3.55);
  seal(27, 5);
  // Pilgrim path: paired bands and keyed stone joints
  for (const side of [-1, 1]) {
    for (const x of [2.36, 2.49]) {
      stat.push(
        tube(
          [-9, 12, 16, 34].map((z) => pos(point(side * x, z), 0.028)),
          0.021,
          gold,
        ),
      );
    }
    for (let z = -7; z <= 33; z += 2) {
      const x = side * 2.43;
      stat.push(
        tube(
          [
            [0, -0.33],
            [0.18, 0],
            [0, 0.33],
            [-0.18, 0],
            [0, -0.33],
          ].map(([dx, dz]) => pos(point(x + dx, z + dz), 0.04)),
          0.023,
          gold,
        ),
      );
    }
  }
  for (let z = 10; z < 19; z += 0.5) {
    const y = map.height(z);
    stat.push(box(0, y + 0.006, z, 2.35, 0.022, 0.505, red));
    for (const x of [-1.11, 1.11])
      stat.push(box(x, y + 0.022, z, 0.033, 0.021, 0.49, gold));
  }
  const assets = new Map<string, B.AssetContainer>();
  const names = [
    "Knight",
    "Minion",
    "Mage",
    "Rogue",
    "Warrior",
    "Skeleton_Axe",
    "Skeleton_Blade",
    "Skeleton_Staff",
    "pillar_decorated",
    "wall_archedwindow_gated",
    "wall_broken",
    "rubble_large",
    "torch_lit",
    "banner_patternA_red",
    "candle_triple",
    "table_medium_tablecloth_decorated_B",
  ];
  for (let i = 0; i < names.length; i += 5)
    await Promise.all(
      names.slice(i, i + 5).map(async (n) => {
        const c = await B.LoadAssetContainerAsync(
          "./" + n + (n.startsWith("Skeleton_") ? ".gltf" : ".glb"),
          scene,
        );
        assets.set(n, c);
      }),
    );
  function prop(n: string, x: number, y: number, z: number, s = 1, a = 0) {
    const root = assets
      .get(n)!
      .instantiateModelsToScene(undefined, false, { doNotInstantiate: false })
      .rootNodes[0] as B.TransformNode;
    root.position.set(x, y, z);
    root.scaling.scaleInPlace(s);
    root.rotate(B.Axis.Y, a);
    root.getChildMeshes().forEach((m) => {
      if (m instanceof B.InstancedMesh) m.sourceMesh.receiveShadows = true;
      else m.receiveShadows = true;
      m.setEnabled(true);
      if (q > 1 && n.includes("pillar")) shadows?.addShadowCaster(m);
    });
    return root;
  }
  const fires: P[] = [],
    arches: B.Mesh[] = [];
  for (const sign of [-1, 1]) {
    for (let i = -2; i < 10; i++) {
      const z = i * 4,
        w = map.width(z) + 1;
      prop(
        i % 3 ? "wall_archedwindow_gated" : "wall_broken",
        sign * w,
        map.height(z),
        z,
        1.09,
        (sign * Math.PI) / 2,
      );
      prop("rubble_large", sign * (w - 0.15), map.height(z), z + 1, 0.32, i);
    }
    for (const z of [-5, 3, 9, 17, 24, 32]) {
      const x = sign * (map.width(z) + 0.49),
        y = map.height(z);
      prop("pillar_decorated", x, y, z, 1.18);
      prop(
        "banner_patternA_red",
        x - sign * 0.7,
        y + 2.9,
        z,
        1.2,
        (sign * Math.PI) / 2,
      );
      const tx = x - sign * 1.34;
      prop("torch_lit", tx, y + 0.65, z, 1.6);
      fires.push(point(tx, z));
    }
    for (const z of [8.1, 18.2, 33]) {
      const y = map.height(z);
      for (let j = 0; j < 3; j++) {
        const line = Array.from(
          { length: 19 },
          (_, i) =>
            new V(
              sign * (4 - 4 * (i / 18) ** 2),
              y + 2.5 + i * 0.18 + j * 0.16,
              z,
            ),
        );
        arches.push(tube(line, j === 1 ? 0.06 : 0.18, j === 1 ? gold : dark));
      }
    }
  }
  for (let i = 0; i < 10; i++)
    box(0, i * 0.12 - 0.05, 12.2 + i * 0.4, 7.4, 0.25, 0.41, floor);
  for (let i = -2; i <= 2; i++)
    prop("wall_archedwindow_gated", i * 4, 1.2, 36, 2);
  prop("table_medium_tablecloth_decorated_B", 0, 1.2, 33, 1.6);
  for (const x of [-2, 2]) prop("candle_triple", x, 1.2, 32, 2);
  // Headless effigies with chipped plinths
  for (const x of [-5, 5]) {
    const k = assets
      .get("Knight")!
      .instantiateModelsToScene(undefined, true, { doNotInstantiate: true });
    const root = k.rootNodes[0] as B.TransformNode;
    root.position.set(x, 0.7, 7);
    root.scaling.scaleInPlace(1.65);
    root.getChildMeshes().forEach((m) => {
      if (/Head|Helmet|Shield|Sword|ArmLeft/.test(m.name)) m.setEnabled(false);
      else m.material = dark;
    });
    prop("rubble_large", x, 0, 7, 0.39);
    box(x, 0.28, 7, 2, 0.6, 2, dark);
  }
  // Batch by material and zone. A multi-material submesh still costs a draw.
  const groups = new Map<string, B.Mesh[]>();
  for (const m of [
    ...stat,
    ...scene.meshes.filter(
      (m): m is B.Mesh =>
        m instanceof B.Mesh && m.material === floor && !stat.includes(m),
    ),
  ]) {
    m.computeWorldMatrix(true);
    const key =
      m.material!.uniqueId +
      ":" +
      Math.floor(m.getBoundingInfo().boundingBox.centerWorld.z / 8) +
      ":" +
      m.receiveShadows;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(m);
  }
  for (const group of groups.values()) {
    const receive = group[0].receiveShadows;
    const batch = B.Mesh.MergeMeshes(group, true, true);
    if (batch) batch.receiveShadows = receive;
  }
  for (const mesh of scene.meshes) {
    if (!mesh.skeleton && !mesh.isAnInstance) mesh.freezeWorldMatrix();
    mesh.isPickable = false;
  }
  scene.skipPointerMovePicking = true;
  const lights = [0, 1].map(() => {
    const l = new B.PointLight("fire", V.Zero(), scene);
    l.diffuse = hex("#ff7329");
    l.range = 7;
    return l;
  });
  const heroLight = new B.PointLight("vow", V.Zero(), scene);
  heroLight.diffuse = hex("#ffe7b5");
  heroLight.intensity = 7;
  heroLight.range = 5;
  function disc(r: number, m: B.Material) {
    const b = B.MeshBuilder.CreateDisc(
      "circle",
      { radius: r, tessellation: 48 },
      scene,
    );
    b.material = m;
    b.rotation.x = Math.PI / 2;
    return b;
  }
  const shade = mat("occlusion", "#040610");
  shade.alpha = 0.78;
  const ao = new B.DynamicTexture("contact", 128, scene, false);
  const brush = ao.getContext();
  const radial = brush.createRadialGradient(64, 64, 2, 64, 64, 64);
  radial.addColorStop(0, "white");
  radial.addColorStop(0.5, "#ffffffbe");
  radial.addColorStop(1, "#ffffff00");
  brush.fillStyle = radial;
  brush.fillRect(0, 0, 128, 128);
  ao.update();
  shade.opacityTexture = ao;
  const warning = mat("danger", "#ff2712", 1.5);
  warning.alpha = 0.48;
  const warnEdge = mat("edge", "#ff521c", 3);
  function actor(n: number) {
    const k = assets
      .get(["Minion", "Rogue", "Mage", "Warrior", "Knight"][n])!
      .instantiateModelsToScene((x) => x);
    const root = k.rootNodes[0] as B.TransformNode,
      scale = [1, 1, 1.14, 1.95, 1.15][n];
    root.scaling.scaleInPlace(scale);
    for (const m of root.getChildMeshes()) {
      if (/Shield|Sword/.test(m.name)) {
        m.setEnabled(false);
        continue;
      }
      shadows?.addShadowCaster(m);
      m.receiveShadows = true;
    }
    if (n === 4) {
      const hand = root
        .getChildTransformNodes()
        .find((m) => m.name === "handslot.r");
      if (hand) {
        // Crossguard and gilded central ridge of the oath blade
        const sword = new B.TransformNode("Oath", scene);
        sword.parent = hand;
        sword.rotation.x = 1.15;
        for (const side of [-1, 1]) {
          const edge = tube(
            [
              new V(side * 0.08, 0.15, 0),
              new V(side * 0.06, 1.1, 0),
              new V(0, 1.42, 0),
            ],
            0.03,
            gold,
          );
          edge.parent = sword;
        }
        const ridge = B.MeshBuilder.CreateCylinder(
          "steel",
          {
            height: 1.48,
            diameterBottom: 0.205,
            diameterTop: 0,
            tessellation: 4,
          },
          scene,
        );
        ridge.parent = sword;
        ridge.position.y = 0.79;
        ridge.material = mat("steel", "#bceaff", 0.7);
        const guard = tube(
          [new V(-0.31, 0.2, 0), new V(0, 0.11, 0), new V(0.31, 0.2, 0)],
          0.05,
          gold,
        );
        guard.parent = sword;
      }
    }
    if (n < 4) {
      const hand = root
        .getChildTransformNodes()
        .find((m) => m.name === "handslot.r");
      if (hand) {
        const w = prop(
          ["Skeleton_Axe", "Skeleton_Blade", "Skeleton_Staff", "Skeleton_Axe"][
            n
          ],
          0,
          0,
          0,
          n === 3 ? 1.45 : 1,
        );
        w.parent = hand;
      }
    }
    const shadow = disc(scale * 0.83, shade),
      ring = disc(1, warning),
      edge = tube(circle(1, 0), 0.024, warnEdge);
    const details = root
      .getChildMeshes()
      .filter((m) => /Helmet|Cloak|Jaw|Eyes/.test(m.name));
    let anim = "",
      current: B.AnimationGroup | undefined;
    function play(name: string, speed = 1) {
      if (name === anim) return;
      anim = name;
      current?.stop();
      current = k.animationGroups.find((g) => g.name.endsWith(name));
      current?.start(!/Death|Hit|Attack|Spell|Dodge/.test(name), speed);
    }
    function pose(progress: number) {
      if (current) {
        current.pause();
        current.goToFrame(
          current.from + (current.to - current.from) * Math.min(1, progress),
        );
      }
    }
    return {
      root,
      play,
      details,
      stop() {
        current?.stop();
        anim = "";
      },
      pose,
      shadow,
      ring,
      edge,
      dispose() {
        k.dispose();
        shadow.dispose();
        edge.dispose();
        ring.dispose();
      },
    };
  }
  const pool = Array.from(
    { length: 4 },
    () => [] as ReturnType<typeof actor>[],
  );
  function retire(n: number, b: ReturnType<typeof actor>) {
    b.root.setEnabled(false);
    b.shadow.setEnabled(false);
    b.stop();
    if (pool[n].length < 5) pool[n].push(b);
    else b.dispose();
  }
  const hero = actor(4),
    actors = new Map<Enemy, ReturnType<typeof actor>>();
  const timers = new Set<(dt: number) => void>();
  function life(len: number, fn: (t: number) => void, end: () => void) {
    let time = 0;
    const update = (dt: number) => {
      time += dt;
      fn(Math.min(1, time / len));
      if (time >= len) {
        end();
        timers.delete(update);
      }
    };
    timers.add(update);
    update(0);
  }
  const ice = mat("frost", "#64daff", 2),
    blade = mat("blade", "#ffe7a4", 2);
  const atlas = new B.Texture("./pyre.webp", scene, true, false);
  atlas.wrapU = atlas.wrapV = B.Texture.CLAMP_ADDRESSMODE;
  const flames = new B.SpriteManager("fire", "./pyre.webp", 32, 256, scene);
  fires.map((p) => {
    const f = new B.Sprite("torch", flames);
    f.position = pos(p, 1.87);
    f.size = 0.81;
    f.playAnimation(1, 9, true, 78);
    return f;
  });
  flames.blendMode = B.Constants.ALPHA_ADD;
  const shards = new Map<P, B.Mesh>();
  const drops = new Map<P, B.Mesh>();
  const flash = new B.PointLight("impact", V.Zero(), scene);
  flash.intensity = 0;
  flash.range = 6;
  const volt = mat("arc", "#9482ff", 3),
    jade = mat("veil", "#44ffda", 1.45);
  const spark = new B.DynamicTexture("flare", 64, scene, false);
  const ctx = spark.getContext();
  const halo = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  halo.addColorStop(0, "white");
  halo.addColorStop(0.3, "#ffffff80");
  halo.addColorStop(1, "#ffffff00");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 64, 64);
  spark.update();
  const emitters = B.GPUParticleSystem.IsSupported
    ? Array.from({ length: 4 }, (_, i) => {
        const ps = new B.GPUParticleSystem("ash" + i, { capacity: 128 }, scene);
        ps.particleTexture = spark;
        ps.minLifeTime = 0.12;
        ps.maxLifeTime = 0.46;
        ps.minSize = 0.05;
        ps.maxSize = 0.19;
        ps.direction1 = new V(-4, 1, -4);
        ps.direction2 = new V(4, 7, 4);
        ps.gravity = new V(0, -11, 0);
        ps.updateSpeed = 0.014;
        ps.emitRate = 440;
        ps.targetStopDuration = 0.09;
        return ps;
      })
    : [];
  let slot = 0;
  function effect({ id, p, a, to }: FX) {
    if (id >= 8) return;
    if (emitters.length) {
      const ps = emitters[slot++ % emitters.length];
      ps.reset();
      ps.emitter = pos(id === 3 || id === 5 ? to : p, 0.65);
      ps.color1 = B.Color4.FromColor3(
        [blade, glow, ice, volt, blade, jade, glow, gold][id].diffuseColor,
      );
      ps.color2 = new B.Color4(1, 1, 1, 0.8);
      ps.start();
    }
    if (id === 3) {
      for (let j = 0; j < 2; j++) {
        const b = tube(
          Array.from({ length: 16 }, (_, i) =>
            V.Lerp(pos(p, 1.15), pos(to, 1.1), i / 15).add(
              new V(
                Math.sin(i * 23 + j) * 0.18,
                Math.cos(i * 61 + j) * 0.27,
                0,
              ),
            ),
          ),
          j ? 0.019 : 0.065,
          j ? ice : volt,
        );
        life(
          0.27,
          (t) => b.setEnabled(t < 0.43 || t > 0.55),
          () => b.dispose(),
        );
      }
    }
    if (id === 4) {
      for (let j = 0; j < 3; j++) {
        const lines = [0.76, 1].map((r) =>
          Array.from(
            { length: 33 },
            (_, i) =>
              new V(
                Math.sin(i * 0.09) * r * 3.5,
                i * 0.022,
                Math.cos(i * 0.09) * r * 3.5,
              ),
          ),
        );
        const b = B.MeshBuilder.CreateRibbon(
          "whorl",
          { pathArray: lines, sideOrientation: 2 },
          scene,
        );
        b.position = pos(p, 0.22 + j * 0.28);
        b.material = j === 1 ? glow : blade;
        life(
          0.42,
          (t) => {
            b.rotation.y = t * 7 + j * 2.1;
            b.scaling.setAll(1 - t * t);
          },
          () => b.dispose(),
        );
      }
    }
    if (id === 5) {
      for (let j = 0; j < 7; j++) {
        const b = tube(
          Array.from({ length: 16 }, (_, i) =>
            V.Lerp(pos(p, 0.45), pos(to, 1), i / 15).add(
              new V(
                Math.sin(i * 0.3 + j) * 0.56,
                Math.cos(i * 0.3 + j) * 0.52,
                0,
              ),
            ),
          ),
          0.034,
          j % 2 ? jade : ice,
        );
        life(
          0.28,
          (t) => (b.position.y = 0.4 * t),
          () => b.dispose(),
        );
      }
    }

    if (id === 0) {
      const lines = [0.79, 1, 1.03].map((r, j) =>
        Array.from({ length: 34 }, (_, i) =>
          pos(
            step(
              p,
              a - 1.44 + i * 0.087,
              (1 - (1 - r) * Math.sin((i * Math.PI) / 33)) * 2.9,
            ),
            0.55 + i * 0.021 + j * 0.04,
          ),
        ),
      );
      const b = B.MeshBuilder.CreateRibbon(
        "cut",
        { pathArray: lines, sideOrientation: 2 },
        scene,
      );
      const m = blade.clone("trail");
      b.material = m;
      life(
        0.32,
        (t) => {
          m.alpha = 0.81 * (1 - t);
          b.position.y = t * 0.4;
        },
        () => {
          b.dispose();
          m.dispose();
        },
      );
    }
    if (id === 1 || id === 6 || id === 7) {
      const m = new B.ShaderMaterial(
        "combust",
        scene,
        {
          vertexSource:
            "precision highp float; attribute vec3 position; attribute vec2 uv; uniform mat4 worldViewProjection; varying vec2 v; void main(){v=uv; gl_Position=worldViewProjection*vec4(position,1.);}",
          fragmentSource:
            "precision highp float; varying vec2 v; uniform sampler2D sheet; uniform vec2 offset; uniform float fade; void main(){vec3 c=texture2D(sheet,offset+vec2(v.x,1.-v.y)*.25).rgb; gl_FragColor=vec4(c*1.7,fade);}",
        },
        {
          attributes: ["position", "uv"],
          uniforms: ["worldViewProjection", "offset", "fade"],
          samplers: ["sheet"],
          needAlphaBlending: true,
        },
      );
      m.setTexture("sheet", atlas);
      m.backFaceCulling = false;
      m.alphaMode = B.Constants.ALPHA_ADD;
      const size = id === 1 ? 7 : id === 6 ? a * 2.3 : 3;
      const b = B.MeshBuilder.CreatePlane("pyre", { size }, scene);
      b.billboardMode = 7;
      b.position = pos(p, 0.95);
      b.material = m;
      const scorch = disc(size * 0.38, shade);
      scorch.position = pos(p, 0.045);
      life(
        0.64,
        (t) => {
          const i = Math.min(15, Math.floor(t * 16));
          m.setVector2(
            "offset",
            new B.Vector2((i % 4) / 4, Math.floor(i / 4) / 4),
          );
          m.setFloat("fade", 1 - t * t);
        },
        () => {
          b.dispose();
          m.dispose();
        },
      );
      life(
        1.1,
        () => {},
        () => scorch.dispose(),
      );
    }
    if (id === 2) {
      for (let i = 0; i < 10; i++) {
        const b = B.MeshBuilder.CreateCylinder(
          "crystal",
          {
            diameterTop: 0,
            diameterBottom: 0.24,
            height: 1.5,
            tessellation: 5,
          },
          scene,
        );
        b.material = ice;
        b.position = pos(step(p, i * 2.4, 0.6), 0.44);
        b.rotation.set(Math.sin(i) * 0.7, 0, Math.cos(i) * 0.7);
        life(
          0.5,
          (t) => b.scaling.setAll(1.28 * (1 - t * t)),
          () => b.dispose(),
        );
      }
    }
    if (id < 8) {
      flash.position = pos(p, 1.8);
      flash.diffuse = id === 2 ? hex("#44caff") : hex("#ff7021");
      life(
        0.36,
        (t) => (flash.intensity = 30 * (1 - t)),
        () => {},
      );
    }
  }
  let focus = point(0, -3),
    time = 0;
  function draw(g: Game, dt: number, move: number) {
    time += dt;
    for (const f of timers) f(dt);
    const p = g.p;
    for (const arch of arches) {
      const dz = arch.getBoundingInfo().boundingBox.center.z - p.z;
      arch.setEnabled(dz > 2.5 || dz < -10);
    }
    focus.x += (p.x - focus.x) * (1 - Math.exp(-dt * 9));
    focus.z += (p.z - focus.z) * (1 - Math.exp(-dt * 9));
    const center = pos(focus, 0);
    const zoom = Math.max(1, 1.35 / engine.getAspectRatio(camera));
    camera.position = center.add(new V(0, 11.6, -8.8).scale(zoom));
    camera.setTarget(center);
    sun.position = center.subtract(sun.direction.scale(17));
    heroLight.position = pos(p, 3);
    const close = fires.slice().sort((a, b) => dist(p, a) - dist(p, b));
    lights.forEach((l, i) => {
      l.position = pos(close[i], 2.1);
      l.intensity = 48 + 6 * Math.sin(time * 9 + i);
    });
    hero.root.position = pos(p);
    hero.root.rotationQuaternion = B.Quaternion.RotationYawPitchRoll(
      g.a + Math.PI,
      0,
      0,
    );
    hero.shadow.position = pos(p, 0.04);
    hero.ring.setEnabled(false);
    hero.edge.setEnabled(false);
    hero.play(
      !g.hp
        ? "Death_A"
        : g.action >= 0
          ? skills[g.action][1]
          : g.hit > 0
            ? "Hit_A"
            : move > 0.62
              ? "Running_A"
              : move
                ? "Walking_A"
                : "Idle",
      g.action >= 0 ? 1.55 : 1,
    );
    if (g.action >= 0 && g.hp) {
      const wind = skills[g.action][4],
        peak = [0.49, 0.6, 0.48, 0.71, 0.48, 0.21][g.action];
      hero.pose(
        g.elapsed < wind
          ? (peak * g.elapsed) / wind
          : peak + ((1 - peak) * (g.elapsed - wind)) / (g.duration - wind),
      );
    }
    const alive = new Set(g.mobs);
    for (const [m, b] of actors)
      if (!alive.has(m)) {
        actors.delete(m);
        b.play("Death_A");
        b.ring.setEnabled(false);
        b.edge.setEnabled(false);
        life(
          1.25,
          () => {},
          () => retire(m.kind, b),
        );
      }
    for (const m of g.mobs) {
      if (!actors.has(m)) {
        if (dist(m, p) >= 14 && m.wind <= 0) continue;
        actors.set(m, pool[m.kind].pop() ?? actor(m.kind));
      }
      const b = actors.get(m)!;
      const distance = dist(m, p),
        visible = distance < 14;
      if (visible) for (const part of b.details) part.setEnabled(distance < 9);
      b.root.setEnabled(visible);
      b.shadow.setEnabled(visible);
      b.ring.setEnabled(m.wind > 0);
      b.edge.setEnabled(m.wind > 0);
      if (!visible) {
        b.stop();
        continue;
      }
      b.root.position = pos(m);
      b.shadow.position = pos(m, 0.035);
      b.root.rotationQuaternion = B.Quaternion.RotationYawPitchRoll(
        m.a + Math.PI,
        0,
        0,
      );
      b.play(
        m.wind > 0
          ? m.kind === 2
            ? "Spellcast_Raise"
            : "1H_Melee_Attack_Chop"
          : m.hit > 0
            ? "Hit_A"
            : dist(m, p) < 8 && dist(m, p) > types[m.kind][3] * 0.77
              ? "Running_A"
              : "Idle",
      );
      if (m.wind > 0)
        for (const o of [b.ring, b.edge]) {
          o.position = pos(m.target, 0.105);
          o.rotation.x =
            (o === b.ring ? Math.PI / 2 : 0) -
            (m.target.z > 12 && m.target.z < 16 ? Math.atan(0.3) : 0);
          o.scaling.setAll(m.radius);
        }
    }
    for (const [s, b] of shards)
      if (!g.shots.includes(s as Game["shots"][number])) {
        b.dispose();
        shards.delete(s);
      }
    for (const s of g.shots) {
      if (!shards.has(s)) {
        const b = B.MeshBuilder.CreateCylinder(
          "lance",
          { height: 2, diameterTop: 0, diameterBottom: 0.45, tessellation: 5 },
          scene,
        );
        b.material = ice;
        b.rotation.set(Math.PI / 2, s.a, 0);
        shards.set(s, b);
        const tail = new B.TrailMesh("frost wake", b, scene, 0.18, 5, true);
        tail.material = ice;
        b.onDisposeObservable.addOnce(() => tail.dispose());
      }
      shards.get(s)!.position = pos(s, 1);
    }
    for (const [s, b] of drops)
      if (!g.loot.includes(s as Game["loot"][number])) {
        const m = b.material;
        b.dispose();
        m?.dispose();
        drops.delete(s);
      }
    for (const s of g.loot) {
      if (!drops.has(s)) {
        const b = B.MeshBuilder.CreatePolyhedron(
          "relic",
          { type: 1, size: 0.24 },
          scene,
        );
        b.material = mat("rarity", colors[s.item.tier], 1.3);
        drops.set(s, b);
      }
      const b = drops.get(s)!;
      b.position = pos(s, 0.48 + Math.sin(time * 3) * 0.09);
      b.rotation.y = time * 2;
    }
    scene.render();
  }
  const project = (p: P, h: number) =>
    V.Project(
      pos(p, h),
      B.Matrix.Identity(),
      scene.getTransformMatrix(),
      camera.viewport.toGlobal(canvas.clientWidth, canvas.clientHeight),
    );
  function budget(reduced: boolean) {
    if (pipe) pipe.bloomEnabled = !reduced;
    if (shadows) shadows.getShadowMap()!.refreshRate = reduced ? 2 : 1;
    for (const ps of emitters) ps.emitRate = reduced ? 270 : 440;
  }
  return {
    engine,
    draw,
    effect,
    project,
    scene,
    instrumentation,
    shadows,
    budget,
  };
}
