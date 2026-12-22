import { page, browser } from "./browser.mjs";
import fs from "node:fs";
try {
  const p = await page();
  await p.goto("http://127.0.0.1:4194/scripts/env.html");
  const bytes = await p.evaluate(() => window.bake);
  if (bytes.length < 10000) throw Error("invalid HDR");
  fs.writeFileSync("public/chapel.env", Buffer.from(bytes));
} finally {
  await browser.close();
}
