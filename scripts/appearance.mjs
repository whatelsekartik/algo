import assert from "node:assert/strict";

// Run against the production bundle with both Motion preferences. Verify
// actual visibility and position, not just whether the links exist in the DOM.
export async function checkAppearance(page, url) {
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text().slice(0, 600));
  });
  const scroll = async (y) => {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForFunction((top) => Math.abs(window.scrollY - top) < 2, y);
  };
  const visible = async (show) => {
    await page.waitForFunction((show) => {
      const bar = document.querySelector("form .fixed");
      if (!bar) return false;
      const { opacity } = getComputedStyle(bar);
      return show
        ? opacity === "1" && Math.abs(bar.getBoundingClientRect().top - 40) < 1
        : opacity === "0";
    }, show);
  };
  for (const reducedMotion of ["no-preference", "reduce"]) {
    await page.emulateMedia({ reducedMotion });
    await page.goto(url + "/floating-navbar");
    await visible(false);
    await scroll(570);
    await page.waitForFunction(
      () =>
        document.querySelector("form .fixed").getBoundingClientRect().height >
        0,
    );
    await scroll(340);
    await visible(true);
    const login = page.getByRole("button", { name: "Login", exact: true });
    const theme = () =>
      login.evaluate((el) => getComputedStyle(el).backgroundColor);
    const dark = await theme();
    await page.getByRole("button", { name: "Light mode" }).click();
    await page.getByRole("button", { name: "Dark mode" }).waitFor();
    await page.waitForFunction(
      (color) =>
        getComputedStyle(document.querySelector("form button"))
          .backgroundColor !== color,
      dark,
    );
    await scroll(510);
    await visible(false);
    await scroll(280);
    await visible(true);
    await scroll(0);
    await visible(false);
    console.log(
      "Floating navbar, scroll direction and theme switch passed",
      reducedMotion,
    );
  }
  await page.setViewportSize({ width: 390, height: 760 });
  await page.goto(url + "/floating-navbar");
  await visible(false);
  await scroll(560);
  await page.waitForFunction(
    () =>
      document.querySelector("form .fixed").getBoundingClientRect().height > 0,
  );
  await scroll(330);
  await visible(true);
  assert.equal(await page.locator("form a svg:visible").count(), 3);
  await page.getByRole("button", { name: "Login", exact: true }).click();
  await page.locator(".revision-panel").waitFor();
  await page.goto(url + "/");
  await page.locator(".hero .demo").waitFor();
  assert.equal(await page.locator(".cubeField canvas").count(), 0);
  await page.setViewportSize({ width: 1080, height: 720 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator(".cubeField canvas").waitFor({ state: "attached" });
  await page.waitForFunction(
    () => document.querySelector(".cubeField canvas")?.width >= 1000,
  );
  await page.mouse.move(520, 460);
  await page.getByRole("button", { name: "Pause cube animation" }).click();
  await page.getByRole("button", { name: "Resume cube animation" }).waitFor();
  await page.getByRole("button", { name: "Resume cube animation" }).click();
  await page.getByTitle("Toggle theme").click();
  await page.locator(".app.light").waitFor();
  await page.getByTitle("Toggle theme").click();
  await page.locator(".app:not(.light)").waitFor();
  await page
    .getByRole("link", { name: "Concept Map", exact: true })
    .first()
    .click();
  await page.locator(".mapchain").waitFor();
  assert.equal(await page.locator(".cubeField canvas").count(), 0);
  assert.deepEqual(errors, []);
  console.log("Mobile navbar, Login, reduced motion, WebGL and cleanup passed");
}
