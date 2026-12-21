import fs from "node:fs";
import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: [
    "--no-sandbox",
    "--enable-unsafe-swiftshader",
    "--enable-unsafe-webgpu",
    "--use-angle=swiftshader",
    "--enable-features=Vulkan",
    "--use-vulkan=swiftshader",
  ],
});
try {
  const p = await b.newPage({ viewport: { width: 860, height: 480 } });
  p.on("pageerror", (e) =>
    console.log("ERROR", e.message, e.stack?.slice(0, 320)),
  );
  p.on("console", (m) => {
    if (m.type() !== "debug") console.log(m.text().slice(0, 180));
  });
  await p.goto("http://127.0.0.1:5173/?api=gl&probe&q=1");
  await p.waitForFunction(() => window.w?.scene.getFrameId() > 4, null, {
    timeout: 90000,
  });
  console.log(
    await p.evaluate(() => [
      w.engine.getFps(),
      w.scene.meshes.length,
      w.scene.animationGroups.slice(0, 3).map((a) => a.name),
    ]),
  );
  await p.evaluate(() => {
    window.g = getGame();
    w.engine.stopRenderLoop();
    console.log(
      w.scene.meshes
        .filter((m) => m.name.includes("Sword"))
        .map((m) => m.name + " " + m.isEnabled() + " " + m.absolutePosition)
        .join("|"),
    );
  });
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 9; j++) {
      const data = await p.evaluate(
        ([i, j]) => {
          if (j === 0) {
            g.mp = 100;
            g.hp = 140;
            g.action = -1;
            g.cd.fill(0);
            const m = g.mobs[0];
            m.z = g.p.z + (i === 2 ? 6 : 2);
            m.x = 0;
            m.hp = 200;
            m.cd = 2;
            g.cast(i, 0);
          }
          for (let k = 0; k < 4; k++) g.tick(0.02);
          g.fx.splice(0).forEach(w.effect);
          w.draw(g, 0.08, 0);
          return document
            .querySelector("canvas")
            .toDataURL("image/jpeg", 0.91)
            .split(",")[1];
        },
        [i, j],
      );
      fs.writeFileSync(
        "evidence/f" + i + j + ".jpg",
        Buffer.from(data, "base64"),
      );
    }
  }
} finally {
  await b.close();
}
