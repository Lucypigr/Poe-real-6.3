import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { skills, bases } from "../src/game";
import { icon } from "../src/heraldry";

function model(name: string) {
  const file = readFileSync("public/" + name + ".glb");
  expect(file.readUInt32LE(8)).toBe(file.length);
  return JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString());
}
type Part = { name: string; skin?: number; mesh?: number };
it("binds all five suits and weapons to the same hand and action names", () => {
  const names = ["Husk", "Shade", "Cantor", "Vesper", "Votary"];
  const reference = model("Votary");
  for (const [index, name] of names.entries()) {
    const d = model(name);
    expect(d.nodes.slice(0, 24)).toEqual(reference.nodes.slice(0, 24));
    expect(d.animations.map((a: Part) => a.name)).toEqual(
      expect.arrayContaining([
        "Idle",
        "Walking_A",
        "Running_A",
        "Hit_A",
        "Death_A",
        "1H_Melee_Attack_Chop",
        ...skills.map((s) => s[1]),
      ]),
    );
    expect(d.nodes.slice(0, 24).map((n: Part) => n.name)).toContain(
      "handslot.r",
    );
    const parts = d.nodes
      .filter((n: Part) => n.mesh != null && n.skin === 0)
      .map((n: Part) => n.name);
    expect(parts).toEqual(
      expect.arrayContaining([
        "Harness",
        ["Hatchet", "Stiletto", "Crozier", "Bellfall", "Oath"][index],
      ]),
    );
    if (index === 3) expect(parts).toContain("Inferno");
    if (index === 4)
      expect(parts).toEqual(
        expect.arrayContaining(["Gavel", "Reaper", "Mantle"]),
      );
  }
});
it("exports readable UV and baked light channels on all new stone modules", () => {
  for (const name of ["Cluster", "Lancet", "Reliquary", "Scree"]) {
    const d = model(name);
    const attr = d.meshes[0].primitives[0].attributes;
    for (const channel of ["NORMAL", "COLOR_0", "TEXCOORD_0"])
      expect(d.accessors[attr[channel]].count).toBe(
        d.accessors[attr.POSITION].count,
      );
  }
});
it("uses distinct dies and local gradient references for skills and loot", () => {
  for (const [list, item] of [
    [skills, false],
    [bases, true],
  ] as const) {
    const paths = list.map((_, i) => {
      const svg = icon(i, item);
      const id = svg.match(/id="([^"]+)"/)?.[1];
      expect(svg).toContain("url(#" + id + ")");
      return svg.match(/ d="([^"]+)"/)?.[1];
    });
    expect(new Set(paths).size).toBe(list.length);
  }
});
