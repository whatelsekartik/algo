// Opt-in. Always point this script at a disposable PostgreSQL database.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomBytes, createHash } from "node:crypto";
import { Client } from "pg";
import { test } from "node:test";
const url = process.env.AG_TEST_ORIGIN;
test(
  "migrations, guest persistence, account boundaries and logout",
  { skip: !url },
  async () => {
    const db = new Client({ connectionString: process.env.DATABASE_URL });
    await db.connect();
    const id = randomBytes(12).toString("hex");
    const digest = (t) => createHash("sha256").update(t).digest("base64url");
    const token = randomBytes(32).toString("base64url");
    const cookie = "__Host-ag_session=" + token;
    const get = async (cookie = "") =>
      fetch(url + "/api/work", { headers: { cookie } });
    const put = async (cookie, account, item, value) =>
      fetch(url + "/api/work", {
        method: "POST",
        headers: { cookie, origin: url, "content-type": "application/json" },
        body: JSON.stringify({ account, item, value }),
      });
    try {
      const sql = readFileSync("migrations/0001_accounts.sql", "utf8");
      await db.query(sql);
      await db.query(sql);
      const guest = (await get()).headers.get("set-cookie").split(";")[0];
      assert.equal((await put(guest, "", "note-sum", "guest")).status, 200);
      assert.equal((await (await get(guest)).json()).data["note-sum"], "guest");
      await db.query("insert into profiles(id,login) values ($1,$1)", [id]);
      await db.query(
        "insert into sessions (digest,owner,expires) values($1,$2,now()+interval '1 hour')",
        [digest(token), id],
      );
      assert.equal((await put(cookie, "", "note-sum", "bad")).status, 409);
      assert.equal((await put(cookie, id, "note-sum", "private")).status, 200);
      assert.equal((await put(cookie, id, "done-sum", "yes")).status, 200);
      assert.equal((await put(cookie, id, "note-other", "bad")).status, 400);
      assert.equal((await put(guest, "", "hb-100", "yes")).status, 200);
      assert.equal((await put(guest, "", "hb-101", "yes")).status, 400);
      const importGuest = (account) =>
        fetch(url + "/api/work", {
          method: "POST",
          headers: {
            cookie: cookie + "; " + guest,
            origin: url,
            "content-type": "application/json",
          },
          body: JSON.stringify({ account, importGuest: true }),
        });
      assert.equal((await importGuest("wrong")).status, 403);
      assert.deepEqual((await (await importGuest(id)).json()).added, {
        "hb-100": "yes",
      });
      assert.deepEqual((await (await importGuest(id)).json()).added, {});
      const another = randomBytes(32).toString("base64url");
      await db.query(
        "insert into sessions (digest,owner,expires) values($1,$2,now()+interval '1 hour')",
        [digest(another), id],
      );
      const shared = await (await get("__Host-ag_session=" + another)).json();
      assert.equal(shared.data["hb-100"], "yes");
      assert.equal(shared.data["note-sum"], "private");
      assert.equal(shared.events[0].kind, "done");
      assert.equal((await (await get(guest)).json()).data["note-sum"], "guest");
      assert.equal(
        (
          await fetch(url + "/api/auth", {
            method: "POST",
            redirect: "manual",
            headers: { origin: url, cookie },
          })
        ).status,
        303,
      );
      assert.equal((await (await get(cookie)).json()).account, "");
      assert.equal((await put(cookie, id, "note-sum", "other")).status, 409);
    } finally {
      await db.query("delete from profiles where id=$1", [id]);
      await db.end();
    }
  },
);
