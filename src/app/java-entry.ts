import { javaLanguage } from "@codemirror/lang-java";
import type { SyntaxNode } from "@lezer/common";

type JavaEntry = { mainClass: string; sourceFile: string };
const children = (node: SyntaxNode | null) => {
  const list: SyntaxNode[] = [];
  for (let child = node?.firstChild; child; child = child.nextSibling)
    list.push(child);
  return list;
};
const declarations = new Set([
  "ClassDeclaration",
  "EnumDeclaration",
  "RecordDeclaration",
  "InterfaceDeclaration",
]);

/** Select an actual top-level class with the standard Java entry point.
 * TeaVM can trap if asked to generate a nonexistent main class/method.
 * Parse the syntax rather than guessing from comments, strings or class names.
 */
export function javaEntry(source: string): JavaEntry {
  const tree = javaLanguage.parser.parse(source).topNode;
  const text = (node: SyntaxNode | null) =>
    node ? source.slice(node.from, node.to) : "";
  const modifiers = (node: SyntaxNode) =>
    new Set(children(node.getChild("Modifiers")).map((x) => x.name));
  const types = children(tree).filter((x) => declarations.has(x.name));
  const candidates = types.filter((type) => {
    const body = children(type).find((x) => /Body$/.test(x.name));
    return children(body || null).some((method) => {
      if (
        method.name !== "MethodDeclaration" ||
        text(method.getChild("Definition")) !== "main" ||
        !method.getChild("void") ||
        !method.getChild("Block")
      )
        return false;
      const mods = modifiers(method);
      if (!mods.has("static") || !mods.has("public")) return false;
      const params = children(method.getChild("FormalParameters")).filter(
        (x) => x.name === "FormalParameter" || x.name === "SpreadParameter",
      );
      if (params.length !== 1) return false;
      const param = params[0],
        parameterType = children(param).find((x) =>
          ["ArrayType", "TypeName", "ScopedTypeName"].includes(x.name),
        );
      const typeName =
        parameterType?.name === "ArrayType"
          ? text(
              children(parameterType).find((x) =>
                ["TypeName", "ScopedTypeName"].includes(x.name),
              ) || null,
            )
          : text(parameterType || null);
      const dimensions =
        children(parameterType || null).filter((x) => x.name === "Dimension")
          .length +
        children(param).filter((x) => x.name === "Dimension").length;
      return (
        ["String", "java.lang.String"].includes(typeName.replace(/\s/g, "")) &&
        (param.name === "SpreadParameter" ? dimensions === 0 : dimensions === 1)
      );
    });
  });
  if (!candidates.length)
    throw Error(
      "Java needs a top-level class containing public static void main(String[] args). Add a main method to run your solution.",
    );
  const preferred = candidates.find(
    (x) => text(x.getChild("Definition")) === "Main",
  );
  if (!preferred && candidates.length > 1)
    throw Error(
      "Multiple Java main classes found. Name the class you want to run Main, or keep only one entry point.",
    );
  const entry = preferred || candidates[0];
  const name = text(entry.getChild("Definition"));
  const publicTypes = types.filter((x) => modifiers(x).has("public"));
  if (publicTypes.length > 1)
    throw Error("Use at most one public top-level Java class per source file.");
  const fileName = text((publicTypes[0] || entry).getChild("Definition"));
  const packageNode = tree.getChild("PackageDeclaration");
  const pkg = packageNode
    ? text(
        children(packageNode).find((x) =>
          ["Identifier", "ScopedIdentifier"].includes(x.name),
        ) || null,
      ).replace(/\s/g, "")
    : "";
  if (!name || !fileName)
    throw Error("Java entry point class name is missing.");
  return {
    mainClass: pkg ? pkg + "." + name : name,
    sourceFile: fileName + ".java",
  };
}
