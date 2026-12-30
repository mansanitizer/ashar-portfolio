import { test, expect } from "@playwright/test";
test("homepage makes product impact legible before personal builds and loads no fictional visual", async ({page}) => {
  const requests=[];
  page.on("request",r=>requests.push(r.url()));
  await page.goto("/");
  await expect(page.getByRole("heading", {level:1})).toContainText("I build investment products.");
  await expect(page.locator(".identity-portrait img")).toHaveAttribute("src","/bench/ashar.webp");
  await expect(page.locator("#work")).toContainText("48% → 72%");
  await expect(page.locator("#work")).toContainText("14% → 29%");
  await expect(page.locator("#projects")).toContainText("I learn by building.");
  expect(await page.locator("#work").boundingBox().then(b=>b.y)).toBeLessThan(await page.locator("#projects").boundingBox().then(b=>b.y));
  expect(requests.some(u=>u.includes("pocket-"))).toBe(false);
  await page.getByRole("link",{name:"See my work"}).click();
  await expect(page).toHaveURL(/#work$/);
});
test("reduced-motion, small-screen menu, feeds and blog round trip", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.locator("#site-nav").getByText("Field notes").click();
  await expect(page).toHaveURL(/blog\.html$/);
  await page.locator(".note-row").first().click();
  await expect(page.locator(".article-header")).toContainText(
    "Eight seconds in",
  );
  await page
    .getByRole("link", { name: "Field notes", exact: true })
    .last()
    .click();
  await expect(page).toHaveURL(/blog\.html$/);
  expect((await request.get("/feed.xml")).status()).toBe(200);
});
test("no video request until play; podcast and social destinations are correct", async ({
  page,
}) => {
  const requests = [];
  page.on("request", (r) => {
    if (r.url().includes("youtube")) requests.push(r.url());
  });
  await page.route("https://www.youtube-nocookie.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<p>Embed fixture</p>" }),
  );
  await page.goto("/");
  expect(requests.length).toBe(0);
  await expect(
    page.locator('a[href="https://www.instagram.com/asharraimujeeb3/"]'),
  ).toBeVisible();
  await page.locator("#video-open").click();
  await expect(page.locator("#video-dialog iframe")).toHaveAttribute(
    "src",
    /youtube-nocookie.com\/embed\/IlZNzD0GKhw/,
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("#video-frame iframe")).toHaveCount(0);
});
test("complete grouped archive and real GG description remain available without WebGL",async({page})=>{
 await page.addInitScript(()=>{
   const orig=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){return String(type).includes("webgl")?null:orig.call(this,type,...args)}
 });
 await page.goto("/");
 await expect(page.locator(".builds-catalogue .builds-group")).toHaveCount(4);
 await expect(page.locator(".builds-catalogue li")).toHaveCount(15);
 await expect(page.locator("#video-open img")).toHaveAttribute("src","/bench/nextleap-original.jpg");
 await page.locator(".gg-feature").click();
 await expect(page.locator(".article-header")).toContainText("GG — E-ink Learner");
 await expect(page.locator(".prose")).toContainText("Grandpa Guru");
 await expect(page.locator("video")).toHaveAttribute("poster","/bench/eink.webp");
});
test("companion game and flashcards keep their original entry points", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("/game.html");
  await expect(page.locator("#start-game-btn")).toBeVisible();
  await page.locator("#start-game-btn").click();
  await expect(page.locator("#how-to-play-modal")).toBeVisible();
  await page.goto("/prep.html");
  await expect(
    page.getByRole("heading", { name: "Liquide Interview Flashcards" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Show Answer" }).click();
  await expect(
    page.getByRole("button", { name: "Next", exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("archive, blog, new hardware projects and 404 are navigable at 320 pixels", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  for (const p of [
    "/blog.html",
    "/blog/2026-12-29-juke-repeat-suppression.html",
    "/projects/psllama.html",
    "/projects/juke.html",
    "/projects/bored.html",
    "/404.html",
  ]) {
    await page.goto(p);
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
