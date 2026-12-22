import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { skills, Game, bases } from "../src/game";
import { config, gpuBound, Trial } from "../src/perf";
import { schools, colours, imprint } from "../src/engraving";
it("requires repeated valid GPU measurements before reducing resolution", () => {
  expect(gpuBound(4, 65, 20)).toBe(false);
  expect(gpuBound(12, NaN, 20)).toBe(false);
  expect(gpuBound(20, 16, 20)).toBe(false);
  expect(gpuBound(8, 41, 20)).toBe(true);
});
it("maps all 36 casts to visual families without reinterpreting damage or child events", () => {
  expect(schools.length).toBe(skills.length);
  expect(new Set(schools).size).toBe(9);
  for (const [i, k] of schools.entries()) {
    expect(colours[k]).toMatch(/^#[a-f0-9]{6}$/);
    expect(imprint(i < 6 ? i : i < 12 ? i + 5 : i + 18)).toBe(i);
  }
  for (const id of [8, 9, 17, 19, 24, 54, 55]) expect(imprint(id)).toBe(-1);
});
it("loads a prefiltered HDR mip chain and each baked material channel", () => {
  const b = readFileSync("public/chapel.env");
  const data = JSON.parse(b.subarray(8, b.indexOf(0, 8)).toString());
  expect(data.width).toBe(128);
  expect(data.specular.mipmaps.length).toBe(48);
  expect(data.irradiance.x.length).toBe(3);
  for (const name of [
    "nave",
    "nave-normal",
    "nave-arm",
    "bounce",
    "wall-arm",
    "wall-nor_gl",
    "wall-diff",
  ])
    expect(
      readFileSync("public/" + name + ".webp")
        .subarray(8, 12)
        .toString(),
    ).toBe("WEBP");
});
it("retains skinned attachments for every armour, boot and ring ID", () => {
  const f = readFileSync("public/Votary.glb");
  const nodes = JSON.parse(
    f.subarray(20, 20 + f.readUInt32LE(12)).toString(),
  ).nodes;
  for (let i = 3; i < bases.length; i++)
    expect(nodes).toContainEqual(
      expect.objectContaining({ name: "Vestige" + i, skin: 0 }),
    );
});
it("runs 600 simulated seconds of mixed summons, projectiles, kills and drops without saving", () => {
  const c = config(new URLSearchParams("scene=mix&stress=20&seconds=600"));
  expect(c.count).toBe(20);
  const g = new Game(
    undefined,
    () => {
      throw Error("trial wrote save");
    },
    c.count,
  );
  const driver = new Trial(c.count, c.battle, c.mode);
  let summons = 0,
    loot = 0,
    shots = 0;
  for (let i = 0; i < c.seconds * 60; i++) {
    driver.tick(g, 1 / 60);
    g.fx.length = 0;
    if (g.mobs.length !== 20 || g.loot.length > 40)
      throw Error("population or drop bounds");
    summons = Math.max(summons, g.spirits.length);
    loot = Math.max(loot, g.loot.length);
    shots = Math.max(shots, g.shots.length);
  }
  expect(Math.min(summons, loot, shots)).toBeGreaterThan(0);
  expect(driver.skill).toBeGreaterThan(100);
}, 120000);
import { lightingBudget } from "../src/budget";
it("retains full dungeon lighting, limits dense caster passes and preserves ultra AO", () => {
  expect(lightingBudget(2, 20).ssao).toBe(true);
  expect(lightingBudget(2, 50)).toMatchObject({ ssao: false, casters: 14 });
  expect(lightingBudget(1, 100).casters).toBe(8);
  expect(lightingBudget(3, 100).ssao).toBe(true);
});
