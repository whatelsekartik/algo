// Reproduce Vercel preview protection using a local HTTP reverse proxy. The
// document establishes an HttpOnly session; every compiler asset requires it.
// The real browser (not a mock fetch) must attach the cookie to worker requests.
import assert from "node:assert/strict";
import { createServer, request } from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const upstream = new URL(process.env.AG_TEST_ORIGIN || "http://127.0.0.1:3000");
assert.equal(upstream.protocol, "http:");
assert.ok(["127.0.0.1", "localhost"].includes(upstream.hostname));
const cookie = "ag_preview_fixture=1";
const received = new Set();
const denied = [];
const proxy = createServer((req, res) => {
  const target = new URL(req.url, upstream);
  if (target.origin !== upstream.origin) {
    res.writeHead(400).end();
    return;
  }
  if (/^\/runtime\/(cpp|java)\//.test(target.pathname)) {
    if (!req.headers.cookie?.split(/;\s*/).includes(cookie)) {
      denied.push(target.pathname);
      res
        .writeHead(302, {
          location: "/__preview_login",
          "cache-control": "no-store",
        })
        .end();
      return;
    }
    received.add(target.pathname);
  }
  if (target.pathname === "/__preview_login") {
    res.writeHead(401).end("Sign in required");
    return;
  }
  const forward = request(
    target,
    {
      method: req.method,
      headers: { ...req.headers, host: upstream.host },
    },
    (reply) => {
      const headers = { ...reply.headers };
      if (target.pathname === "/") {
        headers["set-cookie"] = [
          ...(reply.headers["set-cookie"] || []),
          cookie + "; Path=/; HttpOnly; SameSite=Lax",
        ];
      }
      res.writeHead(reply.statusCode, headers);
      reply.pipe(res);
    },
  );
  forward.on("error", () => {
    if (!res.headersSent) res.writeHead(502);
    res.end();
  });
  req.pipe(forward);
});
await new Promise((resolve) => proxy.listen(0, "127.0.0.1", resolve));
try {
  const origin = "http://127.0.0.1:" + proxy.address().port;
  // Verify the fixture genuinely denies requests with no session cookie.
  const anonymous = await fetch(
    origin + "/runtime/cpp/0.3.0/runtime-manifest.v1.json",
    { redirect: "manual" },
  );
  assert.equal(anonymous.status, 302);
  denied.length = 0;
  const child = spawn(
    process.execPath,
    [fileURLToPath(new URL("./native-browser.mjs", import.meta.url))],
    { stdio: "inherit", env: { ...process.env, AG_TEST_ORIGIN: origin } },
  );
  const status = await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", resolve);
  });
  assert.equal(status, 0);
  assert.deepEqual(
    denied,
    [],
    "compiler asset requests omitted the session cookie",
  );
  for (const path of [
    "/runtime/cpp/0.3.0/runtime-manifest.v1.json",
    "/runtime/cpp/0.3.0/bin/clang.wasm.gz",
    "/runtime/java/0.1.0/teavm/compiler.wasm",
    "/runtime/java/0.1.0/teavm/runtime-classlib-teavm.bin",
  ])
    assert.ok(received.has(path), "Missing protected download: " + path);
  console.log(
    "Protected runtime regression passed:",
    received.size,
    "authenticated compiler asset paths; no denied requests.",
  );
} finally {
  await new Promise((resolve) => proxy.close(resolve));
}
