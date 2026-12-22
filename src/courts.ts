import * as B from "@babylonjs/core";
import {
  type Run,
  type Room,
  here,
  door,
  phase,
  target,
  radius,
} from "./atlas";
import { type P, point, dist } from "./game";

export const inks = [
  "#ffa358",
  "#77eacb",
  "#ff5619",
  "#85dcff",
  "#9de94e",
  "#cb80ff",
];
const skyColors = [
  "#ffd59a",
  "#92acbf",
  "#ff9564",
  "#a8e4ff",
  "#bae880",
  "#b497ff",
];
const V = B.Vector3,
  C = B.Color3.FromHexString;
type Prop = (
  name: string,
  x: number,
  y: number,
  z: number,
  scale?: number,
  angle?: number,
) => B.TransformNode;
export function courts(
  scene: B.Scene,
  q: number,
  assets: Map<string, B.AssetContainer>,
  prop: Prop,
  floor: B.PBRMaterial,
  stone: B.PBRMaterial,
  sky: B.HemisphericLight,
) {
  const original = scene.meshes.filter((m) => m.isEnabled(false)),
    fog = scene.fogColor,
    day = sky.diffuse;
  const rooms = new Map<Room, ReturnType<typeof build>>();
  const stamps = new Map<string, B.StandardMaterial>();
  const mark = (color: string) => {
    if (!stamps.has(color)) {
      const m = new B.StandardMaterial("Inlay", scene);
      m.emissiveColor = C(color).scale(1.42);
      m.disableLighting = true;
      m.backFaceCulling = false;
      stamps.set(color, m);
    }
    return stamps.get(color)!;
  };
  let zone = -1,
    surface: B.PBRMaterial,
    relief: B.PBRMaterial,
    current: Room | undefined,
    epoch = 0;
  function release() {
    epoch++;
    for (const s of rooms.values()) s.root.dispose();
    rooms.clear();
    if (zone >= 0) {
      assets.get("Sanctum" + zone)?.dispose();
      assets.delete("Sanctum" + zone);
      surface.dispose(false, true);
      relief.dispose(false, true);
    }
    zone = -1;
    current = undefined;
  }
  async function load(d: number) {
    if (d === zone) return;
    release();
    const name = "Sanctum" + d;
    const [model, ...textures] = await Promise.all([
      B.LoadAssetContainerAsync("./" + name + ".glb", scene),
      ...["", "n", "arm", "ao"].map(
        (k) =>
          new Promise<B.Texture>((ok, no) => {
            const tex = new B.Texture(
              "./court" + d + k + ".webp",
              scene,
              false,
              true,
              3,
              () => ok(tex),
              no,
            );
            tex.anisotropicFilteringLevel = [2, 4, 8, 8][q];
          }),
      ),
    ]);
    zone = d;
    surface = floor.clone("Court " + zone);
    const [albedo, bump, arm, ao] = textures;
    surface.albedoTexture = albedo;
    surface.bumpTexture = bump;
    surface.metallicTexture = arm;
    ao.coordinatesIndex = 1;
    ao.gammaSpace = false;
    surface.lightmapTexture = ao;
    surface.albedoColor = C(
      ["#ccbfae", "#9fb0c2", "#d3ada0", "#aecde1", "#8caa88", "#b19cde"][d],
    );
    relief = stone.clone("Monument " + zone);
    relief.bumpTexture = null;
    relief.lightmapTexture = null;
    relief.albedoTexture = null;
    relief.metallicTexture = null;
    relief.metallic = [0.38, 0.14, 0.77, 0.21, 0.04, 0.57][d];
    relief.roughness = [0.44, 0.74, 0.32, 0.18, 0.68, 0.28][d];
    relief.emissiveColor = C(inks[d]).scale(
      [0.076, 0.07, 0.09, 0.17, 0.08, 0.19][d],
    );
    relief.maxSimultaneousLights = 6;
    relief.environmentIntensity = 1.65;
    for (const m of model.meshes) if (m.getTotalVertices()) m.material = relief;
    assets.set(name, model);
  }
  function build(r: Room) {
    const root = new B.TransformNode("Sector" + r.id, scene);
    root.setEnabled(false);
    const stand = (name: string, p: P, s = 1, angle = 0, h = 0) => {
      const m = prop(name, p.x, h, p.z, s, angle);
      m.parent = root;
      return m;
    };
    const ground = B.MeshBuilder.CreateGround(
      "Inlaid court",
      { width: r.w * 2 + 1, height: r.h * 2 + 1 },
      scene,
    );
    ground.setVerticesData(
      B.VertexBuffer.UV2Kind,
      ground.getVerticesData(B.VertexBuffer.UVKind)!,
    );
    ground.material = surface;
    ground.receiveShadows = true;
    ground.parent = root;
    const lines = (name: string, paths: B.Vector3[][], color: string) => {
      const m = B.MeshBuilder.CreateLineSystem(name, { lines: paths }, scene);
      m.color = C(color).scale(2.5);
      m.parent = root;
      return m;
    };
    const emblem = (pos: P, size: number, color: string, n: number) => {
      const circle = (radius: number, y: number) =>
        Array.from(
          { length: 65 },
          (_, i) =>
            new V(
              Math.sin((i * Math.PI) / 32) * radius,
              y,
              Math.cos((i * Math.PI) / 32) * radius,
            ),
        );
      const m = lines(
        "Engraved perimeter",
        [
          circle(size, 0.04),
          circle(0.9 * size, 0.04),
          ...Array.from({ length: n }, (_, i) =>
            [0, 1, 2].map((j) => {
              const a = ((i * 2 + j) * Math.PI) / n;
              return new V(
                Math.sin(a) * size * (j === 1 ? 0.52 : 0.88),
                0.05,
                Math.cos(a) * size * (j === 1 ? 0.52 : 0.88),
              );
            }),
          ),
        ],
        color,
      );
      m.position.set(pos.x, 0, pos.z);
      return m;
    };
    const name = "Sanctum" + zone;
    const fires: P[] = [];
    for (let k = 0; k < 4; k++) {
      const side = k % 2,
        span = side ? r.h : r.w,
        mid = door(r, k, -0.64),
        open = r.doors[k] >= 0;
      const at = (u: number, h = 0) =>
        point(
          mid.x + (side ? (k === 1 ? -h : h) : u),
          mid.z + (side ? u : k === 0 ? -h : h),
        );
      // Reserve the northern end bays for silhouettes above the parapet.
      const extent = k === 0 ? span - 2.25 : span;
      const count = Math.ceil((extent - (open ? 1.45 : 0)) / 4);
      for (const s of [-1, 1]) {
        for (let j = 0; j < count; j++) {
          const w = (extent - (open ? 1.45 : 0)) / count,
            u = s * ((j + 0.5) * w + (open ? 1.45 : 0));
          if (k !== 2) {
            const wall = stand(
              "Lancet",
              at(u, k === 0 ? -0.25 : 0),
              1,
              (-k * Math.PI) / 2,
            );
            wall.scaling.x *= w / 4;
            wall.scaling.y *= (side ? 0.57 : 1) * (zone === 4 ? 0.55 : 1);
          } else stand("Scree", at(u), 1.3, j);
        }
        const lip = at(s * 1.44);
        if (open) {
          const scale = k === 2 ? 0.35 : side ? 0.53 : 0.8;
          stand("Cluster", lip, scale);
          stand("Vigil", at(s * 1.47, 0.58), scale * 0.75);
        }
        if (k === 0 || k === 2) {
          const p = at(s * (span - 1.32), k === 0 ? 0.86 : 0.85);
          if (k === 0) {
            const sill = stand("Lancet", at(s * (span - 1.125), -0.25));
            sill.scaling.x *= 0.575;
            sill.scaling.y *= 0.12;
          }
          stand(
            name,
            p,
            (k === 2 ? 0.32 : 0.95) * (r.kind === 7 ? 1.24 : 1),
            Math.PI + s * 0.29,
          );
          if (k === 0 && zone === 1)
            stand("Tomb", at(s * 2.7, 1.25), 1.18, s * 0.22);
          if (k === 0 && zone === 0)
            stand("banner_patternA_red", at(s * 2.72, 0.4), 1.55, 0, 2.85);
          stand("Scree", at(s * (span - 1.4), 1), 0.86, r.id);
          {
            const fire = at(s * (span - 2.35), 1.44);
            stand(
              zone === 0 || zone === 1 ? "candle_triple" : "torch_lit",
              fire,
              0.88,
            );
            fires.push(fire);
          }
        }
      }
      if (open) {
        const v = door(r, k, 0.36);
        const arrow = lines(
          "Gate",
          [-0.36, 0, 0.36].map((z) => [
            new V(-0.52, 0.07, z),
            new V(0, 0.07, z + 0.31),
            new V(0.52, 0.07, z),
          ]),
          "#ffd588",
        );
        arrow.position.set(v.x, 0, v.z);
        arrow.rotation.y = (k * Math.PI) / 2;
      }
    }
    for (const p of r.stones) {
      stand(
        zone === 1 ? "Tomb" : name,
        p,
        zone === 1 ? 0.79 : 0.63,
        r.id * 0.7,
      );
      stand("Scree", p, 0.61, p.x);
    }
    if (r.kind === 7) stand("Reliquary", point(0, r.h + 0.2), 1.15);
    // A traversable threshold extends beyond the collision plane.
    for (const [k, id] of r.doors.entries())
      if (id >= 0) {
        const p = door(r, k, -1.22);
        const lip = B.MeshBuilder.CreateGround(
          "Passage",
          { width: k % 2 ? 2.5 : 2.9, height: k % 2 ? 2.9 : 2.5 },
          scene,
        );
        lip.setVerticesData(
          B.VertexBuffer.UV2Kind,
          lip.getVerticesData(B.VertexBuffer.UVKind)!,
        );
        lip.position.set(p.x, -0.035, p.z);
        lip.material = surface;
        lip.parent = root;
        lip.receiveShadows = true;
      }
    const item =
      r.event < 0
        ? undefined
        : stand(
            [0, 2, 6].includes(r.event)
              ? "Coffer"
              : r.event === 8
                ? "Reliquary"
                : name,
            point(),
            r.event === 7 ? 0.26 : 0.66,
          );
    const exit =
      r.kind === 7 ? emblem(target(r), 1.16, "#ffcf62", 12) : undefined;
    const rune =
      r.event < 0
        ? undefined
        : emblem(target(r), 1.22, inks[zone], 5 + (r.event % 6));
    const hazard = r.risk
      ? emblem(r.risk, radius[zone], "#ff752f", 6 + zone)
      : undefined;
    const fall =
      r.risk && zone === 1 ? stand("Scree", r.risk, 1.55, 0, 4) : undefined;
    const spikes: B.Mesh[] = [];
    if (r.risk && zone !== 1 && zone !== 5) {
      const chunks: B.Mesh[] = [];
      for (let i = 0; i < 17; i++) {
        const height = 0.35 + (i % 4) * 0.15;
        const m = B.MeshBuilder.CreateCylinder(
          "tooth",
          { diameterTop: 0, diameterBottom: 0.24, height, tessellation: 5 },
          scene,
        );
        m.position.set(
          r.risk.x +
            Math.sin(i * 2.4) * Math.sqrt(i / 17) * radius[zone] * 0.84,
          height * 0.5,
          r.risk.z +
            Math.cos(i * 2.4) * Math.sqrt(i / 17) * radius[zone] * 0.84,
        );
        chunks.push(m);
      }
      const comb = B.Mesh.MergeMeshes(chunks, true)!;
      comb.parent = root;
      comb.material = mark(inks[zone]);
      spikes.push(comb);
    }
    return { root, fires, item, exit, rune, hazard, spikes, fall };
  }
  const dust = new B.ParticleSystem(
    "Realm weather",
    [45, 90, 160, 240][q],
    scene,
  );
  const soft = new B.DynamicTexture("Motes", 32, scene, false),
    ctx = soft.getContext();
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, "white");
  gradient.addColorStop(1, "#ffffff00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);
  soft.update();
  soft.hasAlpha = true;
  dust.blendMode = B.ParticleSystem.BLENDMODE_STANDARD;
  dust.particleTexture = soft;
  dust.emitter = new V(0, 0, 0);
  dust.minEmitBox = new V(-7, 0, -6);
  dust.maxEmitBox = new V(7, 0, 6);
  dust.minLifeTime = 2;
  dust.maxLifeTime = 4;
  dust.emitRate = [10, 22, 36, 54][q];
  const weather = dust.emitter as B.Vector3;
  function update(a: Run | null, p: P) {
    const r = a ? here(a) : undefined;
    const changed = r !== current;
    if (changed) {
      epoch++;
      for (const m of original) m.setEnabled(!r);
      if (!r) {
        release();
        sky.diffuse = day;
        scene.fogColor = fog;
        dust.stop();
        dust.reset();
        return;
      }
      current = r;
      const keep = new Set([
        r,
        ...r.doors.filter((id) => id >= 0).map((id) => a!.rooms[id]),
      ]);
      for (const [key, value] of rooms) {
        if (!keep.has(key)) {
          value.root.dispose();
          rooms.delete(key);
        } else value.root.setEnabled(false);
      }
      if (!rooms.has(r)) rooms.set(r, build(r));
      rooms.get(r)!.root.setEnabled(true);
      const ticket = epoch;
      for (const next of keep)
        if (!rooms.has(next))
          setTimeout(
            () => {
              if (ticket === epoch && !rooms.has(next))
                rooms.set(next, build(next));
            },
            next.id * 16 + 20,
          );
      sky.diffuse = C(skyColors[zone]);
      scene.fogColor = sky.diffuse.scale(0.18);
      weather.y = zone === 3 ? 4 : 0.12;
      dust.direction1 = new V(-0.2, zone === 3 ? -1.2 : 0.11, -0.13);
      dust.direction2 = new V(0.35, zone === 3 ? -1.8 : 0.76, 0.22);
      dust.minSize = 0.035;
      dust.maxSize = zone === 4 ? 0.65 : 0.105;
      dust.color1 = dust.color2 = B.Color4.FromColor3(
        C(inks[zone]),
        zone === 4 ? 0.045 : 0.72,
      );
      dust.colorDead = new B.Color4(0, 0, 0, 0);
      dust.start();
    }
    if (!r) return;
    const view = rooms.get(r)!;
    if (view.exit) {
      view.exit.setEnabled(!!a?.finished);
      view.exit.rotation.y = r.clock * 0.5;
    }
    if (view.item) view.item.setEnabled(r.state === "idle");
    if (view.rune) {
      view.rune.setEnabled(r.state === "idle" || r.state === "warning");
      const at = target(r);
      view.rune.position.set(at.x, 0, at.z);
      view.rune.rotation.y = r.clock * 0.52;
    }
    if (view.hazard) {
      const t = phase(r),
        live = t >= 2.5 && t < 4.1;
      view.hazard.setEnabled(t < 4.45);
      view.hazard.rotation.y = t * 0.44;
      view.hazard.color = C(live ? inks[zone] : "#ff5739").scale(
        live ? 3 : 1.7 + Math.sin(12 * t) * 0.6,
      );
      if (view.fall) {
        view.fall.setEnabled(t > 1.85 && t < 4.1);
        view.fall.position.y = Math.max(0.05, 4 - 9.47 * (t - 1.85) ** 2);
      }
      if (zone === 5 && live) view.hazard.rotation.y = t * 6;
      for (const m of view.spikes) {
        m.setEnabled(live);
        m.scaling.y =
          [0.86, 0.31, 1.65, 0.48, 0.17, 0.09][zone] *
          (0.72 + 0.26 * Math.sin(t * 22));
      }
    }
    return { changed, fires: view.fires, color: C(inks[zone]) };
  }
  return { load, update };
}
