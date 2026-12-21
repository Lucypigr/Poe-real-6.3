import { chromium } from "playwright";
import fs from "node:fs";
fs.mkdirSync("evidence", { recursive: true });
export const base = process.env.BASE || "http://127.0.0.1:5173/";
export const browser = await chromium.launch({
  executablePath: process.env.CI ? undefined : "/usr/bin/chromium",
  args: [
    "--no-sandbox",
    "--enable-unsafe-swiftshader",
    "--enable-unsafe-webgpu",
    "--use-angle=swiftshader",
    "--enable-features=Vulkan",
    "--use-vulkan=swiftshader",
  ],
});
export const errors = [];
export async function page(touch = false) {
  const p = await browser.newPage({
    viewport: { width: touch ? 844 : 960, height: touch ? 390 : 540 },
    hasTouch: touch,
    isMobile: touch,
  });
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error("ERROR", e.stack?.slice(0, 460));
  });
  p.on("console", (m) => {
    if (
      /WebGPU uncaptured error|GPUValidationError|Error compiling effect/.test(
        m.text(),
      )
    )
      errors.push(m.text().slice(0, 260));
    if (m.type() === "error" || m.text().includes("Babylon.js v"))
      console.log(m.text().slice(0, 200));
  });
  p.on("response", (r) => {
    if (r.status() >= 400) console.error(r.status(), r.url());
  });
  p.setDefaultTimeout(90000);
  return p;
}
