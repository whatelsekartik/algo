const bodies: Record<string, [string, string]> = {
  lower: [
    `int left = 0, right = n;
while (left < right) {
  int mid = left + (right - left) / 2;
  if (a[mid] < t) left = mid + 1;
  else right = mid;
}
return left;`,
    `left, right = 0, len(a)
while left < right:
    mid = (left + right) // 2
    if a[mid] < t:
        left = mid + 1
    else:
        right = mid
return left`,
  ],
  upper: [
    `int left = 0, right = n;
while (left < right) {
  int mid = left + (right - left) / 2;
  if (a[mid] <= t) left = mid + 1;
  else right = mid;
}
return left;`,
    `left, right = 0, len(a)
while left < right:
    mid = (left + right) // 2
    if a[mid] <= t:
        left = mid + 1
    else:
        right = mid
return left`,
  ],
  fib: [
    `if (n < 2) return n;
TABLE
f[0] = 0;
f[1] = 1;
for (int i = 2; i <= n; i++) {
  f[i] = f[i - 1] + f[i - 2];
}
return f[n];`,
    `f = [0, 1]
for i in range(2, len(a) + 1):
    f.append(f[i - 1] + f[i - 2])
return f[len(a)]`,
  ],
  add: ["return (n ? a[0] : 0) + t;", "return (a[0] if a else 0) + t"],
  sum: [
    `int total = 0;
for (int i = 0; i < n; i++) {
  total += a[i];
}
return total;`,
    `total = 0
for x in a:
    total += x
return total`,
  ],
  count: [
    `int count = 0;
for (int i = 0; i < n; i++) {
  if (a[i] > t) count++;
}
return count;`,
    `return sum(1 for x in a if x > t)`,
  ],
  array: [
    `int best = n ? a[0] : 0;
for (int i = 1; i < n; i++) {
  if (a[i] > best) best = a[i];
}
return best;`,
    `return max(a, default=0)`,
  ],
  stack: [
    `ARRAY
for (int i = 0; i < n; i++) {
  out[i] = a[n - 1 - i];
}
return out;`,
    `stack = a.copy()
out = []
while stack:
    out.append(stack.pop())
return out`,
  ],
  queue: [
    `ARRAY
for (int i = 0; i < n; i++) {
  out[i] = a[(i + 1) % n];
}
return out;`,
    `return a[1:] + a[:1]`,
  ],
  linear: [
    `for (int i = 0; i < n; i++) {
  if (a[i] == t) return i;
}
return -1;`,
    `for i, x in enumerate(a):
    if x == t:
        return i
return -1`,
  ],
  binary: [
    `int left = 0, right = n - 1;
while (left <= right) {
  int mid = left + (right - left) / 2;
  if (a[mid] == t) return mid;
  if (a[mid] < t) left = mid + 1;
  else right = mid - 1;
}
return -1;`,
    `left, right = 0, len(a) - 1
while left <= right:
    mid = left + (right - left) // 2
    if a[mid] == t:
        return mid
    if a[mid] < t:
        left = mid + 1
    else:
        right = mid - 1
return -1`,
  ],
  bubble: [
    `for (int end = n - 1; end > 0; end--) {
  for (int i = 0; i < end; i++) {
    if (a[i] > a[i + 1]) {
      int tmp = a[i];
      a[i] = a[i + 1];
      a[i + 1] = tmp;
    }
  }
}
return a;`,
    `for end in range(len(a) - 1, 0, -1):
    for i in range(end):
        if a[i] > a[i + 1]:
            a[i], a[i + 1] = a[i + 1], a[i]
return a`,
  ],
  insertion: [
    `for (int i = 1; i < n; i++) {
  int j = i;
  while (j > 0 && a[j - 1] > a[j]) {
    int tmp = a[j - 1];
    a[j - 1] = a[j];
    a[j] = tmp;
    j--;
  }
}
return a;`,
    `for i in range(1, len(a)):
    j = i
    while j > 0 and a[j - 1] > a[j]:
        a[j - 1], a[j] = a[j], a[j - 1]
        j -= 1
return a`,
  ],
  selection: [
    `for (int i = 0; i < n - 1; i++) {
  int m = i;
  for (int j = i + 1; j < n; j++) {
    if (a[j] < a[m]) m = j;
  }
  int tmp = a[i];
  a[i] = a[m];
  a[m] = tmp;
}
return a;`,
    `for i in range(len(a) - 1):
    m = min(range(i, len(a)), key=a.__getitem__)
    a[i], a[m] = a[m], a[i]
return a`,
  ],
  pair: [
    `int l = 0, r = n - 1;
while (l < r) {
  int s = a[l] + a[r];
  if (s == t) return 1;
  if (s < t) l++;
  else r--;
}
return 0;`,
    `l, r = 0, len(a) - 1
while l < r:
    s = a[l] + a[r]
    if s == t: return 1
    if s < t: l += 1
    else: r -= 1
return 0`,
  ],
  window: [
    `int s = 0, best = 0;
for (int i = 0; i < n; i++) {
  s += a[i];
  if (i >= 3) s -= a[i - 3];
  if (i == 2 || (i > 2 && s > best)) best = s;
}
return best;`,
    `s = best = 0
for i, x in enumerate(a):
    s += x
    if i >= 3: s -= a[i-3]
    if i == 2 or (i > 2 and s > best): best = s
return best`,
  ],
  prefix: [
    `ARRAY
out[0] = 0;
for (int i = 0; i < n; i++) {
  out[i + 1] = out[i] + a[i];
}
return out;`,
    `out = [0]
for x in a:
    out.append(out[-1] + x)
return out`,
  ],
};
export function program(
  id: string,
  lang: number,
  a: number[],
  t: number,
  blank = false,
) {
  const [c, py] = bodies[id],
    arr = [
      "prefix",
      "bubble",
      "selection",
      "insertion",
      "stack",
      "queue",
    ].includes(id),
    len = id === "prefix" ? "n + 1" : "n",
    args = `[${a.join(", ")}], ${t}`;
  const indent = (s: string, spaces = "  ") =>
    spaces + s.split("\n").join("\n" + spaces);
  if (lang === 1)
    return `def solve(a, t):\n${indent(blank ? "pass" : py, "    ")}\n\nprint(solve(${args}))`;
  if (lang === 0) {
    let js = c
      .replace("TABLE", "const f = new Array(n + 1);")
      .replaceAll("int ", "let ")
      .replaceAll(" == ", " === ")
      .replace("ARRAY", `const out = new Array(${len});`)
      .replace("(right - left) / 2", "Math.floor((right - left) / 2)")
      .replace(
        "if (a[mid]",
        `emit(a, {type:'compare', message:'Compare '+a[mid]+' with '+t, vars:{left,mid,right,t}, fixed:a.map((_,i)=>i).filter(i=>i<left||i${id === "binary" ? ">" : ">="}right),line:2}, mid);\n  if (a[mid]`,
      )
      .replace(
        "if (a[i] > a[i + 1])",
        "emit(a, {type:'compare',vars:{end,i},line:2}, i, i + 1);\n    if (a[i] > a[i + 1])",
      )
      .replace(
        "a[i + 1] = tmp;",
        "a[i + 1] = tmp;\n      emit(a, {type:'swap',message:'Swapped adjacent values',vars:{end,i},line:3}, i, i + 1);",
      );
    if (id === "linear")
      js = js.replace(
        "if (a[i]",
        "emit(a, {vars:{i,t},line:2}, i);\n  if (a[i]",
      );
    if (id === "selection")
      js = js
        .replace(
          "if (a[j]",
          "emit(a,{vars:{i,j,m},line:2}, j,m);\n    if (a[j]",
        )
        .replace(
          "a[m] = tmp;",
          "a[m] = tmp;\n  emit(a,{vars:{i,m},line:3},i,m);",
        );
    if (id === "insertion")
      js = js.replace("j--;", "j--;\n    emit(a,{vars:{i,j},line:3},j,j+1);");
    if (["sum", "prefix", "window", "array", "count"].includes(id))
      js = js.replace(
        /\n}\nreturn/,
        "\n  emit(a, {vars:{i," +
          {
            sum: "total",
            prefix: "out:out.slice(0,i+2)",
            window: "s,best",
            array: "best",
            count: "count",
          }[id] +
          "},line:2},i);\n}\nreturn",
      );
    if (id === "fib")
      js = js.replace(
        "f[i - 2];",
        "f[i - 2];\n  emit(f.slice(0,i+1),{vars:{i},line:3},i);",
      );
    if (id === "pair")
      js = js.replace(
        "let s = a",
        "emit(a,{vars:{l,r,t},line:2},l,r);\n  let s = a",
      );
    if (id === "queue")
      js = "if(n){a.push(a.shift());emit(a,0,n-1)}\nreturn a;";
    if (id === "add") js = "emit(a,{vars:{t}},...(n?[0]:[]));\n" + js;
    if (id === "stack")
      js =
        "const stack = [...a], out = [];\nwhile (stack.length) { out.push(stack.pop()); emit(stack,{vars:{out},line:3}); }\nreturn out;";
    return `function solve(a, t) {\n${indent(blank ? "// Write your solution here" : `const n = a.length;\n${js}`)}\n}`;
  }
  if (lang === 2)
    return `#include <iostream>\n#include <vector>\nusing namespace std;\n\n${arr ? "vector<int>" : "int"} solve(vector<int> a, int t) {\n${indent(blank ? "// Write your solution here" : "int n = (int)a.size();\n" + c.replace("TABLE", "vector<int> f(n + 1);").replace("ARRAY", `vector<int> out(${len});`))}\n}\n\nint main() {\n  auto result = solve({${a.join(", ")}}, ${t});\n  ${arr ? `for (int x : result) cout << x << ' ';` : "cout << result;"}\n}`;
  return `import java.util.Arrays;\nclass Main {\n  static ${arr ? "int[]" : "int"} solve(int[] a, int t) {\n${indent(blank ? "// Write your solution here" : "int n = a.length;\n" + c.replace("TABLE", "int[] f = new int[n + 1];").replace("ARRAY", `int[] out = new int[${len}];`).replace("n ?", "n > 0 ?"), "    ")}\n  }\n  public static void main(String[] args) {\n    var result = solve(new int[]{${a.join(", ")}}, ${t});\n    System.out.println(${arr ? "Arrays.toString(result)" : "result"});\n  }\n}`;
}
