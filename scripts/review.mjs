// VISUAL_DIR=/tmp/portfolio-review CHROME_PATH=/path/to/chrome node scripts/review.mjs
// Run "npm run build" and a local preview first. Does not submit forms or send analytics.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const dir = process.env.VISUAL_DIR || "/tmp/portfolio-review",
  base = process.env.PREVIEW_URL || "http://127.0.0.1:4173";
if (!["127.0.0.1", "localhost"].includes(new URL(base).hostname))
  throw Error("Review only a local preview");
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: [
    "--enable-unsafe-swiftshader",
    "--use-gl=angle",
    "--use-angle=swiftshader",
  ],
});
const errors = [];
try {
  for (const [device, width, height] of [
    ["desktop", 1440, 1000],
    ["mobile", 390, 844],
    ["small", 320, 740],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.route(/https?:\/\/(?!127\.0\.0\.1:|localhost:)/, (route) =>
      route.abort(),
    );
    for (const [tag, path] of [
      ["home", "/"],
      ["notes", "/blog.html"],
      ["article", "/blog/2026-12-30-the-console-on-my-desk.html"],
      ["projects", "/playground.html"],
    ]) {
      await page.goto(base + path);
      await page.evaluate(() => document.fonts.ready);
      if (tag === "home") {
        await page.locator("#model-poster").evaluate((n) => n.decode());
        console.log(device, "hero:", await page.locator(".hero").boundingBox());
      }
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        throw Error("Horizontal overflow: " + device + " " + path);
      await page.screenshot({ path: dir + "/" + device + "-" + tag + ".png" });
      if (tag === "home") {
        await page.screenshot({
          path: dir + "/" + device + "-full.png",
          fullPage: true,
        });
        if (device === "desktop") {
          await page.locator("#inspect-button").click();
          await page.locator("#assemble").waitFor({ timeout: 60000 });
          const mode = await page.locator("#instrument").getAttribute("class");
          console.log("3D mode:", mode);
          await page.locator("#assemble").click();
          await page.waitForTimeout(350);
          await page
            .locator(".instrument")
            .screenshot({ path: dir + "/assembled-live.png" });
          await page.locator("#model-exit").click();
        }
      }
    }
    await page.close();
  }
  if (errors.length) throw Error(errors.join("\n"));
} finally {
  await browser.close();
}
