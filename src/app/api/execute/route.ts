import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

// Default IDs in an unmodified Judge0 CE installation. Verify these match the
// isolated service before enabling it; never accept a language ID from a client.
const languageIds = { cpp: 54, java: 62 } as const;
type Language = keyof typeof languageIds;
const MAX_BODY = 56 * 1024;
const MAX_SOURCE = 40 * 1024;
const MAX_STDIN = 8 * 1024;
const MAX_UPSTREAM = 128 * 1024;
const OUTPUT_LIMIT = 10000;

// This is only a per-instance backstop, NOT a distributed production limiter.
let windowStarted = 0;
let submissions = 0;
function allowSubmission() {
  const now = Date.now();
  if (now - windowStarted >= 60_000) {
    windowStarted = now;
    submissions = 0;
  }
  if (submissions >= 15) return false;
  submissions++;
  return true;
}
async function readLimited(
  stream: ReadableStream<Uint8Array> | null,
  limit: number,
): Promise<string> {
  if (!stream) return "";
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new Error("body too large");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks).toString("utf8");
}
function output(value: unknown): string {
  if (typeof value !== "string") return "";
  const decoded = Buffer.from(value, "base64").toString("utf8");
  return decoded.length > OUTPUT_LIMIT
    ? decoded.slice(0, OUTPUT_LIMIT) + "\n[output truncated]"
    : decoded;
}
function config(): { base: URL; token: string } | null {
  if (
    process.env.EXECUTION_PUBLIC_GUARD_CONFIGURED !== "true" ||
    !process.env.JUDGE0_URL ||
    !process.env.JUDGE0_AUTH_TOKEN?.trim()
  )
    return null;
  try {
    const base = new URL(process.env.JUDGE0_URL);
    if (
      base.protocol !== "https:" ||
      base.username ||
      base.password ||
      base.search ||
      base.hash
    )
      return null;
    if (!base.pathname.endsWith("/")) base.pathname += "/";
    return { base, token: process.env.JUDGE0_AUTH_TOKEN || "" };
  } catch {
    return null;
  }
}
function failure(message: string, status: number) {
  return Response.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export function GET() {
  return Response.json(
    { configured: !!config() },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}

export async function POST(req: NextRequest) {
  // The endpoint is for this site's browser UI, not arbitrary cross-site forms.
  const origin = req.headers.get("origin");
  if (!origin || origin !== (process.env.APP_ORIGIN || req.nextUrl.origin))
    return failure("Invalid request origin.", 403);
  if (
    !req.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  )
    return failure("JSON required.", 415);
  if (Number(req.headers.get("content-length") || 0) > MAX_BODY)
    return failure("Request too large.", 413);
  let request: unknown;
  try {
    request = JSON.parse(await readLimited(req.body, MAX_BODY));
  } catch {
    return failure("Invalid or oversized request.", 400);
  }
  if (!request || typeof request !== "object")
    return failure("Invalid request.", 400);
  const { language, source, stdin } = request as Record<string, unknown>;
  if (language === "python" || language === "javascript")
    return failure(
      "This language runs locally. Reload AlgoGround to use the browser runtime.",
      400,
    );
  if (
    typeof language !== "string" ||
    !Object.hasOwn(languageIds, language) ||
    typeof source !== "string" ||
    !source.trim() ||
    Buffer.byteLength(source) > MAX_SOURCE ||
    (stdin !== undefined &&
      (typeof stdin !== "string" || Buffer.byteLength(stdin) > MAX_STDIN))
  )
    return failure("Invalid language, code, or input size.", 400);
  const service = config();
  if (!service)
    return failure(
      "Optional remote execution is not configured. Use the browser-local editor.",
      503,
    );
  if (!allowSubmission())
    return failure("Execution is busy. Please try again later.", 429);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (service.token) headers["X-Auth-Token"] = service.token;
  async function requestService(path: string, init: RequestInit = {}) {
    const response = await fetch(new URL(path, service!.base), {
      ...init,
      headers,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("sandbox unavailable");
    return JSON.parse(await readLimited(response.body, MAX_UPSTREAM));
  }
  try {
    const submitted = await requestService(
      "submissions?base64_encoded=true&wait=false",
      {
        method: "POST",
        body: JSON.stringify({
          source_code: Buffer.from(source).toString("base64"),
          stdin: Buffer.from(typeof stdin === "string" ? stdin : "").toString(
            "base64",
          ),
          language_id: languageIds[language as Language],
          cpu_time_limit: 2,
          wall_time_limit: 5,
          memory_limit: 262144,
          max_file_size: 64,
          enable_network: false,
        }),
      },
    );
    const token = submitted?.token;
    if (typeof token !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(token))
      throw new Error("invalid token");
    const deadline = Date.now() + 18_000;
    while (Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const result = await requestService(
        `submissions/${encodeURIComponent(token)}?base64_encoded=true&fields=status,stdout,stderr,compile_output,message`,
      );
      const id = result?.status?.id;
      if (!Number.isInteger(id)) throw new Error("invalid status");
      if (id <= 2) continue;
      return Response.json(
        {
          status:
            typeof result.status.description === "string"
              ? result.status.description.slice(0, 100)
              : "Finished",
          success: id === 3,
          stdout: output(result.stdout),
          stderr: output(result.stderr),
          compileOutput: output(result.compile_output),
          message: output(result.message),
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    return failure("Execution took too long. Try a smaller program.", 504);
  } catch {
    // Never echo service URLs, tokens, or internal errors to the browser.
    return failure(
      "The isolated execution service is unavailable. Try again later.",
      502,
    );
  }
}
