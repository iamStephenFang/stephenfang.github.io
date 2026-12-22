import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import worker from "../src/index.js";

function setup() {
  const db = new DatabaseSync(":memory:");
  db.exec(
    readFileSync(
      new URL("../migrations/0001_article_views.sql", import.meta.url),
      "utf8"
    )
  );
  const env = {
    DB: {
      prepare(sql) {
        return {
          bind(postId) {
            return {
              async first() {
                return db.prepare(sql).get(postId);
              },
            };
          },
        };
      },
    },
    RATE_LIMIT: {
      async limit() {
        return { success: true };
      },
    },
  };
  const request = (postId, options = {}) => {
    const url = new URL("https://worker.example/views");
    url.searchParams.set("post", postId);
    return worker.fetch(
      new Request(url, {
        method: "POST",
        headers: { Origin: "https://stephenfang.me" },
        ...options,
      }),
      env
    );
  };
  return { db, env, request };
}

test("increments real SQLite rows atomically and independently", async () => {
  const { db, request } = setup();
  const first = await request("/gallery/example");
  assert.deepEqual(await first.json(), { views: 1 });
  assert.equal(
    first.headers.get("Access-Control-Allow-Origin"),
    "https://stephenfang.me"
  );
  assert.equal(first.headers.get("Cache-Control"), "no-store");
  const concurrent = await Promise.all(
    Array.from({ length: 9 }, () => request("/gallery/example"))
  );
  const counts = await Promise.all(concurrent.map(response => response.json()));
  assert.deepEqual(
    counts.map(result => result.views).sort((a, b) => a - b),
    [2, 3, 4, 5, 6, 7, 8, 9, 10]
  );
  assert.deepEqual(await (await request("/中文文章")).json(), { views: 1 });
  assert.equal(
    db.prepare("SELECT count(*) AS total FROM article_views").get().total,
    2
  );
  db.close();
});

test("rejects invalid origins, IDs, methods and excessive requests", async () => {
  const { db, env, request } = setup();
  assert.equal(
    (await request("/article", { headers: { Origin: "https://example.org" } }))
      .status,
    403
  );
  assert.equal((await request("/../article")).status, 400);
  assert.equal((await request("/article", { method: "GET" })).status, 405);
  env.RATE_LIMIT.limit = async () => ({ success: false });
  assert.equal((await request("/article")).status, 429);
  assert.equal(
    db.prepare("SELECT count(*) AS total FROM article_views").get().total,
    0
  );
  db.close();
});
