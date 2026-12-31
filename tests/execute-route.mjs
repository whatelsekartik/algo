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
    const stale = await POST(req({ language: "python", source: "print(1)" }));
    assert.equal(stale.status, 400);
    assert.match((await stale.json()).error, /runs locally/);
    assert.equal(
      (await POST(req({ language: "cpp", source: "int main(){}" }))).status,
      503,
    );
    process.env.JUDGE0_URL = "https://sandbox.example/";
    process.env.EXECUTION_PUBLIC_GUARD_CONFIGURED = "true";
    delete process.env.JUDGE0_AUTH_TOKEN;
    assert.deepEqual(await GET().json(), { configured: false });
    process.env.JUDGE0_AUTH_TOKEN = "secret";
    assert.deepEqual(await GET().json(), { configured: true });
    assert.equal(
      (
        await POST(
          req(
            { language: "cpp", source: "int main(){}" },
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
      (await POST(req({ language: "cpp", source: "x".repeat(41 * 1024) })))
        .status,
      400,
    );
    let calls = 0;
    globalThis.fetch = async (url, opts) => {
      assert.equal(new URL(url).origin, "https://sandbox.example");
      assert.equal(opts.headers["X-Auth-Token"], "secret");
      if (++calls === 1) {
        const payload = JSON.parse(opts.body);
        assert.equal(payload.language_id, 54);
        assert.equal(payload.enable_network, false);
        assert.equal(
          Buffer.from(payload.source_code, "base64").toString(),
          "int main(){}",
        );
        return Response.json({ token: "abc-123" });
      }
      return Response.json({
        status: { id: 3, description: "Accepted" },
        stdout: Buffer.from("1\n").toString("base64"),
      });
    };
    const response = await POST(
      req({ language: "cpp", source: "int main(){}" }),
    );
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.stdout, "1\n");
    assert.equal(data.success, true);
    assert.ok(!JSON.stringify(data).includes("secret"));
    assert.equal(
      (await POST(req({ language: "python", source: "print(1)" }))).status,
      400,
    );
    let submitted = false;
    globalThis.fetch = async (url, opts) => {
      if (!submitted) {
        submitted = true;
        const payload = JSON.parse(opts.body);
        assert.equal(payload.language_id, 62);
        assert.equal(payload.enable_network, false);
        assert.equal(Buffer.from(payload.stdin, "base64").toString(), "21");
        return Response.json({ token: "java-123" });
      }
      assert.match(String(url), /java-123/);
      return Response.json({
        status: { id: 3, description: "Accepted" },
        stdout: Buffer.from("42\n").toString("base64"),
      });
    };
    const java = await POST(
      req({ language: "java", source: "class Main {}", stdin: "21" }),
    );
    assert.equal((await java.json()).stdout, "42\n");
  } finally {
    globalThis.fetch = originalFetch;
    process.env = old;
  }
});
