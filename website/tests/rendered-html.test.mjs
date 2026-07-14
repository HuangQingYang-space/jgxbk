import assert from "node:assert/strict";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the freshman handbook", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>嘉庚新生小百科｜2026 新生手册<\/title>/i);
  assert.match(html, /本站是学生信息整理项目，不代表学校官方/);
  assert.match(html, /href="\/school-sites"/);
  assert.doesNotMatch(html, /Your site is taking shape|Codex is working/);
});

test("server-renders the school sites directory", async () => {
  const response = await render("/school-sites");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /校方常用网站/);
  assert.match(html, /综合教务系统/);
  assert.match(html, /返回新生手册/);
});
