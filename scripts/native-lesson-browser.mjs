// Run the bundled native-language course examples against the actual browser workers.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { course, sample } from "../src/app/course.ts";
import { program } from "../src/app/programs.ts";
import { trace } from "../src/app/engine.ts";
import { languageTopics } from "../src/app/language-content.ts";
import { focusLessons } from "../src/app/language-focus-content.ts";
import { javaEntry } from "../src/app/java-entry.ts";
import { NATIVE_RUNTIME } from "../src/app/native-runtime.ts";
const origin = process.env.AG_TEST_ORIGIN || "http://127.0.0.1:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const arrayResults = new Set(["prefix", "bubble", "selection", "insertion", "stack", "queue"]);
const failures = [];
try {
  for (const language of [2, 3]) {
    const { name, prefix, script } = NATIVE_RUNTIME[language];
    const context = await browser.newContext();
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    await page.goto(origin);
    const cases = [
      ...languageTopics.map(t => ({ id: "foundation/" + t.id, source: t.code[name], expected: t.output })),
      ...focusLessons[name].map(t => ({ id: "focus/" + t.id, source: t.code, expected: t.output })),
      ...course.map(({ id }) => {
        const [a, t] = sample(id);
        return { id: "course/" + id, source: program(id, language, a, t), expected: trace(id, a, t).at(-1).result, reference: id };
      }),
    ];
    for (const c of cases) {
      try {
        const entry = language === 3 ? javaEntry(c.source) : {};
        const result = await page.evaluate(({ language, prefix, script, source, entry }) => new Promise((resolve, reject) => {
          const w = window.nativeLessonWorker || new Worker(prefix + script);
          const reset = () => { w.terminate(); delete window.nativeLessonWorker; };
          const timer = setTimeout(() => { reset(); reject(Error("worker timeout")); }, 110000);
          const finish = data => { clearTimeout(timer); if (!data.ok) reset(); resolve(data); };
          const run = () => w.postMessage(language === 2 ? { type: "run", source, stdin: "" } : { cmd: "run", source, input: "", platform: "posix", ...entry });
          w.onerror = e => { clearTimeout(timer); reset(); reject(Error(e.message || "worker error")); };
          w.onmessage = ({ data }) => {
            if (data.type === "progress") return;
            if (["ready", "initialized"].includes(data.type)) { window.nativeLessonWorker = w; run(); }
            else finish(data);
          };
          if (window.nativeLessonWorker) run();
          else w.postMessage(language === 2 ? { type: "load" } : { cmd: "init", baseUrl: location.origin + prefix + "teavm/", persistFiles: false });
        }), { language, prefix, script, source: c.source, entry });
        assert.equal(result.ok, true, result.stderr || result.error);
        const out = result.stdout.trim();
        if (c.reference) {
          const value = language === 3 ? JSON.parse(out) : arrayResults.has(c.reference) ? out ? out.split(/\s+/).map(Number) : [] : Number(out);
          assert.deepEqual(value, c.expected);
        } else {
          assert.equal(out, c.expected.trim());
        }
        console.log(name, c.id, "PASS");
      } catch (error) {
        failures.push(name + " " + c.id + ": " + String(error).split("\n    at ")[0]);
        console.error(failures.at(-1));
      }
    }
    await context.close();
  }
} finally { await browser.close(); }
assert.deepEqual(failures, []);
