import { test } from "node:test";
import assert from "node:assert/strict";
import { javaEntry } from "../src/app/java-entry.ts";

test("find real top-level Java entry points and preserve public class filenames", () => {
  assert.deepEqual(
    javaEntry("class Main { public static void main(String[] args){} }"),
    { mainClass: "Main", sourceFile: "Main.java" },
  );
  assert.deepEqual(
    javaEntry(
      "public class Hello { static public void main(final java.lang.String... args){} }",
    ),
    { mainClass: "Hello", sourceFile: "Hello.java" },
  );
  assert.deepEqual(
    javaEntry(
      "package foo.bar; public class Hello { public static void main(String args[]){} }",
    ),
    { mainClass: "foo.bar.Hello", sourceFile: "Hello.java" },
  );
  assert.deepEqual(
    javaEntry(
      "public class Helper{} class Main { public static void main(String[] args){} }",
    ),
    { mainClass: "Main", sourceFile: "Helper.java" },
  );
});
test("never generate Java WASM for a missing or invalid entry point", () => {
  for (const source of [
    "class Solution { int solve(){ return 42; }}",
    "class Main {}",
    "class Main { public static void main(int[] args){} }",
    "class Main { public void main(String[] args){} }",
    'class Main { String s = "public static void main(String[] args)"; }',
    "// class Main { public static void main(String[] args){} }",
  ])
    assert.throws(() => javaEntry(source), /needs a top-level class/);
});
