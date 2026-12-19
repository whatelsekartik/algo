import variant from "@jitl/quickjs-singlefile-browser-release-sync";
import {
  newQuickJSWASMModuleFromVariant,
  shouldInterruptAfterDeadline,
} from "quickjs-emscripten-core";
const modulePromise = newQuickJSWASMModuleFromVariant(variant);
export async function execute(code: string, a: number[], t: number) {
  const vm = await modulePromise;
  const value = vm.evalCode(
    `(()=>{
 let log='',events=[];
 const console={log:(...xs)=>{log=(log+xs.join(' ')+'\\n').slice(0,3000)}};
 function emit(values,...active){if(events.length<250) events.push([values.slice(0,16),active.slice(0,16)])}
 const result=(()=>{${code}\n;return solve(${JSON.stringify(a)},${t})})();
 return JSON.stringify({log,result,events}).slice(0,80000);
 })()`,
    {
      memoryLimitBytes: 12 * 1024 * 1024,
      maxStackSizeBytes: 256 * 1024,
      shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 350),
    },
  );
  if (typeof value !== "string" || value.length >= 80000)
    throw Error("Output too large");
  return JSON.parse(value) as {
    result: unknown;
    log: string;
    events: [number[], number[]][];
  };
}
self.onmessage = async (event: MessageEvent<[string, number[], number]>) => {
  try {
    self.postMessage({ result: await execute(...event.data) });
  } catch (err) {
    const text = String((err as Error)?.message || err);
    self.postMessage({
      error: text.includes("interrupted")
        ? "Time limit reached. Check whether the loop terminates."
        : text.slice(0, 500),
    });
  }
};
