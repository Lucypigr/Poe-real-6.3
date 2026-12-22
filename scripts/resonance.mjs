import { browser, page, errors, base } from "./browser.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
try {
  const p = await page(true);
  await p.addInitScript(() => {
    if (!localStorage.getItem("rift-oath.m01"))
      localStorage.setItem(
        "rift-oath.m01",
        JSON.stringify({
          version: 1,
          level: 5,
          xp: 0,
          wins: 1,
          gear: [null, null, null, null],
          bag: [],
        }),
      );
    let seed = 1101;
    Math.random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  });
  await p.goto(
    base + "?probe&elite=1&fixed&q=1&api=" + (process.env.API || "gl"),
  );
  await p.waitForSelector("#hud");
  const tap = (s) => p.locator(s).tap();
  const snap = (n) =>
    p.screenshot({ path: "evidence/" + n + ".jpg", quality: 92 });
  await p.evaluate(() => {
    const g = getGame();
    window.events = [];
    g.onDamage = (e) => {
      if (e.owner === g) events.push([e.skill, e.amount, e.element, e.proc]);
    };
    // Stage a durable formation. The HUD, targeting, windup and hit tests run normally.
    window.stage = () => {
      g.mobs.forEach((m, i) =>
        Object.assign(m, {
          cd: 300,
          wind: 0,
          hp: 5000,
          x: [0, -1.5, 1.6, 0, 2, -2, 4, -4, 0][i],
          z: [-0.9, 0.2, 1.2, 2, 3, 3, 7, 7, 28][i],
        }),
      );
      g.hp = g.max;
      g.mp = g.mana;
      g.cd.fill(0);
    };
    stage();
    window.frames = [];
    window.rec = new MediaRecorder(
      document.querySelector("canvas").captureStream(15),
      { mimeType: "video/webm;codecs=vp8" },
    );
    rec.ondataavailable = (e) => frames.push(e.data);
    rec.start(800);
  });
  await snap("elite");
  await tap("#book");
  await tap('[data-spell="7"]');
  await tap('[data-rune="0"]');
  await tap('[data-rune="1"]');
  await tap('[data-socket="0"]');
  await tap('[data-rune="2"]');
  assert.deepEqual(await p.evaluate(() => getGame().data.sockets[7]), [2, 1]);
  await tap('[data-remove="0"]');
  assert.deepEqual(await p.evaluate(() => getGame().data.sockets[7]), [1]);
  await tap('[data-spell="8"]');
  await tap('[data-equip="8"]');
  await p.evaluate(() => (document.querySelector("dialog").scrollTop = 0));
  await snap("codex");
  const ids = [8, 6, 9, 10, 3, 7, 11];
  for (const [i, id] of ids.entries()) {
    if (i) {
      await tap("#book");
      await tap('[data-build="' + (i - 1) + '"]');
    }
    await p.evaluate(() => {
      stage();
      events.length = 0;
    });
    await tap(".close");
    assert.equal(await p.evaluate(() => getGame().data.bar[1]), id);
    await tap(".skill:nth-child(2)");
    await p.waitForFunction((id) => events.some((e) => e[0] === id), id, {
      timeout: 18000,
    });
    await snap("cast" + id);
    await p.waitForFunction(() => getGame().action === -1);
    console.log(
      "cast",
      id,
      await p.evaluate(
        (id) => [
          getGame().data.sockets[id],
          events.filter((e) => e[0] === id).length,
        ],
        id,
      ),
    );
  }
  const video = await p.evaluate(async () => {
    await new Promise((r) => {
      rec.onstop = r;
      rec.stop();
    });
    return new Promise((r) => {
      const f = new FileReader();
      f.onload = () => r(f.result);
      f.readAsDataURL(new Blob(frames));
    });
  });
  fs.writeFileSync(
    "evidence/resonance.webm",
    Buffer.from(video.split(",")[1], "base64"),
  );
  const saved = await p.evaluate(() => getGame().data);
  await p.reload();
  await p.waitForSelector("#hud");
  assert.deepEqual(await p.evaluate(() => getGame().data), saved);
  assert.equal(
    await p.locator(".skill:nth-child(2)").getAttribute("aria-label"),
    "幽魂召喚",
  );
  const rows = await p.evaluate(async () => {
    const g = getGame();
    w.engine.stopRenderLoop();
    g.mobs.length = 0;
    const rows = [];
    for (let i = 0; i < 3; i++) {
      for (const id of [7, 11]) {
        g.mp = 100;
        g.cd.fill(0);
        g.cast(id);
        for (let j = 0; j < 60; j++) {
          g.tick(1 / 60);
          if (j % 12 === 0) w.draw(g, 0.2, 0);
        }
      }
      for (let j = 0; j < 850; j++) g.tick(1 / 60);
      g.fx.length = 0;
      w.draw(g, 15, 0);
      rows.push([
        w.scene.meshes.length,
        w.scene.materials.length,
        w.scene.skeletons.length,
        g.shots.length,
        g.spirits.length,
      ]);
    }
    return rows;
  });
  console.log("pool", rows);
  assert.deepEqual(rows[1], rows[2]);
  assert.deepEqual(rows[2].slice(-2), [0, 0]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
