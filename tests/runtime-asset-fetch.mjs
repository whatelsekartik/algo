import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
const source = readFileSync(
  new URL("../src/runtime/asset-fetch.js", import.meta.url),
  "utf8",
);

function fixture() {
  const calls = [];
  const origin = "https://preview.example";
  const self = {
    location: new URL(origin + "/runtime/cpp/0.3.0/cpp.worker.js"),
    fetch: async (url, init) => {
      calls.push({ url: url.href, init });
      return new Response("asset");
    },
  };
  runInNewContext(source, { self, URL, Request, Set, Error });
  self.installRuntimeAssetFetch(new URL("./", self.location.href), [
    "runtime-manifest.v1.json",
    "bin/clang.wasm.gz",
  ]);
  return { self, calls, origin };
}
test("preview asset downloads use the existing same-origin session even when vendor omits credentials", async () => {
  const { self, calls } = fixture();
  await self.fetch("runtime-manifest.v1.json", {
    credentials: "omit",
    redirect: "follow",
    cache: "no-store",
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.credentials, "same-origin");
  assert.equal(calls[0].init.redirect, "error");
  assert.equal(calls[0].init.mode, "same-origin");
  assert.equal(calls[0].init.cache, "no-store");
  assert.equal(calls[0].init.method, "GET");
});
test("preview credentials cannot be used for unlisted URLs, query strings, other origins or non-GET", async () => {
  const { self, calls, origin } = fixture();
  for (const [url, init] of [
    ["https://external.example/runtime-manifest.v1.json", {}],
    [origin + "/api/work", {}],
    ["runtime-manifest.v1.json?source=secret", {}],
    ["bin/clang.wasm.gz", { method: "POST" }],
    ["../../private", {}],
  ])
    await assert.rejects(self.fetch(url, init), /Network and host files/);
  assert.equal(calls.length, 0);
});
