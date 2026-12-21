import { page, browser, base, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  const p = await page(true);
  await p.goto(base + "?api=" + (process.env.API || "gl") + "&q=1&probe");
  await p.waitForSelector("#hud");
  const c = await p.context().newCDPSession(p);
  const center = async (sel, id) => {
    const r = await p.locator(sel).boundingBox();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, id };
  };
  const touch = (type, ...touchPoints) =>
    c.send("Input.dispatchTouchEvent", { type, touchPoints });
  const a = await center("#pad", 1),
    b = await center(".skill:nth-child(2)", 2);
  await touch("touchStart", a);
  a.y -= 35;
  await touch("touchMove", a);
  await p.waitForFunction(() => getGame().p.z > -2.8);
  await touch("touchStart", a, b);
  b.y -= 30;
  await touch("touchMove", a, b);
  await touch("touchEnd", b);
  await p.waitForFunction(() => getGame().cd[1] > 0);
  await touch("touchCancel");
  await p.waitForFunction(() => getGame().action === -1);
  const z = await p.evaluate(() => getGame().p.z);
  await p.screenshot({ path: "evidence/mobile.jpg" });
  await p.locator("#bag").tap();
  await p.waitForSelector("dialog[open]");
  assert.equal(await p.evaluate(() => getGame().p.z), z);
  await p.getByLabel("關閉").tap();
  await p.locator("#settings").tap();
  await p.locator("#resume").tap();
  assert.deepEqual(errors, []);
  console.log(
    "PASS simultaneous joystick, aimed cast, cancel, inventory, resume",
    z,
  );
} finally {
  await browser.close();
}
