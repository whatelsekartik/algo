import { chromium } from "playwright";
import assert from "node:assert/strict";
const origin = process.env.AG_TEST_ORIGIN ?? "http://127.0.0.1:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage();
  // Prove no CDN fetch or Judge0 submission is needed by the Python editor.
  const externalRequests = [];
  const judgePosts = [];
  await page.route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.pathname === "/api/execute" && req.method() === "POST")
      judgePosts.push(req.url());
    if (url.origin !== origin && ["http:", "https:"].includes(url.protocol)) {
      externalRequests.push(url.href);
      return route.abort();
    }
    return route.continue();
  });
  await page.goto(origin + "/#hundred/1");
  await page.getByLabel("Programming language").selectOption("Python");
  await page
    .getByText("Python ready · runs in your browser")
    .waitFor({ timeout: 75000 });
  await page.locator(".cm-content").first().click();
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText(
    "def solve(a,t):\n    for i,x in enumerate(a):\n        for j in range(i+1,len(a)):\n            if x+a[j]==t:\n                return [i,j]",
  );
  await page.getByText("Check solution", { exact: true }).click();
  await page.getByText(/All cases passed/).waitFor({ timeout: 15000 });
  await page.getByText("Run input", { exact: true }).click();
  await page.getByText("Returned [0,1]", { exact: true }).waitFor();
  assert.deepEqual(judgePosts, []);
  console.log(
    "Python browser check and custom input passed; external requests blocked:",
    externalRequests.length,
  );
} finally {
  await browser.close();
}
