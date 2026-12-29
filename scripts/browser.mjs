import {checkPatterns} from "./pattern-browser.mjs";
import assert from "node:assert/strict";
import { checkHomeCourses } from "./check-home-courses.mjs";
import { checkAppearance } from "./appearance.mjs";
import { chromium } from "playwright";
import packaged from "@sparticuz/chromium";
import { experiments } from "../src/app/studio/registry.ts";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
const url = "http://127.0.0.1:3248";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3248"],
  {
    env: { ...process.env, DATABASE_URL: "", JUDGE0_URL: "" },
    stdio: "inherit",
  },
);
let browser;
try {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(url)).ok) break;
    } catch {}
    await delay(500);
  }
  browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || (await packaged.executablePath()),
    args: packaged.args,
  });
  const page = await browser.newPage({
    viewport: { width: 1370, height: 930 },
  });
  const errors = [];
  page.on("pageerror", (e) => {
    console.error("Uncaught browser error", e.message);
    errors.push(e.message);
  });
  page.setDefaultTimeout(30000);
  const locator = (selector) => page.locator(selector).first();
  const wait = (selector) => locator(selector).waitFor();
  const click = (selector) => locator(selector).click();
  const title = (t) => click('[title="' + t + '"]');
  const go = async (route, selector) => {
    await page.evaluate((hash) => {
      location.hash = hash;
    }, route);
    await wait(selector);
  };
  const edit = async (text) => {
    await click(".cm-content");
    await page.keyboard.press("Control+a");
    await page.keyboard.insertText(text);
    await delay(200);
  };
  if(process.argv.includes("--patterns")) {await checkPatterns(page,url)} else if (process.argv.includes("--appearance")) {
    await checkAppearance(page, url);
  } else {
    await page.goto(url + "/#studio/dijkstra");
    await wait(".studio .output, [role=alert]");
    assert.deepEqual(
      await page.locator(".studio [role=alert]").allTextContents(),
      [],
    );
    await title("End");
    assert.equal(
      await locator(".deck input").inputValue(),
      await locator(".deck input").getAttribute("max"),
    );
    await title("Previous step");
    await title("Beginning");
    assert.equal(await locator(".deck input").inputValue(), "0");
    await title("Play");
    await page.waitForFunction(
      () => document.querySelector(".deck input").value !== "0",
    );
    await title("Pause");
    await page.getByLabel("Layout", { exact: true }).selectOption("grid");
    await click('button:has-text("+ Vertex")');
    await wait('[aria-label="Vertex 6"]');
    await click("button:has-text('Shuffle weights')");
    await wait(".studio .output");
    await wait('[aria-label="Vertex 6"]');
    await click('[aria-label="Vertex 6"]');
    await click("button:has-text('Delete 6')");
    await wait(".studio .output");
    await page.getByLabel("Weight", { exact: true }).fill("9");
    await click("button:has-text('Update edge')");
    await wait("button:has-text('0–1 (9)')");
    await wait(".studio .output");
    await click("button:has-text('Delete edge')");
    await wait("button:has-text('Add edge')");
    await click("button:has-text('Add edge')");
    await wait(".studio .output");
    console.log("Graph editing and transport passed");
    await go("lab/binary", ".labSplit .cm-content");
    await edit("function solve(a,t){\n  emit([42,8],0);\n  return 42;\n}");
    await click("button:has-text('Run code')");
    await wait(".transport .hot:has-text('42')");
    await wait(".cm-line.executing");
    assert.match(await locator(".output").innerText(), /42/);
    await edit("function solve(){return 91}");
    await click("button:has-text('Run code')");
    await wait(".transport, .panel:has-text('Output only')");
    await wait(".output:has-text('91')");
    assert.equal(await page.locator(".transport").count(), 0);
    await click("button:has-text('Back to reference')");
    console.log("Edited hooks and output-only run passed");
    await go("solve/sum", ".cm-content");
    await edit("function solve(a){return a.reduce((s,v)=>s+v,0)}");
    await click("button:has-text('Evaluate')");
    // Evaluation boots an isolated worker for each case. Observe the final
    // result and include its diagnostics on failure, even on slow CI runners.
    const evaluation = locator(
      'pre:has-text("passed"), pre:has-text("Execution error")',
    );
    await evaluation.waitFor({ timeout: 60000 });
    assert.match(await evaluation.innerText(), /12 \/ 12 passed/);
    await go("lesson/sum", 'textarea[placeholder="Write a note…"]');
    await title("Bookmark");
    await locator('textarea[placeholder="Write a note…"]').fill(
      "Check invariant",
    );
    await page.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("algoground-workspace") || "{}")[
          "note-sum"
        ] === "Check invariant",
    );
    await page.reload();
    await wait('textarea[placeholder="Write a note…"]');
    await page.waitForFunction(
      () =>
        document.querySelector('textarea[placeholder="Write a note…"]')
          ?.value === "Check invariant",
    );
    await title("Toggle theme");
    await wait(".app.light");
    await title("Toggle theme");
    await title("Search");
    await page.getByLabel("Search everything").fill("coin change");
    await page.keyboard.press("Enter");
    await wait(".studio .matrix");
    await title("End");
    await click('[aria-label="Inspect cell 0,6"]');
    assert.equal(await page.locator(".matrix .depends").count(), 6);
    await click('button:has-text("Save input")');
    await wait('button:has-text("Saved ✓")');
    console.log("Practice, persistence, theme, search and DP passed");
    await go("languages", ".language-article .cm-content");
    await click("button:has-text('Run example')");
    await wait('pre:has-text("Matches the reference")');
    await click(".language-picker button:has-text('Python')");
    await wait("textarea[aria-label='Standard input']");
    await click("button:has-text('Run example')");
    await wait('pre:has-text("not configured")');
    await click(".language-picker button:has-text('JavaScript')");
    assert.equal(await page.locator(".toolrail a").count(), 5);
    await title("Menu");
    await wait(".siteMenu[open]");
    await page.keyboard.press("Escape");
    await page.locator(".siteMenu").waitFor({ state: "hidden" });
    await title("Menu");
    await click('.menuTicket[href="#cheatsheets/bash.md"]');
    await wait(".sheetGrid .sheetBlock");
    assert.equal(await locator(".sheetBrowse").isVisible(), false);
    assert.equal(await page.locator(".sheetGrid .sheetBlock").count(), 62);
    assert.ok(!(await locator(".sheetGrid").innerText()).includes("bg-[#"));
    const filter = page.getByLabel("Search this sheet");
    await filter.fill("echo");
    await wait('.sheetSample:has-text("echo")');
    assert.ok((await locator(".sheetGrid .sheetBlock").count()) < 62);
    await filter.clear();
    await title("Star this sheet");
    await wait('[title="Remove star"]');
    await click(".sheetLeft .sheetExtras summary");
    await page
      .locator('.sheetLeft [aria-label="Warm-up exercise"]')
      .selectOption("stack");
    await click('.sheetLeft [aria-label="Step warm-up"]');
    await wait('.sheetLeft .warmup a[href="#lab/stack"]:has-text("Push 4")');
    const upstreamHref = await locator(".prep-upstream").getAttribute("href");
    assert.ok(
      upstreamHref.includes("github.com/rstacruz/cheatsheets/blob/") &&
        upstreamHref.includes("bf059536") &&
        upstreamHref.endsWith("/bash.md"),
      upstreamHref,
    );
    await go(
      "interview-questions/companies%2Famazon%2Famazon.md",
      ".prep-doc a:has-text('Amazon')",
    );
    await go("contest", ".ladder");
    await click("button:has-text('Platinum')");
    await wait(".ladder a[href='#studio/lca']");
    await go("concept-map", ".mapchain");
    await go("patterns/dfs", ".pattern-reading");
    await go("challenge/coins", ".challengeBrief");
    await wait(".studio .output");
    await edit("function solve(){return 0}");
    await click("button:has-text('Check 3 cases')");
    await wait('pre:has-text("Expected 2")');
    console.log("Language, reader, map, contest and challenge checks passed");
    for (const x of experiments) {
      await page.evaluate((hash) => {
        location.hash = hash;
      }, "studio/" + x.id);
      await page.waitForFunction(
        (name) =>
          document.querySelector(".studio h1")?.textContent === name &&
          !!document.querySelector(".studio .output, .studio [role=alert]"),
        x.name,
      );
      const message = await page
        .locator(".studio [role=alert]")
        .allTextContents();
      assert.deepEqual(message, [], x.id + " " + message);
      await title("End");
      assert.equal(
        (await locator(".studio .output").textContent()).split("　").at(-1),
        JSON.stringify(x.examples[0].expected),
        x.id,
      );
    }
    console.log(
      experiments.length,
      "studio routes rendered with expected final output",
    );
    for (const w of [390, 820]) {
      await page.setViewportSize({ width: w, height: 850 });
      for (const [path, selector] of [
        ["home", ".hero"],
        ["learn", ".inside"],
        ["algorithms", ".featured"],
        ["studio/avl", ".studio .network"],
        ["studio/coins", ".studio .matrix"],
        ["cheatsheets/bash.md", ".sheetGrid .sheetBlock"],
        ["practice", ".challengeGroup"],
        ["me", ".revision-panel"],
        ["sorting/radix", ".sorting-panel"],
        ["lab/binary", ".labSplit .cm-content"],
      ]) {
        await go(path, selector);
        if (path === "home") await checkHomeCourses(page);
        if (path.startsWith("cheatsheets") && w === 390) {
          await click(".sheetBrowse");
          await wait(".sheetMain dialog[open] .sheetShelf");
          await title("Close library");
          await title("Menu");
          await wait(".menuRoutes");
          await title("Close menu");
        }
        await delay(100);
        const outside = await page.evaluate(() =>
          [
            ...document.querySelectorAll(
              "main > div, .labSplit > section, .readhero",
            ),
          ]
            .filter(
              (e) => e.getBoundingClientRect().right > window.innerWidth + 2,
            )
            .map((e) => e.className),
        );
        assert.deepEqual(outside, [], w + "px · " + path + " " + outside);
      }
    }
    console.log("Mobile and tablet route checks passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.kill();
}
