import { javaEntry } from "./java-entry.ts";
import { NATIVE_RUNTIME, type NativeLanguage } from "./native-runtime.ts";

type Result = { stdout: string; stderr: string; truncated: boolean };
type Payload = {
  type?: string;
  ok?: boolean;
  error?: string;
  stdout?: string;
  stderr?: string;
  stage?: string;
};
type Runtime = {
  worker: Worker;
  ready: Promise<void>;
  running: boolean;
  idle?: ReturnType<typeof setTimeout>;
};
const runtimes = new Map<NativeLanguage, Runtime>();
const LOAD_MS = 90_000;
const RUN_MS = 30_000;
function dispose(lang: NativeLanguage, runtime: Runtime) {
  clearTimeout(runtime.idle);
  runtime.worker.terminate();
  if (runtimes.get(lang) === runtime) runtimes.delete(lang);
}
function expire(lang: NativeLanguage, runtime: Runtime) {
  clearTimeout(runtime.idle);
  runtime.idle = setTimeout(() => {
    if (!runtime.running) dispose(lang, runtime);
  }, 120_000);
}
function exchange(
  worker: Worker,
  message: object,
  timeout: number,
  label: string,
  loading: boolean,
): Promise<Payload> {
  return new Promise((resolve, reject) => {
    const done = () => {
      clearTimeout(timer);
      worker.onmessage = worker.onerror = worker.onmessageerror = null;
    };
    const fail = (error: string) => {
      done();
      reject(Error(error));
    };
    const timer = setTimeout(
      () => fail(label + " timed out. Retry, or check for an infinite loop."),
      timeout,
    );
    worker.onerror = () =>
      fail(label + " worker failed. Retry or use a current browser.");
    worker.onmessageerror = () =>
      fail(label + " returned an invalid worker response.");
    worker.onmessage = ({ data }: MessageEvent<Payload>) => {
      if (data.type === "progress") return;
      if (loading && (data.type === "ready" || data.type === "initialized")) {
        done();
        resolve(data);
      } else if (
        loading &&
        (data.type === "load-error" || data.type === "init-error")
      ) {
        fail(
          label + ": " + String(data.error || "could not load").slice(0, 4000),
        );
      } else if (!loading && data.type === "result") {
        done();
        resolve(data);
      }
    };
    try {
      worker.postMessage(message);
    } catch (e) {
      fail(String(e));
    }
  });
}
function ensure(lang: NativeLanguage): Runtime {
  const existing = runtimes.get(lang);
  if (existing) return existing;
  if (typeof Worker === "undefined")
    throw Error("Web Workers are unavailable in this browser.");
  const { name, prefix, script } = NATIVE_RUNTIME[lang];
  const worker = new Worker(prefix + script);
  const runtime: Runtime = { worker, ready: Promise.resolve(), running: false };
  runtimes.set(lang, runtime);
  runtime.ready = exchange(
    worker,
    lang === 2
      ? { type: "load" }
      : {
          cmd: "init",
          baseUrl: new URL(prefix + "teavm/", globalThis.location.origin).href,
          persistFiles: false,
        },
    LOAD_MS,
    name + " runtime",
    true,
  )
    .then(() => {
      expire(lang, runtime);
    })
    .catch((error) => {
      dispose(lang, runtime);
      throw error;
    });
  return runtime;
}
export async function preloadNative(lang: NativeLanguage) {
  await ensure(lang).ready;
}
export async function executeNative(
  lang: NativeLanguage,
  source: string,
  stdin = "",
): Promise<Result> {
  const bytes = new TextEncoder();
  if (!source.trim() || bytes.encode(source).length > 40 * 1024)
    throw Error("Keep source between 1 and 40 KiB.");
  if (bytes.encode(stdin).length > 8 * 1024)
    throw Error("Keep standard input under 8 KiB.");
  const entry = lang === 3 ? javaEntry(source) : null;
  const runtime = ensure(lang);
  if (runtime.running)
    throw Error(NATIVE_RUNTIME[lang].name + " is already running a program.");
  runtime.running = true;
  clearTimeout(runtime.idle);
  try {
    await runtime.ready;
    clearTimeout(runtime.idle);
    const data = await exchange(
      runtime.worker,
      lang === 2
        ? { type: "run", source, stdin }
        : {
            cmd: "run",
            source,
            input: stdin,
            ...entry,
            platform: "posix",
          },
      RUN_MS,
      NATIVE_RUNTIME[lang].name + " execution",
      false,
    );
    const stdout = String(data.stdout || "").slice(0, 64 * 1024);
    const stderr = String(data.stderr || "").slice(0, 16 * 1024);
    if (!data.ok) {
      const detail = stderr || data.error || "Program failed.";
      // Keep compiler diagnostics, but do not expose internal WASM stacks as
      // if they were source-code errors. Runtime traps are not verdicts.
      const message = detail.split(/\n\s+at /)[0].slice(0, 4000);
      if (
        lang === 3 &&
        /dereferencing a null pointer|unreachable|memory access out of bounds/i.test(
          message,
        )
      ) {
        const cloneHint = /\.clone\s*\(/.test(source)
          ? " For arrays, use java.util.Arrays.copyOf(array, array.length) instead of array.clone(); this browser compiler has a known clone() issue."
          : "";
        if (data.stage !== "run")
          throw Error(
            "Java compiler error: the browser compiler trapped while compiling or generating WebAssembly. The program did not run. Check the entry point or unsupported Java features, then retry. (" +
              message.split("\n")[0] +
              ")" + cloneHint,
          );
        throw Error("Java execution trap: " + message + ". Check for invalid references or unsupported Java features." + cloneHint);
      }
      throw Error(message);
    }
    return {
      stdout,
      stderr,
      truncated:
        stdout.length < (data.stdout?.length || 0) ||
        stderr.length < (data.stderr?.length || 0),
    };
  } catch (error) {
    // A timeout or failed program must never leave a damaged interpreter alive.
    dispose(lang, runtime);
    throw error;
  } finally {
    runtime.running = false;
    if (runtimes.get(lang) === runtime) expire(lang, runtime);
  }
}
