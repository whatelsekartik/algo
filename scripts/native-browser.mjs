import assert from "node:assert/strict";
import { chromium } from "playwright";
const origin = process.env.AG_TEST_ORIGIN || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const context = await browser.newContext();
  const judge = [],
    external = [];
  await context.route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.pathname === "/api/execute") {
      judge.push(req.method());
      return route.abort();
    }
    if (url.origin !== origin && ["http:", "https:"].includes(url.protocol)) {
      external.push(url.href);
      return route.abort();
    }
    return route.continue();
  });
  const page = await context.newPage();
  await page.goto(origin + "/#hundred/1");
  const java =
    'import java.util.*;\nclass Main { public static void main(String[] args){ Scanner s=new Scanner(System.in); while(s.hasNextLine()){ String line=s.nextLine(); String[] p=line.replaceAll("[^0-9-]+"," ").trim().split(" +"); int t=Integer.parseInt(p[p.length-1]); Map<Integer,Integer> seen=new HashMap<>(); String out="null"; for(int i=0;i<p.length-1;i++){ int n=Integer.parseInt(p[i]); if(seen.containsKey(t-n)){out="["+seen.get(t-n)+","+i+"]";break;} seen.put(n,i); } System.out.println(out); } } }';
  const cpp =
    "#include <iostream>\n#include <string>\n#include <sstream>\n#include <vector>\n#include <unordered_map>\nusing namespace std; int main(){ string s; while(getline(cin,s)){ for(char &c:s) if((c<'0'||c>'9')&&c!='-') c=' '; istringstream in(s); vector<int>a; int x; while(in>>x)a.push_back(x); int t=a.back(); a.pop_back(); unordered_map<int,int> seen; bool found=false; for(int i=0;i<(int)a.size();++i){if(seen.count(t-a[i])){cout<<\"[\"<<seen[t-a[i]]<<\",\"<<i<<\"]\\n\";found=true;break;}seen[a[i]]=i;}if(!found)cout<<\"null\\n\"; }}";
  const programs = [
    [
      "JavaScript",
      "function solve(a,t){for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]+a[j]===t)return [i,j];}",
    ],
    [
      "Python",
      "def solve(a,t):\n    for i,x in enumerate(a):\n        for j in range(i+1,len(a)):\n            if x+a[j]==t:\n                return [i,j]",
    ],
    ["C++", cpp],
    ["Java", java.replace("class Main", "public class AlgoSolution")],
  ];
  for (const [lang, source] of programs) {
    await page.getByLabel("Programming language").selectOption(lang);
    if (lang !== "JavaScript")
      await page
        .getByText(lang + " ready · runs in your browser", { exact: true })
        .waitFor({ timeout: 100000 });
    assert.equal(
      await page.getByText(/remote sandbox|Judge0 sandbox/i).count(),
      0,
    );
    if (lang === "C++" || lang === "Java") {
      // Untouched starter is intentionally incomplete but must execute safely.
      await page.getByText("Run input", { exact: true }).click();
      await page
        .getByText("Returned null", { exact: true })
        .waitFor({ timeout: 45000 });
      await page.locator(".cm-content").first().click();
      await page.keyboard.press("Control+a");
      await page.keyboard.insertText(
        lang === "C++"
          ? "int solve(){ /* TODO */ } int main(){return solve();}"
          : "class Solution { int solve(){ return 1; } }",
      );
      await page.getByText("Run input", { exact: true }).click();
      await page
        .getByText(
          lang === "C++"
            ? /non-void function does not return a value/
            : /Java needs a top-level class containing public static void main/,
        )
        .waitFor({ timeout: 45000 });
      console.log(
        lang + ": untouched starter and incomplete source diagnostics passed",
      );
    }
    await page.locator(".cm-content").first().click();
    await page.keyboard.press("Control+a");
    await page.keyboard.insertText(source);
    await page.getByText("Check solution", { exact: true }).click();
    try {
      await page.getByText(/All cases passed/).waitFor({ timeout: 45000 });
    } catch (err) {
      console.error(lang, await page.locator(".ag-solve").innerText());
      throw err;
    }
    await page.getByText("Run input", { exact: true }).click();
    await page
      .getByText("Returned [0,1]", { exact: true })
      .waitFor({ timeout: 45000 });
    console.log(lang + ": all public cases and custom input passed");
    if (lang === "C++" || lang === "Java") {
      // Real compiler diagnostics, then retry on a new worker.
      await page.locator(".cm-content").first().click();
      await page.keyboard.press("Control+a");
      await page.keyboard.insertText(
        lang === "C++"
          ? "int main(){ invalid_token; }"
          : "class Main { public static void main(String[] args){ invalid_token; } }",
      );
      await page.getByText("Run input", { exact: true }).click();
      await page
        .getByText(/undeclared identifier|not a statement|';' expected/)
        .waitFor({ timeout: 45000 });
      await page.locator(".cm-content").first().click();
      await page.keyboard.press("Control+a");
      await page.keyboard.insertText(source);
      await page.getByText("Run input", { exact: true }).click();
      await page
        .getByText("Returned [0,1]", { exact: true })
        .waitFor({ timeout: 100000 });
      console.log(lang + ": compiler errors and retry passed");
      if (lang === "Java") {
        const clone = "class Main { public static void main(String[] args){ int[] a={0,1}; int[] b=a.clone(); System.out.println(java.util.Arrays.toString(b)); } }";
        for (const [code, expected] of [
          [clone, /known clone\(\) issue/],
          [clone.replace("a.clone()", "java.util.Arrays.copyOf(a,a.length)"), "Returned [0,1]"],
        ]) {
          await page.locator(".cm-content").first().click();
          await page.keyboard.press("Control+a");
          await page.keyboard.insertText(code);
          await page.getByText("Run input", { exact: true }).click();
          await page.getByText(expected).waitFor({ timeout: 100000 });
        }
        console.log("Java: clone compiler trap and copyOf recovery passed");
      }
    }
  }
  assert.deepEqual(judge, []);
  console.log(
    "All four languages executed locally; external requests blocked:",
    external.length,
  );
} finally {
  await browser.close();
}
