import { chromium } from "playwright";
import assert from "node:assert/strict";
import bank from "../src/app/hundred/details.json" with { type: "json" };
const origin = process.env.AG_TEST_ORIGIN ?? "http://127.0.0.1:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1360, height: 860 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(origin + "/#hundred");
  await page.locator(".ag-row").first().waitFor();
  assert.equal(await page.locator(".ag-row").count(), 100);

  await page.getByText("Start mixed round", { exact: false }).click();
  await page.getByText(/0\/3 passed/).waitFor();
  await page.goto(origin + "/#hundred");
  await page.getByLabel("Find a problem").fill("Two Sum");
  assert.equal(await page.locator(".ag-row").count(), 2);
  await page.getByLabel("Bookmark Two Sum", { exact: true }).click();
  await page.locator(".ag-row a").first().click();
  await page.locator(".cm-content").first().click();
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText(bank[1].solution);
  await page.getByText("Check solution", { exact: true }).click();
  await page
    .waitForFunction(
      () =>
        document
          .querySelector(".ag-solve pre[role=status]")
          ?.textContent.includes("passed"),
      null,
      { timeout: 12000 },
    )
    .catch(async () =>
      console.log(await page.locator(".ag-solve pre[role=status]").innerText()),
    );
  assert.match(
    await page.locator(".ag-solve pre[role=status]").innerText(),
    /passed/,
  );
  await page.locator(".ag100 textarea").fill("test note");
  await page.waitForTimeout(600);
  await page.reload();
  await page.locator(".ag100 textarea").waitFor();
  assert.equal(await page.locator(".ag100 textarea").inputValue(), "test note");
  await page.getByText("Run input", { exact: true }).click();
  await page.getByText("Returned [0,1]", { exact: true }).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [hash, sel] of [
    ["hundred/1", ".ag-solve"],
    ["hundred/saved", ".ag-row"],
    ["courses/range-shift", ".cr-title"],
    ["courses/pressure-test", ".cr-title"],
    ["home", ".ag-shelf"],
  ]) {
    await page.goto(origin + "/#" + hash);
    await page.locator(sel).first().waitFor();
    await page.waitForTimeout(350);
    console.log(
      hash,
      await page.evaluate(() => [
        document.body.scrollWidth,
        document.querySelector("h1")?.innerText,
      ]),
    );
    if (hash === "home") {
      await page.locator(".ag-shelf").scrollIntoViewIfNeeded();
      assert.equal(await page.locator(".ag-shelf a").count(), 10);
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
