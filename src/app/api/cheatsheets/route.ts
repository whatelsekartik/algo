import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { localPath, topSlugs } from "../../sheet-catalog.ts";

// Built entirely from first-party files and the pinned MIT snapshot.
export const dynamic = "force-static";
export async function GET() {
  const entries = await Promise.all(
    topSlugs.map(async (slug) => [
      slug,
      await readFile(join(process.cwd(), "public", localPath(slug)), "utf8"),
    ]),
  );
  const license = await readFile(
    join(process.cwd(), "public/cheatsheets/LICENSE"),
    "utf8",
  );
  return Response.json({ license, sheets: Object.fromEntries(entries) });
}
