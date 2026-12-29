import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GET } from "../src/app/api/cheatsheets/route.ts";
import {
  catalog,
  categories,
  filterSheets,
  localPath,
  originalSlugs,
  sheetsBySlug,
  sheetLink,
  topSlugs,
} from "../src/app/sheet-catalog.ts";
import { cheatsheets } from "../src/app/cheatsheets-data.ts";
import { externalCheatsheets } from "../src/app/cheatsheets-external-data.ts";
import { splitSheet } from "../src/app/sheet-model.ts";

test("every slug has one internal destination and the correct source", () => {
  const unique = new Set(
    [...cheatsheets, ...externalCheatsheets]
      .map((s) => s.slug)
      .concat([...originalSlugs]),
  );
  assert.equal(catalog.length, unique.size);
  assert.equal(
    new Set(catalog.map((s) => sheetLink(s.slug))).size,
    unique.size,
  );
  for (const s of catalog) {
    assert.ok(unique.has(s.slug));
    assert.ok(categories.includes(s.category));
    assert.equal(
      decodeURIComponent(sheetLink(s.slug).split("/")[1]),
      s.slug + ".md",
    );
    if (!s.live)
      assert.ok(
        splitSheet(readFileSync("public/" + localPath(s.slug), "utf8")).length >
          0,
      );
  }
  for (const s of externalCheatsheets) {
    const entry = sheetsBySlug.get(s.slug);
    assert.equal(entry.live || entry.alternate, s.url);
    assert.match(s.url, /^https:\/\/devhints\.io\/[a-z0-9_.@-]+$/);
  }
});
test("Top 100 contains 100 distinct local bodies in catalog order and a license", async () => {
  const pack = await (await GET()).json();
  assert.equal(new Set(topSlugs).size, 100);
  assert.equal(Object.keys(pack.sheets).length, 100);
  assert.deepEqual(
    catalog.slice(0, 100).map((s) => s.slug),
    topSlugs,
  );
  for (const id of topSlugs) {
    assert.equal(
      pack.sheets[id],
      readFileSync("public/" + localPath(id), "utf8"),
    );
    assert.ok(splitSheet(pack.sheets[id]).length);
  }
  assert.equal(
    pack.license,
    readFileSync("public/cheatsheets/LICENSE", "utf8"),
  );
});
test("search covers later pages, multiword queries, category, live entries and stars", () => {
  assert.equal(filterSheets("", "", null).length, catalog.length);
  assert.equal(filterSheets("git", "", null)[0].slug, "git");
  assert.equal(filterSheets("C++", "", null)[0].slug, "cpp");
  assert.equal(filterSheets("zUsTand", "", null)[0].slug, "zustand");
  assert.deepEqual(
    filterSheets("body fastapi", "Python", ["fastapi-request-body", "git"]).map(
      (s) => s.slug,
    ),
    ["fastapi-request-body"],
  );
  assert.equal(filterSheets("git", "", []).length, 0);
});
test("concurrent opens and repeat visits share one pack fetch", async (t) => {
  const { loadSheet, preloadTopSheets } =
    await import("../src/app/sheet-loader.ts");
  const requests = t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, "/api/cheatsheets");
    return GET();
  });
  const signal = new AbortController().signal;
  await Promise.all([
    preloadTopSheets(),
    ...topSlugs.map((id) => loadSheet(id, signal)),
  ]);
  assert.match(await loadSheet("git", signal), /git status/);
  assert.equal(requests.mock.callCount(), 1);
  await assert.rejects(loadSheet("zustand", signal));
  await assert.rejects(loadSheet("../config", signal));
  assert.equal(requests.mock.callCount(), 1);
});
test("an invalid pack falls back to the individual file and permits retry", async (t) => {
  const { loadSheet } = await import("../src/app/sheet-loader.ts?retry");
  let count = 0;
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url === "/api/cheatsheets")
      return ++count === 1 ? Response.json({ sheets: {} }) : GET();
    assert.equal(url, "/study-sheets/java.md");
    return new Response("individual");
  });
  const signal = new AbortController().signal;
  assert.equal(await loadSheet("java", signal), "individual");
  assert.match(await loadSheet("java", signal), /Scanner/);
  assert.equal(count, 2);
});
