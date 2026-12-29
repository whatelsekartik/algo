import assert from "node:assert/strict";
import { courses } from "../src/app/courses/catalog.ts";
import { pathTo } from "../src/app/courses/progress.ts";

export async function checkHomeCourses(page) {
  const home = page.locator(".home-courses");
  await home.waitFor();
  assert.equal(await page.locator('main a[href^="#path/"]').count(), 0);
  assert.deepEqual(
    await home.locator("li a").evaluateAll((links) => links.map((a) => a.hash)),
    courses.map(pathTo),
  );
  assert.deepEqual(
    await home.locator("li b").allTextContents(),
    courses.map((c) => c.title),
  );
  assert.equal(
    await home.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    true,
  );
  const width = page.viewportSize().width;
  if (width < 1024) {
    const edge = await home
      .locator("li a")
      .first()
      .evaluate((a) => a.getBoundingClientRect().right);
    const shortcuts = await page
      .locator('form[aria-label="Floating shortcuts"] [title="Search"]')
      .boundingBox();
    assert.ok(edge <= shortcuts.x, "Shortcut column covers course links");
  }
  const current = home.locator(".hc-current");
  if (await current.count()) {
    assert.equal(
      await page.locator(".heroText .primary").getAttribute("href"),
      await current.getAttribute("href"),
    );
  }
  const last = courses.at(-1);
  await home.locator("li a").last().click();
  await page.getByRole("heading", { name: last.title, exact: true }).waitFor();
  await page.evaluate(() => {
    location.hash = "home";
  });
  await home.waitFor();
}
