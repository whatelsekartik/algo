import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
const dir = mkdtempSync(join(tmpdir(), "ag-native-execution-"));
const run = (cmd, args, input = "") => {
  const r = spawnSync(cmd, args, {
    input,
    encoding: "utf8",
    timeout: 30000,
    cwd: dir,
  });
  if (r.error) throw r.error;
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
};
test(
  "trusted C++ and Java stdin/stdout fixtures",
  { timeout: 60000 },
  async (t) => {
    try {
      await t.test("C++", () => {
        if (spawnSync("g++", ["--version"]).error) return t.skip("g++ missing");
        writeFileSync(
          join(dir, "main.cpp"),
          "#include <iostream>\nint main(){int n;std::cin>>n;std::cout<<n*2<<'\\n';}",
        );
        run("g++", ["-std=c++17", "main.cpp", "-o", "main"]);
        assert.equal(run(join(dir, "main"), [], "21\n"), "42");
      });
      await t.test("Java source launcher", () => {
        if (spawnSync("java", ["--version"]).error)
          return t.skip("java missing");
        writeFileSync(
          join(dir, "Main.java"),
          "import java.util.*; class Main { public static void main(String[] args){ System.out.println(new Scanner(System.in).nextInt()*2); }}",
        );
        assert.equal(run("java", ["Main.java"], "21\n"), "42");
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  },
);
