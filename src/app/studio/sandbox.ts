import { validateSteps } from "./events.ts";
export type Run = ReturnType<typeof readRun>;
export function readRun(raw: unknown) {
  if (typeof raw !== "string" || raw.length >= 400000)
    throw Error("Output or trace too large. Use a smaller input.");
  const data = JSON.parse(raw);
  if (!data || typeof data.log !== "string" || data.log.length > 3000)
    throw Error("Invalid output");
  return {
    log: data.log as string,
    result: data.result as unknown,
    events: validateSteps(data.events),
    truncated: Boolean(data.truncated),
  };
}
// Only compiled inside QuickJS. Count source lines relative to the worker wrapper.
export function sandboxSource(
  code: string,
  input: unknown,
  target = 0,
  script = false,
) {
  if (code.length > 40000) throw Error("Source limit is 40,000 characters.");
  const prelude = String.raw`(()=>{
 let log="",events=[],used=0,truncated=false;
 const console={log:(...xs)=>{log=(log+xs.join(" ")+"\n").slice(0,3000)}};
 function trace(type,message,patch={},line=0,cell){
   if(truncated)return;
   const stack=new Error().stack.split("\n");
   const caller=stack[stack[1]?.includes("at emit (")?2:1]||"";
   const source=Math.max(0,Number(caller.match(/:(\d+)(?::\d+)?\)?$/)?.[1]||0)-OFFSET);
   const json=JSON.stringify({type,message,patch,line,source,cell});
   used+=json.length+1;
   if(events.length>=1600||used>320000){truncated=true;return}
   events.push(JSON.parse(json));
 }
 function emit(values,...active){
   const options=typeof active[0]==="object"?active.shift():{};
   trace(options.type||"visit",options.message||"Inspect "+active.join(", "),{values,active,vars:options.vars||{},fixed:options.fixed||[]},options.line||0)
 }
 const result=(()=>{
`;
  const offset = prelude.split("\n").length - 1;
  return (
    prelude.replace("OFFSET", String(offset)) +
    code +
    "\n;" +
    (script
      ? ""
      : "return solve(" +
        JSON.stringify(input) +
        "," +
        JSON.stringify(target) +
        ")") +
    "\n})();return JSON.stringify({log,result,events,truncated}).slice(0,400000)})()"
  );
}
