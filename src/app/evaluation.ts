import { trace } from "./engine.ts";
import { executePython } from "./runner.ts";
import { executeNative } from "./native-run.ts";
export type Input = [number[], number];
export function testCases(id: string, input: Input): Input[] {
  const cases: Input[] = [
    input,
    [[], 0],
    [[1], 1],
    [[-5, -3, -2, -1], -3],
    [[1, 2, 2, 3, 7], 2],
    [[2, 3, 7, 12], 9],
    [[1, 4, 6, 8, 9], 14],
    [[0, 0, 0], 0],
    [[-99, 0, 99], 99],
    [[1, 1], -1],
  ];
  if (!["binary", "lower", "upper", "pair"].includes(id))
    cases.push([[3, -7, 8, 2, 1, 3], 3], [[9, 7, 3, 1], 2]);
  return cases;
}
export function evaluate(id: string, [a, t]: Input, result: unknown) {
  const expected = trace(id, a, t).at(-1)!.result;
  const ok =
    id === "binary" && a.includes(t)
      ? typeof result === "number" &&
        Number.isInteger(result) &&
        a[result] === t
      : JSON.stringify(expected) === JSON.stringify(result);
  return { ok, expected };
}
// Keep the edited function, replace only the public example entry point.
export function harness(source: string, lang: number, cases: Input[]) {
  const marker = [
    "",
    "\nprint(solve(",
    "int main(",
    "public static void main(",
  ][lang];
  const cut = source.lastIndexOf(marker);
  if (!marker || cut < 0)
    throw Error("Keep the original example entry point for evaluation.");
  const head = source.slice(0, cut);
  if (lang === 1)
    return (
      head +
      "\nimport json\nfor a,t in " +
      JSON.stringify(cases) +
      ":\n    print(json.dumps(solve(a,t)))"
    );
  const calls = cases
    .map(([a, t]) =>
      lang === 2
        ? `  printAnswer(solve({${a}},${t}));`
        : `    System.out.println(Arrays.deepToString(new Object[]{solve(new int[]{${a}},${t})}));`,
    )
    .join("\n");
  return lang === 2
    ? head +
        `
void printAnswer(int x){cout<<x<<'\\n';}
void printAnswer(const vector<int>& a){
 cout<<"[";
 for(size_t i=0;i<a.size();++i){if(i) cout<<",";cout<<a[i];}
 cout<<"]\\n";
}
int main(){
${calls}
}`
    : head +
        `public static void main(String[] args) {
${calls}
  }
}`;
}
export function parseResults(stdout: string, lang: number, count: number) {
  const rows = stdout.trim().split(/\r?\n/);
  if (rows.length !== count)
    throw Error("Expected one result per case. Remove extra print statements.");
  return rows.map((row) => {
    const v = JSON.parse(row);
    return lang === 3 ? v[0] : v;
  });
}
// All learner execution is local. /api/execute is retained only as an
// optional operator integration, not an automatic fallback.
export async function runProgram(lang: number, source: string, stdin = "") {
  if (lang === 1) return await executePython(source, stdin);
  if (lang === 2 || lang === 3) return await executeNative(lang, source, stdin);
  throw Error("Unsupported program language.");
}
