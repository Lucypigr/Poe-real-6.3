import {courts} from "./courts"
import { gripRig } from "./grip";
import { visible, two } from "./arsenal";
import { initialScale } from "./perf";
import { lightingBudget } from "./budget";
import { engraver, imprint } from "./engraving";
import { hues } from "./runes";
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
  population = 0,
) {
  const lighting = lightingBudget(q, population);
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
  engine.setHardwareScalingLevel(
    initialScale(q, canvas.clientWidth, canvas.clientHeight, devicePixelRatio),
  );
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
  if (
    lighting.ssao &&
    engine.getCaps().drawBuffersExtension &&
    B.SSAO2RenderingPipeline.IsSupported
  ) {
    const occlusion = new B.SSAO2RenderingPipeline(
      "cloister",
      scene,
      { ssaoRatio: q === 3 ? 0.65 : 0.45, blurRatio: 0.5 },
      [camera],
      true,
    );
    occlusion.radius = 0.66;
    occlusion.totalStrength = 0.78;
    occlusion.samples = q === 3 ? 12 : 8;
    occlusion.maxZ = 32;
    occlusion.expensiveBlur = q === 3;
  }
  let pipe: B.DefaultRenderingPipeline | undefined;
  if (q >= 2) {
    pipe = new B.DefaultRenderingPipeline("light", true, scene, [camera]);
    pipe.bloomEnabled = true;
    pipe.bloomThreshold = 0.73;
    pipe.bloomWeight = 0.18;
    pipe.fxaaEnabled = q === 2;
    if (q === 3) pipe.samples = Math.min(engine.getCaps().maxMSAASamples, 4);
    pipe.bloomKernel = 36;
  }
  scene.imageProcessingConfiguration.toneMappingEnabled = true;
  const grade = scene.imageProcessingConfiguration;
  grade.toneMappingType = B.ImageProcessingConfiguration.TONEMAPPING_ACES;
  grade.exposure = 1.24;
  const curves = new B.ColorCurves();
  curves.shadowsHue = 219;
  curves.shadowsDensity = 11;
  curves.highlightsHue = 37;
  curves.highlightsDensity = 9;
  grade.colorCurves = curves;
  grade.colorCurvesEnabled = true;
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
  const gold = mat("brass", "#987042", 0.046),
    dark = mat("basalt", "#34405a"),
    red = mat("silk", "#6f1823"),
    glow = mat("ember", "#ff802d", 3);
  // Keep matte silk and stone under sky and moon. Torch intensities target PBR falloff.
  gold.maxSimultaneousLights =
    dark.maxSimultaneousLights =
    red.maxSimultaneousLights =
      2;
  const floor = new B.PBRMaterial("schist", scene);
  scene.environmentTexture = B.CubeTexture.CreateFromPrefilteredData(
    "./chapel.env",
    scene,
  );
  scene.environmentIntensity = 0.71;
  floor.useMetallnessFromMetallicTextureBlue = true;
  floor.useRoughnessFromMetallicTextureAlpha = false;
  floor.useRoughnessFromMetallicTextureGreen = true;
  floor.useAmbientOcclusionFromMetallicTextureRed = true;
  floor.metallic = floor.roughness = 1;
  const masonry = floor.clone("Carved limestone");
  masonry.albedoTexture = new B.Texture("./wall-diff.webp", scene);
  masonry.bumpTexture = new B.Texture("./wall-nor_gl.webp", scene);
  masonry.metallicTexture = new B.Texture("./wall-arm.webp", scene);
  masonry.albedoColor = hex("#ced7ee");
  floor.albedoColor = hex("#c0ceed");
  floor.albedoTexture = new B.Texture("./nave.webp", scene);
  floor.bumpTexture = new B.Texture("./nave-normal.webp", scene);
  floor.metallicTexture = new B.Texture("./nave-arm.webp", scene);
  floor.lightmapTexture = new B.Texture("./bounce.webp", scene);
  floor.lightmapTexture.coordinatesIndex = 1;
  floor.lightmapTexture.gammaSpace = false;
  floor.useLightmapAsShadowmap = true;
  for (const t of [
    floor.albedoTexture,
    floor.bumpTexture,
    floor.metallicTexture,
    floor.lightmapTexture,
  ]) {
    t.anisotropicFilteringLevel = [2, 4, 8, 8][q];
    t.wrapU = t.wrapV = B.Texture.CLAMP_ADDRESSMODE;
  }
  const offerings = masonry.clone("Hammered iron");
  offerings.albedoTexture = null;
  offerings.metallicTexture = null;
  offerings.metallic = 0.54;
  offerings.roughness = 0.39;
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
  const assets = new Map<string, B.AssetContainer>();
  const suits = [
    "Ash",
    "Knife",
    "Choir",
    "Vesper",
    "Bastion",
    "Fang",
    "Rot",
    "Aegis",
    "Wraith",
    "Rift",
    "Votary",
  ];
  const names = [
    ...suits,
    "Cluster",
    "Lancet",
    "Scree",
    "torch_lit",
    "banner_patternA_red",
    "candle_triple",
    "Reliquary",
    "Vigil",
    "Tomb",
    "Coffer",
  ];
  const finish = new B.Texture("./patina.webp", scene);
  for (let i = 0; i < names.length; i += 5)
    await Promise.all(
      names.slice(i, i + 5).map(async (n) => {
        const c = await B.LoadAssetContainerAsync(
          "./" +
            n +
            (q < 2 && ["Cluster", "Lancet", "Reliquary"].includes(n)
              ? "Lite"
              : "") +
            ".glb",
          scene,
        );
        if (["Cluster", "Lancet", "Scree", "Reliquary"].includes(n))
          for (const mesh of c.meshes)
            if (mesh.getTotalVertices()) mesh.material = masonry;
        if (["Vigil", "Coffer", "Tomb"].includes(n))
          for (const mesh of c.meshes)
            if (mesh.getTotalVertices())
              mesh.material = n === "Tomb" ? masonry : offerings;
        if (suits.includes(n))
          for (const m of c.materials)
            if (m instanceof B.PBRMaterial) {
              m.albedoTexture = finish;
              m.albedoColor = new C(1.45, 1.52, 1.64);
              m.environmentIntensity = 1.45;
              m.emissiveColor = new C(0.024, 0.024, 0.035);
              m.maxSimultaneousLights = 6;
            }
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
      if (q > 1 && n === "Cluster") shadows?.addShadowCaster(m);
    });
    return root;
  }
  const fires: P[] = [],
    arches: B.Mesh[] = [];
  for (const sign of [-1, 1]) {
    for (const z of [-6, -1, 5, 10, 16, 20, 26, 30, 34]) {
      const x = sign * (map.width(z) - 0.42);
      prop("Vigil", x, map.height(z), z, 0.85);
      prop("candle_triple", x - sign * 0.55, map.height(z), z - 0.43, 0.84);
      if (z === -6 || z === 5)
        prop("Coffer", x, map.height(z), z + 1.3, 1.1, sign * 0.32);
      if (z >= 20) prop("Tomb", x, map.height(z), z - 1.8, 1.2, sign * 0.18);
    }
    for (let i = -2; i < 10; i++) {
      const z = i * 4,
        w = map.width(z) + 1;
      prop("Lancet", sign * w, map.height(z), z, 1.01, (-sign * Math.PI) / 2);
      prop("Scree", sign * (w - 0.74), map.height(z), z + 1, 1, i);
    }
    // Cloister returns seal the exposed edges where the nave narrows.
    for (const z of [8.92, 17.3])
      prop("Lancet", sign * 6.54, map.height(z), z, 1.01, z < 10 ? 0 : Math.PI);
    for (const z of [-5, 3, 9, 17, 24, 32]) {
      const x = sign * (map.width(z) + 0.49),
        y = map.height(z);
      prop("Cluster", x, y, z, 1.0);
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
  for (let i = -2; i <= 2; i++) prop("Lancet", i * 4, 1.2, 36, 1);
  prop("Reliquary", 0, 1.2, 33, 1.32);
  for (const x of [-2, 2]) prop("candle_triple", x, 1.2, 32, 1);
  // Unarmed effigies with chipped plinths
  for (const x of [-5, 5]) {
    const k = assets.get("Votary")!.instantiateModelsToScene(undefined, true, {
      doNotInstantiate: true,
      predicate: (node) => !/^(Vestige|Heir|Twin)\d+$/.test(node.name),
    });
    const root = k.rootNodes[0] as B.TransformNode;
    root.position.set(x, 0.7, 7);
    root.scaling.scaleInPlace(1.59);
    root.rotate(B.Axis.Y, x < 0 ? -0.56 : 0.56);
    const idle = k.animationGroups.find((g) => g.name.endsWith("Idle"))!;
    idle.start(true);
    idle.pause();
    idle.goToFrame(idle.from);
    root.getChildMeshes().forEach((m) => {
      if (/Oath|Gavel|Reaper|Vestige|Left[0-9]/.test(m.name))
        m.setEnabled(false);
      else {
        m.useVertexColors = false;
        m.material = dark;
      }
    });
    for (const side of [-1, 1]) {
      prop("candle_triple", x + 0.73 * side, 0.61, 6.31, 0.56);
      prop("Scree", x + 0.54 * side, 0, 5.92, 0.84, side * 0.74);
    }
    prop("Scree", x, 0, 7, 0.39);
    box(x, 0.28, 7, 2, 0.6, 2, floor);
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
    if (m.material === floor) {
      const xyz = m.getVerticesData(B.VertexBuffer.PositionKind)!;
      const uv = [];
      for (let j = 0; j < xyz.length; j += 3) {
        const v = V.TransformCoordinates(
          V.FromArray(xyz, j),
          m.getWorldMatrix(),
        );
        uv.push((v.x + 10) / 20, (v.z + 12) / 52);
      }
      m.setVerticesData(B.VertexBuffer.UVKind, uv);
      m.setVerticesData(B.VertexBuffer.UV2Kind, uv.slice());
    }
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
  const halls=courts(scene,q,assets,prop,floor,masonry,sky)
  scene.skipPointerMovePicking = true;
  const lights = [0, 1].map(() => {
    const l = new B.PointLight("fire", V.Zero(), scene);
    l.diffuse = hex("#ff7329");
    l.range = 7;
    return l;
  });
  const heroLight = new B.PointLight("vow", V.Zero(), scene);
  heroLight.diffuse = hex("#ffe7b5");
  heroLight.intensity = 10;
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
  // Contact shadows share one changing matrix stream. Combat warnings stay individual.
  const contacts = disc(1, shade);
  contacts.rotation.x = 0;
  contacts.alwaysSelectAsActiveMesh = true;
  contacts.isPickable = false;
  let matrices = new Float32Array(16 * 128);
  contacts.thinInstanceSetBuffer("matrix", matrices, 16, false);
  const warning = mat("danger", "#ff2712", 1.5);
  warning.alpha = 0.48;
  const warnEdge = mat("edge", "#ff521c", 3);
  function actor(n: number) {
    const k = assets.get(suits[n])!.instantiateModelsToScene((x) => x);
    const root = k.rootNodes[0] as B.TransformNode,
      scale = [0.99, 0.92, 1.07, 1.81, 1.21, 1, 1.05, 1.09, 1, 1.16, 1.21][n];
    root.scaling.scaleInPlace(scale);
    if (n === 5) root.scaling.multiplyInPlace(new V(1.28, 0.83, 1.3));
    for (const m of root.getChildMeshes()) {
      if (/Shield|Sword/.test(m.name)) {
        m.setEnabled(false);
        continue;
      }
      if (!m.name.startsWith("Rank") && n !== 10) shadows?.addShadowCaster(m);
      m.receiveShadows = true;
    }
    const parts = root.getChildMeshes();
    const ranks = parts
      .filter((m) => m.name.startsWith("Rank"))
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const part of ranks) part.setEnabled(part.name === "Rank0");
    let caster: B.AbstractMesh | undefined;
    function tier(distance: number, cast = true) {
      if (!ranks.length) return;
      const lod = distance < lighting.near ? 0 : distance < 8 ? 1 : 2;
      const chosen = ranks[lod];
      for (const m of ranks)
        if (m.isEnabled(false) !== (m === chosen)) m.setEnabled(m === chosen);
      const next = cast && distance < [0, 4, 7, 10][q] ? chosen : undefined;
      if (caster !== next) {
        if (caster) shadows?.removeShadowCaster(caster);
        if (next) shadows?.addShadowCaster(next);
        caster = next;
      }
    }
    const weapons = parts.filter((m) => /^(Oath|Gavel|Reaper)$/.test(m.name));
    const flare = parts.find((m) => m.name === "Inferno");
    if (flare) {
      flare.material = glow;
      flare.setEnabled(false);
    }
    const relicParts = parts.filter((m) => /^(Heir|Twin)\d+$/.test(m.name));
    let worn = -1;
    const adornments = parts.filter((m) => /^(Vestige|Left)\d+$/.test(m.name));
    let outfit = "";
    const equip = (base: number, gear?: Game["data"]["gear"]) => {
      const look =
        gear
          ?.map((i) => (i ? i.base + "-" + (i.unique ?? "") : ""))
          .join(",") ?? "-";
      if (look !== outfit) {
        outfit = look;
        for (const m of relicParts) {
          const twin = m.name.startsWith("Twin");
          const id = Number(m.name.slice(4));
          m.setEnabled(
            !!gear?.some(
              (it, j) =>
                it?.unique === id && twin === (j === 6 && it.base < 34),
            ),
          );
        }
        for (const m of adornments)
          m.setEnabled(
            m.name.startsWith("Left")
              ? gear?.[6]?.base === Number(m.name.slice(4))
              : !!gear?.some(
                  (i, j) =>
                    (j !== 6 || (i && i.base >= 45)) &&
                    i?.base === Number(m.name.slice(7)),
                ),
          );
      }
      if (worn === base) return;
      worn = base;
      weapons.forEach((m) =>
        m.setEnabled(m.name === ["Oath", "Gavel", "Reaper"][base]),
      );
    };
    const activeShadows = new Set<B.AbstractMesh>();
    function dress(base: number, gear?: Game["data"]["gear"]) {
      const was = outfit;
      equip(base, gear);
      if (n !== 10 || !shadows || was === outfit) return;
      for (const m of parts) {
        if (m.isEnabled(false) && !activeShadows.has(m)) {
          shadows.addShadowCaster(m, false);
          activeShadows.add(m);
        }
        if (!m.isEnabled(false) && activeShadows.delete(m))
          shadows.removeShadowCaster(m, false);
      }
    }
    dress(0);
    const shadow = disc(scale * 0.83, shade),
      ring = disc(1, warning),
      edge = tube(circle(1, 0), 0.024, warnEdge);
    const details = root
      .getChildMeshes()
      .filter((m) => /Reliquary/.test(m.name));
    let anim = "",
      current: B.AnimationGroup | undefined;
    function play(name: string, speed = 1) {
      if (name === anim) {
        if (current && /Walking|Running/.test(name)) current.speedRatio = speed;
        return;
      }
      anim = name;
      current?.stop();
      current = k.animationGroups.find((g) => g.name.endsWith(name));
      if (current) {
        current.enableBlending = /Idle|Running|Walking/.test(name);
        current.blendingSpeed = 0.29;
      }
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
      ranks,
      scale,
      tier,
      play,
      details,
      equip: dress,
      flare,
      stop() {
        current?.stop();
        anim = "";
      },
      pose,
      shadow,
      ring,
      edge,
      dispose() {
        for (const m of parts) shadows?.removeShadowCaster(m);
        k.dispose();
        shadow.dispose();
        edge.dispose();
        ring.dispose();
      },
    };
  }
  const pool = Array.from(
    { length: 10 },
    () => [] as ReturnType<typeof actor>[],
  );
  function retire(n: number, b: ReturnType<typeof actor>) {
    b.root.setEnabled(false);
    b.shadow.setEnabled(false);
    b.tier(99);
    b.stop();
    if (pool[n].length < 5) pool[n].push(b);
    else b.dispose();
  }
  const hero = actor(10),
    actors = new Map<Enemy, ReturnType<typeof actor>>();
  // Project the actual weighted sole vertices, including during clip blending.
  // Only the rendered root moves. The physics position and dash arc stay intact.
  const body = hero.root.getChildMeshes().find((m) => m.name === "Harness")!;
  const hands = gripRig(hero.root);
  let held = -1,
    phase = 2,
    casting = false;
  scene.onBeforeAnimationsObservable.add(hands.clear);
  scene.onAfterAnimationsObservable.add(() => {
    if (two(held)) hands.pose(held, yaw, phase, casting);
  });
  const vertices = body.getVerticesData(B.VertexBuffer.PositionKind)!;
  const links = body.getVerticesData(B.VertexBuffer.MatricesIndicesKind)!;
  const soles = body
    .skeleton!.bones.filter((b) => /^foot\./.test(b.name))
    .map((b) => {
      const offsets: B.Vector3[] = [];
      for (let i = 0; i < vertices.length / 3; i++)
        if (links[4 * i] === b.getIndex())
          offsets.push(
            V.TransformCoordinates(
              V.FromArray(vertices, i * 3),
              b.getAbsoluteInverseBindMatrix(),
            ),
          );
      return { joint: b.getTransformNode()!, offsets };
    });
  const solePoint = V.Zero();
  let planted = false;
  scene.onAfterAnimationsObservable.add(() => {
    if (!planted) return;
    let floor = Infinity;
    for (const { joint, offsets } of soles) {
      const pose = joint.computeWorldMatrix(true);
      for (const off of offsets) {
        V.TransformCoordinatesToRef(off, pose, solePoint);
        floor = Math.min(floor, solePoint.y - map.height(solePoint.z));
      }
    }
    if (Math.abs(floor) < 0.24) hero.root.position.y -= floor;
  });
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
  const ice = mat("frost", "#238fea", 1.37),
    blade = mat("blade", "#ffe7a4", 2);
  ice.disableLighting = true;
  const atlas = new B.Texture("./inferno.webp", scene, true, false);
  atlas.wrapU = atlas.wrapV = B.Texture.CLAMP_ADDRESSMODE;
  const flames = new B.SpriteManager("fire", "./inferno.webp", 96, 256, scene);
  fires.map((p) => {
    const f = new B.Sprite("torch", flames);
    f.position = pos(p, 1.87);
    f.size = 0.81;
    f.playAnimation(1, 9, true, 78);
    return f;
  });
  for (const sign of [-1, 1])
    for (const z of [-6, -1, 5, 10, 16, 20, 26, 30, 34]) {
      const f = new B.Sprite("vigil fire", flames);
      f.position = pos(point(sign * (map.width(z) - 0.42), z), 1.13);
      f.size = 0.73;
      f.playAnimation(1, 10, true, 68 + z);
    }
  flames.blendMode = B.Constants.ALPHA_ADD;
  const shards = new Map<P, B.Mesh>();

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
  // Wind-sheared smoke and cold vapor share the same soft alpha mask.
  const cloud = mat("smoke", "#ffffff");
  cloud.opacityTexture = new B.Texture("./mist.webp", scene);
  cloud.disableLighting = true;
  function vapor(p: P, c: string, r: number, h: number, span: number) {
    const m = mat("veil", "#fffefe");
    m.opacityTexture = cloud.opacityTexture;
    m.disableLighting = true;
    m.emissiveColor = hex(c);
    const b = B.MeshBuilder.CreatePlane("vapor", { size: r }, scene);
    b.material = m;
    b.position = pos(p, h);
    b.billboardMode = 7;
    life(
      span,
      (t) => {
        b.scaling.setAll(0.56 + 0.73 * t);
        m.alpha = 0.56 * Math.sin(Math.PI * t);
        b.position.y = map.height(p.z) + h + t * 0.86;
        b.position.x = p.x + t * 0.39;
      },
      () => {
        b.dispose();
        m.dispose();
      },
    );
  }
  const sparks: B.Mesh[] = [];
  function needles(p: P, c: B.Material, n: number, h: number, span: number) {
    for (let i = 0; i < n; i++) {
      const b =
        sparks.pop() ??
        B.MeshBuilder.CreateCylinder(
          "splinter",
          {
            diameterTop: 0,
            diameterBottom: 0.042,
            height: 0.52,
            tessellation: 4,
          },
          scene,
        );
      b.setEnabled(true);
      b.material = c;
      const speed = 1 + 0.62 * Math.cos(i * 32);
      const dir = new V(
        Math.cos(i * 2.4),
        0.54 + 0.48 * Math.sin(i * 7),
        Math.sin(i * 2.4),
      ).normalize();
      b.rotationQuaternion = B.Quaternion.FromUnitVectorsToRef(
        V.Up(),
        dir,
        new B.Quaternion(),
      );
      life(
        span,
        (t) => {
          b.position = pos(p, h - 0.68 * t * t).add(dir.scale(speed * t * 1.9));
          b.scaling.setAll(1 - t * t);
        },
        () => {
          if (sparks.length < 100) {
            b.setEnabled(false);
            sparks.push(b);
          } else b.dispose();
        },
      );
    }
  }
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
  const hazardMat = mat("腐土", "#fd4e33", 0.8);
  hazardMat.alpha = 0.34;
  const spiritMat = mat("亡誓", "#56cfc5", 0.68);
  spiritMat.alpha = 0.74;
  const friends = new Map<Game["spirits"][number], ReturnType<typeof actor>>();
  const seals = new Map<P, B.TransformNode>();
  const edgeMats = hues.map((c) => mat("菁英", c, 2));
  const relics = colors.map((c) => mat("rarity", c, 1.3));
  // One dynamic matrix buffer per rarity plus two for the legendary beacon.
  const beamGold = mat("金焰", "#ff9638", 1.9);
  beamGold.alpha = 0.48;
  const jewels = [...relics, beamGold, beamGold].map((material, k) => {
    const mesh =
      k === 4
        ? B.MeshBuilder.CreateCylinder(
            "燼柱",
            {
              diameterTop: 0.027,
              diameterBottom: 0.21,
              height: 2.2,
              tessellation: 10,
            },
            scene,
          )
        : k === 5
          ? B.MeshBuilder.CreateTorus(
              "燼環",
              { diameter: 1.1, thickness: 0.04, tessellation: 24 },
              scene,
            )
          : B.MeshBuilder.CreatePolyhedron(
              "relic",
              { type: 1, size: 0.24 },
              scene,
            );
    mesh.material = material;
    mesh.alwaysSelectAsActiveMesh = true;
    mesh.setEnabled(false);
    return { mesh, used: 0, buffer: new Float32Array(0) };
  });
  const stamp = B.Matrix.Identity();
  function placeLoot(k: number, l: P, h: number, a: number) {
    const b = jewels[k];
    if (b.used * 16 === b.buffer.length) {
      const next = new Float32Array(Math.max(128, b.buffer.length * 2));
      next.set(b.buffer);
      b.buffer = next;
      b.mesh.thinInstanceSetBuffer("matrix", next, 16, false);
    }
    B.Matrix.RotationYToRef(a, stamp);
    stamp.setTranslationFromFloats(l.x, map.height(l.z) + h, l.z);
    stamp.copyToArray(b.buffer, b.used++ * 16);
  }
  const quiver = new Map<number, B.Mesh[]>();
  function sigils(g: Game) {
    for (const [s, b] of friends)
      if (!g.spirits.includes(s)) {
        b.dispose();
        friends.delete(s);
      }
    for (const s of g.spirits) {
      if (!friends.has(s)) {
        const b = actor(
          ({ 28: 0, 29: 4, 30: 2, 31: 5 } as Record<number, number>)[
            s.cast.id
          ] ?? 8,
        );
        if (s.cast.id === 11 || s.cast.id === 30)
          for (const part of b.ranks) part.material = spiritMat;
        b.ring.setEnabled(false);
        b.edge.material = jade;
        b.edge.setEnabled(s.cast.id >= 28);
        b.root.scaling.scaleInPlace(s.cast.id === 29 ? 1.43 : 0.82);
        friends.set(s, b);
      }
      const b = friends.get(s)!;
      b.root.position = pos(
        s,
        s.cast.id === 11 || s.cast.id === 30
          ? 0.36 + Math.sin(time * 5) * 0.095
          : 0,
      );
      b.shadow.position = pos(s, 0.04);
      b.edge.position = pos(s, 0.105);
      b.edge.scaling.setAll(s.cast.id === 29 ? 1.05 : 0.51);
      b.root.rotationQuaternion = B.Quaternion.RotationYawPitchRoll(
        s.a + Math.PI,
        0,
        0,
      );
      b.tier(dist(s, g.p));
      b.play(
        s.strike > 0
          ? s.cast.id === 29
            ? "1H_Melee_Attack_Chop"
            : [28, 31].includes(s.cast.id)
              ? "1H_Melee_Attack_Slice_Horizontal"
              : "Spellcast_Shoot"
          : s.moving
            ? "Running_A"
            : "Idle",
        2,
      );
    }
    const active = [...g.fields, ...g.hazards];
    for (const [key, b] of seals)
      if (!active.some((o) => o === key)) {
        b.dispose();
        seals.delete(key);
      }
    for (const f of active) {
      const k = "cast" in f ? f.cast.id : -1;
      if (!seals.has(f)) {
        const root = new B.TransformNode("法陣", scene);
        root.position = pos(f, 0.085);
        const ink =
          k === 9 || k === 23
            ? glow
            : k === 10 || k === 22
              ? ice
              : k === 27
                ? jade
                : k < 0
                  ? warnEdge
                  : volt;
        const rim = tube(circle(f.radius, 0), 0.023, ink);
        rim.parent = root;
        if (k < 0) disc(f.radius, hazardMat).parent = root;
        else {
          const points = Array.from(
            { length: 8 },
            (_, i) =>
              new V(
                Math.cos((tau * i * 3) / 7) * f.radius * 0.9,
                0.01,
                Math.sin((tau * i * 3) / 7) * f.radius * 0.9,
              ),
          );
          tube(points, 0.018, ink).parent = root;
        }
        seals.set(f, root);
      }
      const glyph = seals.get(f)!;
      glyph.rotation.y = time * 0.37;
      if (k === 23) {
        glyph.metadata ??= f.radius;
        glyph.scaling.setAll(f.radius / glyph.metadata);
      }
    }
  }
  function resonance(id: number, p: P, to: P, a: number) {
    if (id === 17) {
      vapor(p, "#bd8b57", a * 2, 0.32, 0.62);
      for (let i = 0; i < 7; i++) {
        const path = Array.from({ length: 7 }, (_, j) =>
          pos(
            step(p, i * 0.898 + 0.13 * Math.sin(j * 4 + i), (j * a) / 6),
            0.1,
          ),
        );
        const b = tube(path, 0.034, blade);
        life(
          0.46,
          (t) => (b.position.y = -t * t * 0.28),
          () => b.dispose(),
        );
      }
      needles(p, gold, 13, 0.25, 0.45);
    }
    if (id === 18) needles(p, volt, 4, 0.86, 0.25);
    if (id === 19) {
      const arrow = tube([new V(-0.61, 2.8, 0.4), V.Zero()], 0.039, volt);
      life(
        0.35,
        (t) => {
          arrow.position = pos(p, 0.08);
          arrow.scaling.setAll(1 - t);
        },
        () => arrow.dispose(),
      );
      needles(p, blade, 3, 0.19, 0.24);
    }
    if (id === 20 || id === 24) {
      const n = id === 20 ? 5 : 1;
      for (let i = 0; i < n; i++) {
        const flame = new B.Sprite("燼", flames);
        flame.position = pos(i ? step(p, i * 1.57 + time, a * 0.54) : p, 0.61);
        flame.size = i ? 1.54 : 2;
        flame.playAnimation(0, 15, false, 31, () => flame.dispose());
      }
    }
    if (id === 21 || id === 22) {
      const pieces = id === 22 ? 9 : 4;
      for (let i = 0; i < pieces; i++) {
        const b = B.MeshBuilder.CreateCylinder(
          "石英",
          { height: 1, diameterBottom: 0.24, diameterTop: 0, tessellation: 5 },
          scene,
        );
        b.material = ice;
        b.rotation.set(0.54, (tau * i) / pieces, 0);
        life(
          0.47,
          (t) => {
            b.position = pos(
              step(p, b.rotation.y, a * (id === 22 ? t : 0.92)),
              0.28,
            );
            b.scaling.setAll(Math.sin(Math.PI * t) * (id === 22 ? 1.9 : 0.85));
          },
          () => b.dispose(),
        );
      }
      if (id === 22) vapor(p, "#a2ebff", a * 2, 0.76, 0.53);
    }
    if (id === 16) needles(p, jade, 11, 1, 0.5);
    if (id === 23) {
      const arc = tube(
        Array.from({ length: 9 }, (_, i) =>
          V.Lerp(pos(p, 1.48), pos(to, 0.87), i / 8).add(
            new V(0, 0.49 * Math.sin((Math.PI * i) / 8), 0),
          ),
        ),
        0.044,
        jade,
      );
      life(
        0.21,
        (t) => (arc.position.y = -0.45 * t),
        () => arc.dispose(),
      );
    }
  }
  // World-space geometry for moving and planted seals, shared between both backends.
  function etch(p: P, r: number, ink: B.Material, points: number) {
    const root = new B.TransformNode("covenant", scene);
    root.position = pos(p, 0.11);
    for (let i = 0; i < points; i++) {
      const v = (j: number, d: number) =>
        new V(
          Math.sin(((i + j) * tau) / points) * r * d,
          0.03,
          Math.cos(((i + j) * tau) / points) * r * d,
        );
      tube(
        [v(-0.5, 0.54), v(0, 1), v(0.5, 0.54), v(0, 0.32), v(-0.5, 0.54)],
        0.022,
        ink,
      ).parent = root;
      tube([v(-0.28, 0.87), v(0, 0.69), v(0.28, 0.87)], 0.014, blade).parent =
        root;
    }
    return root;
  }
  let plantedMine: Game["mine"], mineNode: B.TransformNode | undefined;
  const blood = mat("garnet", "#ce254c", 1.7);
  // Two tapered rails form a swept blade, oriented in the attack plane.
  function sweep(
    p: P,
    a: number,
    r: number,
    tilt: number,
    ink: B.Material,
    span: number,
  ) {
    const rails = [0, 1, 2].map((side) =>
      Array.from({ length: 27 }, (_, i) => {
        const t = i / 26,
          theta = 2.9 * t - 1.45,
          d = r * (1 - 0.085 * side * Math.sin(t * Math.PI));
        return new V(
          d * Math.sin(theta),
          Math.sin(theta) * tilt,
          d * Math.cos(theta),
        );
      }),
    );
    const root = new B.TransformNode("sickle", scene);
    root.position = pos(p, 1);
    for (let i = 0; i < 2; i++) {
      const ribbon = B.MeshBuilder.CreateRibbon(
        "edge",
        {
          pathArray: rails.slice(i, i + 2),
          sideOrientation: B.Mesh.DOUBLESIDE,
        },
        scene,
      );
      ribbon.material = i ? ink : blade;
      ribbon.parent = root;
    }
    life(
      span,
      (t) => {
        root.rotation.y = a + (t - 0.5) * (tilt < 0 ? -2 : 2);
        root.scaling.setAll(0.65 + 0.4 * Math.sin(t * Math.PI));
        root.position.y = map.height(p.z) + 1 - 0.87 * t * t;
      },
      () => root.dispose(),
    );
  }
  function flourish(k: number, p: P, to: P, a: number) {
    if (k === 12) {
      sweep(p, a, 2.6, 1.25, gold, 0.31);
      effect({ id: 0, p, to, a });
      needles(p, gold, 11, 0.4, 0.52);
      return;
    }
    if (k === 16) {
      vapor(p, "#7e66ac", 2, 0.95, 0.4);
      return;
    }
    if (k === 20) {
      const seal = etch(to, 2.9, glow, 5);
      const root = new B.TransformNode("meteor", scene);
      for (let i = 0; i < 11; i++) {
        const rock = B.MeshBuilder.CreatePolyhedron(
          "scoria",
          { type: 2, size: i ? 0.27 : 0.69 },
          scene,
        );
        rock.parent = root;
        rock.material = i % 3 === 0 ? glow : gold;
        rock.position.set(
          Math.sin(i * 2.4) * 0.56,
          i * 0.145,
          Math.cos(i * 2.4) * 0.5,
        );
        rock.scaling.y = i ? 2.15 : 1;
      }
      const fire = new B.Sprite("plume", flames);
      fire.size = 3;
      fire.playAnimation(0, 15, true, 39);
      life(
        0.8,
        (t) => {
          const y = 7 * (1 - t * t);
          root.position = pos(to, y + 0.2);
          root.position.x -= y * 0.42;
          root.rotation.set(0, t * 7, 0.4);
          fire.position = root.position.add(new V(0, 0.6, 0));
          seal.rotation.y = t * 2;
        },
        () => {
          root.dispose();
          seal.dispose();
          fire.dispose();
        },
      );
      return;
    }
    if (k === 24 || k === 36) {
      for (let i = 0; i < 3; i++) {
        const b = tube(
          Array.from({ length: 22 }, (_, j) => {
            const t = j / 21,
              u = (i * tau) / 3 + t * 9,
              h = Math.sin(Math.PI * t);
            return V.Lerp(pos(p, 1), pos(to, 0.85), t).add(
              new V(Math.sin(u) * h * 0.48, h * (Math.cos(u) + 1) * 0.55, 0),
            );
          }),
          i ? 0.025 : 0.05,
          i ? jade : gold,
        );
        life(
          0.46,
          (t) => {
            b.position.y = 0.29 * Math.sin(t * 3);
            b.scaling.y = 1 - 0.65 * t * t;
          },
          () => b.dispose(),
        );
      }
      vapor(to, "#428753", 2.8, 0.7, 0.73);
      needles(to, jade, 7, 1, 0.4);
      return;
    }
    if (k === 29 || k === 37) {
      const seal = etch(p, k === 29 ? 2.3 : a, k === 29 ? jade : volt, 6);
      life(
        0.64,
        (t) => {
          seal.rotation.y = t;
          seal.scaling.setAll(0.4 + t);
          seal.position.y += 0.027;
        },
        () => seal.dispose(),
      );
      resonance(17, p, to, k === 29 ? 2.2 : a);
      return;
    }
    if (k === 13 || k === 15) {
      sweep(p, a, 2.9, 0.5, blood, 0.28);
      sweep(p, a + Math.PI, 2.45, -0.52, blood, 0.34);
    }
    if (k === 14 || k === 32) {
      sweep(p, a, 1.5, -0.88, k === 14 ? gold : jade, 0.26);
      needles(p, jade, 9, 0.55, 0.35);
    }
    if (k === 17 || k === 19) {
      const n = k === 17 ? 1 : 5;
      for (let j = 0; j < n; j++)
        resonance(19, step(p, a + (j - 2) * 0.22, 1.1), p, 1);
    }
    if (k === 18 || k === 26) {
      const mark = etch(
        to,
        k === 18 ? 0.72 : 1.15,
        k === 18 ? gold : blood,
        k === 18 ? 4 : 5,
      );
      life(
        k === 18 ? 0.55 : 2,
        (t) => {
          mark.rotation.y = t * 4;
          mark.position.y = map.height(to.z) + 0.12 + t * 0.77;
          mark.scaling.setAll(1 - 0.42 * t);
        },
        () => mark.dispose(),
      );
    }
    if (k === 21) {
      needles(p, volt, 12, 1, 0.27);
      vapor(p, "#8a70db", 1.7, 1.2, 0.25);
    }
    if (k === 22) resonance(22, p, to, 0.7);
    if (k === 23) {
      resonance(17, to, to, 2);
      vapor(to, "#882716", 3, 0.24, 0.91);
    }
    if (k === 25) {
      sweep(p, a, 0.96, 0.18, blood, 0.4);
      vapor(p, "#aa0f46", 1.8, 1, 0.56);
    }
    if (k === 27) {
      vapor(to, "#4a5132", 3.5, 0.43, 0.69);
      needles(to, jade, 5, 0.34, 0.44);
    }
    if (k === 28 || k === 31) {
      for (let i = 0; i < (k === 28 ? 3 : 1); i++) {
        const q = step(p, a + i * 2.4 - 0.45, 0.85);
        resonance(23, p, q, a);
        vapor(q, "#6b8e94", 1.85, 0.7, 0.64);
      }
    }
    if (k === 30) {
      resonance(23, p, to, a);
      resonance(24, to, to, 1);
    }
    if (k === 34 || k === 35) {
      const crown = etch(
        p,
        k === 34 ? 1.45 : 1.05,
        k === 34 ? gold : blood,
        k === 34 ? 4 : 8,
      );
      life(
        0.74,
        (t) => {
          crown.rotation.y = t * 2;
          crown.position.y = map.height(p.z) + t * 1.83;
          crown.scaling.setAll(1 - t * t);
        },
        () => crown.dispose(),
      );
      if (k === 34) sweep(p, a, 1.6, 0.13, gold, 0.48);
      else vapor(p, "#b5232b", 2.7, 1, 0.76);
    }
    if (k === 33) needles(to, volt, 13, 0.1, 0.44);
  }

  const etching = engraver(scene, q, life);
  let charging: Game["current"] | undefined;
  function effect({ id, p, a, to }: FX) {
    if(id>=80&&id<86){
     const k=id-80
     etching([6,12,23,10,24,33][k],p,0,a,.7)
     if(k===4||k===2)vapor(p,k===4?"#90bd34":"#ff641f",a,.35,1.5)
     if(k===1)needles(p,dark,13,2,.5)
     if(k===3)needles(p,volt,14,.4,.7)
     return
    }
    const skill = imprint(id);
    if (skill >= 0) {
      const center = [3, 5, 8, 9, 10, 24, 27, 33].includes(skill) ? to : p;
      const trail = [3, 5, 7, 16, 17, 18, 19, 21, 22, 32].includes(skill);
      etching(
        skill,
        center,
        a,
        trail ? 1.32 : skill === 1 ? 3.16 : 2.26,
        trail ? 0.39 : 0.72,
      );
    } else if (
      id === 17 ||
      id === 55 ||
      id === 22 ||
      id === 19 ||
      id === 18 ||
      id === 54
    ) {
      etching(
        id === 54 ? 21 : id === 55 ? 33 : id === 22 ? 10 : id === 17 ? 6 : 7,
        p,
        0,
        id === 18 || id === 54 ? 1 : Math.min(4, a),
        0.45,
      );
    }
    if (id >= 30) return flourish(id - 18, p, to, a);
    if (id === 8) {
      needles(p, blade, 5, 0.82, 0.203);
      return;
    }
    if (id >= 11) {
      resonance(id, p, to, a);
      return;
    }
    if (id >= 8) return;
    if (id === 1) {
      vapor(p, "#372925", 4.36, 1, 0.92);
      needles(p, glow, 13, 0.6, 0.48);
      const wave = tube(circle(2.89, 0), 0.024, glow);
      wave.position = pos(p, 0.085);
      life(
        0.38,
        (t) => {
          wave.scaling.set(1 - (1 - t) ** 3, 1 - t, 1 - (1 - t) ** 3);
        },
        () => wave.dispose(),
      );
    }
    if (id === 2) {
      vapor(p, "#91dfff", 3.8, 0.51, 0.79);
      needles(p, ice, 9, 0.79, 0.37);
    }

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
      const from = pos(p, 1.22),
        end = pos(to, 1);
      for (let j = 1; j <= 4; j++) {
        const start = V.Lerp(from, end, j * 0.195);
        const tip = V.Lerp(start, end, 0.18).add(
          new V(
            Math.sin(j * 11) * 0.67,
            j % 2 ? 0.69 : -0.74,
            Math.cos(j * 11) * 0.71,
          ),
        );
        const branch = tube(
          [
            start,
            V.Lerp(start, tip, 0.34).add(new V(0.21, 0.08, 0.037)),
            V.Lerp(start, tip, 0.57),
            tip,
          ],
          0.022,
          volt,
        );
        life(
          0.205,
          (t) => branch.setEnabled(t < 0.47 || t > 0.67),
          () => branch.dispose(),
        );
      }
      needles(to, volt, 5, 1, 0.18);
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
          j ? 0.024 : 0.058,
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
        const lines = [0, 1].map((edge) =>
          Array.from(
            { length: 33 },
            (_, i) =>
              new V(
                Math.sin(i * 0.082) *
                  (3.5 - (0.56 * edge + 0.46) * (1 - i / 32)),
                i * 0.022,
                Math.cos(i * 0.082) *
                  (3.5 - (0.56 * edge + 0.46) * (1 - i / 32)),
              ),
          ),
        );
        const b = B.MeshBuilder.CreateRibbon(
          "whorl",
          { pathArray: lines, sideOrientation: 2 },
          scene,
        );
        b.position = pos(p, 0.22 + j * 0.28);
        const hot = (j === 1 ? glow : blade).clone("whorl echo");
        hot.alphaMode = B.Constants.ALPHA_ADD;
        b.material = hot;
        const filament = tube(lines[0], 0.019, glow);
        filament.parent = b;
        life(
          0.42,
          (t) => {
            hot.alpha = 0.79 * (1 - t * t);
            b.rotation.y = (1 - (1 - t) ** 2) * 7 + j * 2.1;
            b.scaling.setAll(1 - 0.44 * t * t);
          },
          () => {
            b.dispose();
            hot.dispose();
          },
        );
      }
    }
    if (id === 5) {
      const silhouette = hero.root
        .getChildMeshes()
        .filter(
          (m): m is B.Mesh =>
            m instanceof B.Mesh && /Harness|Mantle/.test(m.name),
        );
      for (let i = 0; i < 3; i++) {
        const ghost = new B.TransformNode("departed", scene);
        ghost.scaling.copyFrom(hero.root.scaling);
        ghost.rotationQuaternion =
          hero.root.rotationQuaternion?.clone() ?? null;
        ghost.position = V.Lerp(pos(p), pos(to), i * 0.284);
        const echo = jade.clone("echo");
        echo.disableLighting = true;
        echo.alphaMode = B.Constants.ALPHA_ADD;
        for (const source of silhouette) {
          const m = source.clone("afterimage", ghost, true);
          m.skeleton = source.skeleton;
          m.material = echo;
          m.useVertexColors = false;
          m.alwaysSelectAsActiveMesh = true;
        }
        life(
          0.24 + i * 0.063,
          (t) => {
            echo.alpha = 0.325 * (1 - t);
            ghost.position.y += 0.005;
          },
          () => {
            ghost.dispose();
            echo.dispose();
          },
        );
      }
      for (let j = 0; j < 5; j++) {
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
          (t) => (b.position.y += 0.006),
          () => b.dispose(),
        );
      }
    }

    if (id === 0) {
      for (const r of [2.32, 2.57, 2.98]) {
        const stroke = tube(
          Array.from({ length: 26 }, (_, i) =>
            pos(step(p, a - 1.49 + i * 0.109, r + i * 0.004), 0.59 + i * 0.027),
          ),
          r > 2.9 ? 0.017 : 0.009,
          r > 2.9 ? blade : glow,
        );
        life(
          0.23,
          (t) => {
            stroke.position.y = 0.32 * t;
            stroke.setEnabled(t < 0.98);
          },
          () => stroke.dispose(),
        );
      }
      const lines = [0.89, 1, 1.014].map((r, j) =>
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
      m.alphaMode = B.Constants.ALPHA_ADD;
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
            "precision highp float; varying vec2 v; uniform sampler2D sheet; uniform vec2 offset; uniform float fade; void main(){vec3 c=texture2D(sheet,offset+vec2(v.x,1.-v.y)*.25).rgb; gl_FragColor=vec4(c*vec3(1.42,.91,.66),fade);}",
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
        b.material = i % 2 ? ice : blade;
        b.rotation.set(Math.sin(i) * 0.7, 0, Math.cos(i) * 0.7);
        life(
          0.5,
          (t) => {
            b.scaling.setAll((0.83 + 0.4 * Math.cos(i)) * (1 - t * t));
            b.position = pos(
              step(p, i * 2.4, 0.26 + t * 1.45),
              0.45 + Math.sin(t * Math.PI) * 0.79,
            );
            b.rotation.z += 0.044;
          },
          () => b.dispose(),
        );
      }
    }
    if (id < 8) {
      flash.position = pos(p, 1.8);
      flash.diffuse = hex(
        [
          "#ffcd83",
          "#ff6314",
          "#44caff",
          "#9881ff",
          "#f48e31",
          "#24ffcb",
          "#ff7021",
          "#ecc385",
        ][id],
      );
      life(
        0.36,
        (t) => (flash.intensity = 30 * (1 - t)),
        () => {},
      );
    }
  }
  let focus = point(0, -3),
    time = 0;
  const order: Enemy[] = [];
  const projected = new Set<Enemy>();
  let yaw = 0;
  let sector: object | undefined;
  function draw(g: Game, dt: number, move: number) {
    const run=g.data.atlas.run, room=run?.rooms[run.at]
    if(sector!==room){
      // A portal is a scene boundary. Do not play old actors' deaths in the next room.
      for(const f of [...timers]) f(1000)
      for (const [m,b] of actors) {
        b.ring.setEnabled(false)
        b.edge.setEnabled(false)
        retire(m.kind,b)
      }
      actors.clear()
      for(const ps of emitters){ps.stop();ps.reset()}
      sector=room
    }
    time += dt;
    if (g.action >= 0 && charging !== g.current && g.elapsed < g.current.wind) {
      charging = g.current;
      etching(g.action, g.p, g.a, 0.98, g.current.wind);
    }
    if (g.action < 0) charging = undefined;
    if (g.mine !== plantedMine) {
      mineNode?.dispose();
      plantedMine = g.mine;
      mineNode = g.mine
        ? etch(g.mine.at, 3 * g.mine.c.area, volt, 7)
        : undefined;
    }
    if (mineNode) mineNode.rotation.y = time * 0.45;
    sigils(g);
    for (const f of timers) f(dt);
    const p = g.p;
    const realm=halls.update(g.data.atlas.run,p)
    if(realm?.changed)focus={...p}
    if(flames.sprites[0]?.isVisible===!!realm)for(const fire of flames.sprites)fire.isVisible=!realm
    if(!realm)for (const arch of arches) {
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
    const close = (realm?.fires??fires).slice().sort((a, b) => dist(p, a) - dist(p, b));
    lights.forEach((l, i) => {
      l.diffuse=realm?.color??hex("#ff7329")
      l.position = pos(close[i], 2.1);
      l.intensity = 29 + 4 * Math.sin(time * 9 + i);
    });
    hands.clear();
    held = g.hp > 0 ? (g.data.gear[0]?.base ?? -1) : -1;
    phase =
      g.action < 0
        ? 2
        : (g.elapsed - g.current.wind) /
          Math.max(
            0.001,
            g.elapsed < g.current.wind
              ? g.current.wind
              : g.duration - g.current.wind,
          );
    casting = g.action >= 0 && /Spell/.test(skills[g.action][1]);
    hero.equip(g.data.gear[0]?.base ?? 0, g.data.gear);
    planted = g.hp > 0 && g.action !== 5;
    hero.root.position = pos(p);
    const delta = g.a - yaw;
    yaw +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) *
      (g.action >= 0 ? 1 : 1 - Math.exp(-dt * 23));
    hero.root.rotationQuaternion = B.Quaternion.RotationYawPitchRoll(
      yaw + Math.PI,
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
          ? g.action >= 6 && g.action < 12
            ? "OathCast" + g.action
            : skills[g.action][1]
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
      const wind = g.current.wind,
        peak =
          [
            // New single-hand meshes cross the target at 24.5% of the slice clip.
            held >= 12 && held < 34 && !two(held) ? 0.245 : 0.49,
            0.6,
            0.48,
            0.71,
            0.48,
            0.21,
            0.62,
            0.55,
            0.72,
            0.56,
            0.47,
            0.8,
          ][g.action] ?? 0.55;
      hero.pose(
        g.elapsed < wind
          ? (peak * g.elapsed) / wind
          : peak + ((1 - peak) * (g.elapsed - wind)) / (g.duration - wind),
      );
    }
    if (g.mobs.length > matrices.length / 16) {
      matrices = new Float32Array(g.mobs.length * 32);
      contacts.thinInstanceSetBuffer("matrix", matrices, 16, false);
    }
    let contactCount = 0;
    const crowded = g.mobs.length > lighting.casters;
    if (crowded) {
      order.length = 0;
      projected.clear();
      for (const enemy of g.mobs) if (enemy.kind !== 3) order.push(enemy);
      const squared = (m: P) => (m.x - p.x) ** 2 + (m.z - p.z) ** 2;
      order.sort((a, b) => squared(a) - squared(b));
      for (let i = 0; i < Math.min(order.length, lighting.casters); i++)
        projected.add(order[i]);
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
      b.tier(distance, !crowded || projected.has(m));
      b.edge.material = m.elite >= 0 ? edgeMats[m.elite] : warnEdge;
      b.root.setEnabled(visible);
      b.shadow.setEnabled(false);
      b.ring.setEnabled(m.wind > 0);
      b.edge.setEnabled(m.wind > 0);
      if (!visible) {
        b.stop();
        continue;
      }
      b.flare?.setEnabled(m.hp <= types[m.kind][1] / 2);
      b.root.position = pos(m);
      if (m.kind === 0) {
        const size = m.child ? 0.64 : 0.99;
        b.root.scaling.set(size, size, -size);
      }
      const i = 16 * contactCount++,
        radius = (m.child ? 0.64 : b.scale) * 0.83;
      matrices[i] = matrices[i + 6] = radius;
      matrices[i + 9] = -radius;
      matrices[i + 5] = m.z > 12 && m.z < 16 ? radius * 0.3 : 0;
      matrices[i + 12] = m.x;
      matrices[i + 13] = map.height(m.z) + 0.035;
      matrices[i + 14] = m.z;
      matrices[i + 15] = 1;
      b.root.rotationQuaternion = B.Quaternion.RotationYawPitchRoll(
        m.a + Math.PI,
        Math.min(0.13, m.hit) * 0.91,
        0,
      );
      b.play(
        m.wind > 0
          ? [2, 6, 9].includes(m.kind)
            ? "Spellcast_Raise"
            : "1H_Melee_Attack_Chop"
          : m.hit > 0
            ? "Hit_A"
            : ["繞行", "追擊", "退避"].includes(m.state) ||
                (m.kind >= 4 && m.state === "巡邏")
              ? "Running_A"
              : "Idle",
      );
      if (m.wind > 0) b.pose(1 - m.wind / types[m.kind][5]);
      if (m.wind > 0)
        for (const o of [b.ring, b.edge]) {
          o.position = pos(m.target, 0.105);
          o.rotation.x =
            (o === b.ring ? Math.PI / 2 : 0) -
            (m.target.z > 12 && m.target.z < 16 ? Math.atan(0.3) : 0);
          o.scaling.setAll(m.radius);
        }
    }
    contacts.setEnabled(contactCount > 0);
    contacts.thinInstanceCount = contactCount;
    if (contactCount) contacts.thinInstanceBufferUpdated("matrix");
    for (const [s, b] of shards)
      if (!g.shots.includes(s as Game["shots"][number])) {
        const pool = quiver.get(b.metadata.kind)!;
        if (pool.length < 16) {
          b.setEnabled(false);
          b.metadata.tail.stop();
          b.metadata.tail.setEnabled(false);
          pool.push(b);
        } else b.dispose();
        shards.delete(s);
      }
    for (const s of g.shots) {
      if (!shards.has(s)) {
        const kind = s.cast?.id ?? 2;
        if (!quiver.has(kind)) quiver.set(kind, []);
        const old = quiver.get(kind)!.pop();
        if (old) {
          old.position = pos(s, 1);
          old.rotation.y = s.a;
          old.setEnabled(true);
          old.computeWorldMatrix(true);
          old.metadata.tail.setEnabled(true);
          old.metadata.tail.reset();
          old.metadata.tail.start();
          shards.set(s, old);
          continue;
        }
        const b = B.MeshBuilder.CreateCylinder(
          "lance",
          { height: 2, diameterTop: 0, diameterBottom: 0.45, tessellation: 5 },
          scene,
        );
        b.material =
          kind === 7 || kind === 16 || kind === 19
            ? volt
            : kind === 17
              ? gold
              : kind === 18
                ? jade
                : ice;
        if (kind === 16) {
          for (const sign of [-1, 1]) {
            const arc = tube(
              Array.from(
                { length: 21 },
                (_, i) =>
                  new V(
                    sign * Math.sin(i * 0.13) * 1.05,
                    sign * (Math.cos(i * 0.13) - 0.45),
                    0,
                  ),
              ),
              0.092,
              blade,
            );
            arc.parent = b;
          }
        }
        if (kind === 7) b.scaling.set(0.52, 1.62, 0.52);
        b.position = pos(s, 1);
        b.rotation.set(Math.PI / 2, s.a, 0);
        shards.set(s, b);
        for (let k = 0; k < 4; k++) {
          const fin = B.MeshBuilder.CreateCylinder(
            "fletching",
            {
              diameterTop: 0,
              diameterBottom: 0.107,
              height: 1.21,
              tessellation: 4,
            },
            scene,
          );
          fin.material = k % 2 ? blade : b.material;
          fin.parent = b;
          fin.position.set(
            0.21 * Math.cos(k * 1.57),
            -0.65,
            0.21 * Math.sin(k * 1.57),
          );
          fin.rotation.z = -Math.cos(k * 1.57) * 0.29;
          fin.rotation.x = Math.sin(k * 1.57) * 0.29;
        }
        const tail = new B.TrailMesh("frost wake", b, scene, 0.115, 7, true);
        tail.material = b.material;
        b.metadata = { tail, kind };
        b.onDisposeObservable.addOnce(() => tail.dispose());
      }
      const arrow = shards.get(s)!;
      arrow.position = pos(s, 1);
      arrow.rotation.y = s.cast?.id === 16 ? time * 15 : s.a;
    }
    for (const batch of jewels) batch.used = 0;
    for (const l of g.loot) {
      if (!visible(l.item, g.data.filter)) continue;
      placeLoot(l.item.tier, l, 0.48 + 0.09 * Math.sin(time * 3), time * 2);
      if (l.item.tier === 3) {
        placeLoot(4, l, 1.1, 0);
        placeLoot(5, l, 0.06, time);
      }
    }
    for (const b of jewels) {
      b.mesh.setEnabled(!!b.used);
      if (!b.used) continue;
      b.mesh.thinInstanceCount = b.used;
      b.mesh.thinInstanceBufferUpdated("matrix");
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
    lights[1].setEnabled(!reduced && q > 0);
    if (pipe) pipe.bloomEnabled = !reduced;
    if (shadows) shadows.getShadowMap()!.refreshRate = reduced ? 2 : 1;
    for (const ps of emitters) ps.emitRate = reduced ? 270 : 440;
  }
  return {
    engine,loadRealm:halls.load,
    draw,
    effect,
    project,
    scene,
    instrumentation,
    shadows,
    budget,
  };
}
