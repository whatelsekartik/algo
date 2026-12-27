import { test } from "node:test";
import assert from "node:assert/strict";
import { GET, POST } from "../src/app/api/execute/route.ts";
function req(body, origin = "https://app.example") {
  const r = new Request("https://app.example/api/execute", {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify(body),
  });
  r.nextUrl = new URL(r.url);
  return r;
}
test("remote execution fails closed and validates requests, without exposing credentials", async () => {
  const originalFetch = globalThis.fetch,
    old = { ...process.env };
  try {
    delete process.env.APP_ORIGIN;
    delete process.env.JUDGE0_URL;
    delete process.env.EXECUTION_PUBLIC_GUARD_CONFIGURED;
    assert.deepEqual(await GET().json(), { configured: false });
    assert.equal(
      (await POST(req({ language: "python", source: "print(1)" }))).status,
      503,
    );
    process.env.JUDGE0_URL = "https://sandbox.example/";
    process.env.JUDGE0_AUTH_TOKEN = "secret";
    process.env.EXECUTION_PUBLIC_GUARD_CONFIGURED = "true";
    assert.deepEqual(await GET().json(), { configured: true });
    assert.equal(
      (
        await POST(
          req(
            { language: "python", source: "print(1)" },
            "https://attacker.example",
          ),
        )
      ).status,
      403,
    );
    assert.equal(
      (await POST(req({ language: "other", source: "print(1)" }))).status,
      400,
    );
    assert.equal(
      (await POST(req({ language: "python", source: "x".repeat(41 * 1024) })))
        .status,
      400,
    );
    let calls = 0;
    globalThis.fetch = async (url, opts) => {
      assert.equal(new URL(url).origin, "https://sandbox.example");
      assert.equal(opts.headers["X-Auth-Token"], "secret");
      if (++calls === 1) {
        const payload = JSON.parse(opts.body);
        assert.equal(payload.language_id, 71);
        assert.equal(payload.enable_network, false);
        assert.equal(
          Buffer.from(payload.source_code, "base64").toString(),
          "print(1)",
        );
        return Response.json({ token: "abc-123" });
      }
      return Response.json({
        status: { id: 3, description: "Accepted" },
        stdout: Buffer.from("1\n").toString("base64"),
      });
    };
    const response = await POST(
      req({ language: "python", source: "print(1)" }),
    );
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.stdout, "1\n");
    assert.equal(data.success, true);
    assert.ok(!JSON.stringify(data).includes("secret"));
  } finally {
    globalThis.fetch = originalFetch;
    process.env = old;
  }
});
