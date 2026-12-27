import variant from "@jitl/quickjs-singlefile-browser-release-sync";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import { executionBudget } from "./studio/budget";
import { sandboxSource, readRun } from "./studio/sandbox";
const modulePromise = newQuickJSWASMModuleFromVariant(variant);
export async function execute(
  code: string,
  a: unknown,
  t: number,
  script = false,
) {
  const vm = await modulePromise;
  const value = vm.evalCode(sandboxSource(code, a, t, script), {
    memoryLimitBytes: 12 * 1024 * 1024,
    maxStackSizeBytes: 256 * 1024,
    shouldInterrupt: executionBudget(),
  });
  return readRun(value);
}
self.onmessage = async (
  event: MessageEvent<[string, unknown, number, boolean]>,
) => {
  try {
    self.postMessage({ result: await execute(...event.data) });
  } catch (err) {
    const text = String((err as Error)?.message || err);
    self.postMessage({
      error: text.includes("interrupted")
        ? "Execution limit reached. Check whether the loop terminates."
        : text.slice(0, 500),
    });
  }
};
