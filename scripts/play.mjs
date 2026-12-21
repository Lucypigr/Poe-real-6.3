import { browser, page, base, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
try {
  const p = await page();
  await p.goto(base + "?api=" + (process.env.API || "gl") + "&q=0&probe&fixed");
  await p.waitForSelector("#hud");
  console.log(
    "ready",
    await p.evaluate(() => [
      w.engine.name,
      readyMs(),
      w.scene.transformNodes
        .filter((n) => n.name === "Oath")
        .map((n) => n.absolutePosition.asArray()),
      w.scene.animationGroups
        .filter((a) => a.isPlaying)
        .map((a) => a.name)
        .slice(-8),
    ]),
  );
  if (!process.env.CI)
    await p.evaluate(() => {
      window.clips = [];
      window.rec = new MediaRecorder(
        document.querySelector("canvas").captureStream(12),
        { mimeType: "video/webm;codecs=vp8" },
      );
      rec.ondataavailable = (e) => clips.push(e.data);
      rec.start(1000);
    });
  const snap = (name) =>
    p.screenshot({ path: "evidence/" + name + ".jpg", quality: 92 });
  await snap("enter");
  const seen = new Set();
  let walk = false,
    last = -1,
    won = false,
    equipped = false;
  for (let i = 0; i < 650; i++) {
    const r = await p.evaluate(() => {
      const g = getGame(),
        d = Math.min(
          ...g.mobs.map((m) => Math.hypot(g.p.x - m.x, g.p.z - m.z)),
        );
      return {
        d,
        won: g.won,
        cd: g.cd,
        act: g.action,
        hp: g.hp,
        mp: g.mp,
        z: g.p.z,
        n: g.mobs.length,
        can: !document.querySelector("#take").hidden,
        level: g.data.level,
        frame: w.scene.getFrameId(),
      };
    });
    if (!r.hp) throw Error("Player defeated " + JSON.stringify(r));
    if (r.n !== last) {
      console.log("mobs", r.n, "z", r.z, "hp", r.hp, "level", r.level);
      last = r.n;
    }
    if (r.act >= 0) seen.add(r.act);
    if (r.can) {
      await p.keyboard.press("e");
      if (!equipped) {
        await p.keyboard.press("b");
        await p.waitForSelector("[data-item]");
        await snap("loot");
        await p.locator("[data-item]").first().click();
        await p.getByLabel("關閉").click();
        equipped = true;
      }
    }
    if (r.won) {
      won = true;
      break;
    }
    const move = r.d > 2.65 && r.z < 29;
    if (move !== walk) {
      await p.keyboard[move ? "down" : "up"]("w");
      walk = move;
    }
    if (r.act < 0) {
      const ids = r.d < 2.85 ? [4, 0, 1, 3, 2] : r.d < 7 ? [3, 1, 2] : [5];
      ids.sort((a, b) => Number(seen.has(a)) - Number(seen.has(b)));
      const id = ids.find(
        (j) => r.cd[j] === 0 && r.mp >= [0, 20, 10, 22, 16, 8][j],
      );
      if (id !== undefined)
        await p.keyboard.press(["1", "2", "3", "4", "5", "Space"][id]);
    }
    await p.waitForFunction((f) => w.scene.getFrameId() > f, r.frame);
  }
  await p.keyboard.up("w");
  await snap("victory");
  console.log("skills", Array.from(seen), "won", won);
  if (!process.env.CI) {
    const video = await p.evaluate(async () => {
      await new Promise((res) => {
        rec.onstop = res;
        rec.stop();
      });
      return await new Promise((res) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.readAsDataURL(new Blob(clips));
      });
    });
    fs.writeFileSync(
      "evidence/play.webm",
      Buffer.from(video.split(",")[1], "base64"),
    );
  }
  assert(won && equipped);
  const saved = await p.evaluate(() => getGame().data);
  assert(saved.level > 1 && saved.gear.some(Boolean) && saved.wins === 1);
  await p.reload();
  await p.waitForSelector("#hud");
  assert.deepEqual(await p.evaluate(() => getGame().data), saved);
  console.log("reload ok");
  await p.evaluate(() => {
    getGame().hp = 1;
  });
  await p.waitForSelector("#retry");
  await p.click("#retry");
  assert(await p.evaluate(() => getGame().hp === getGame().max));
  console.log("retry ok");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
