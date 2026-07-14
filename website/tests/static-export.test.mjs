import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

const outRoot = new URL("../out/", import.meta.url);

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const url = new URL(`${entry.name}${entry.isDirectory() ? "/" : ""}`, directory);
    return entry.isDirectory() ? filesUnder(url) : [url];
  }));
  return nested.flat();
}

test("exports the public pages as static HTML", async () => {
  const [home, schoolSites] = await Promise.all([
    readFile(new URL("index.html", outRoot), "utf8"),
    readFile(new URL("school-sites/index.html", outRoot), "utf8"),
  ]);

  assert.match(home, /嘉庚新生小百科｜2026 新生手册/);
  assert.match(home, /本站是学生信息整理项目，不代表学校官方/);
  assert.match(schoolSites, /校方常用网站/);
  assert.match(schoolSites, /综合教务系统/);
});

test("does not ship blocked runtime dependencies", async () => {
  const files = await filesUnder(outRoot);
  const textFiles = files.filter((file) => /\.(?:html|js|css|json|txt)$/i.test(file.pathname));
  const contents = await Promise.all(textFiles.map((file) => readFile(file, "utf8")));
  const bundle = contents.join("\n");

  assert.doesNotMatch(bundle, /chatgpt\.site/i);
  assert.doesNotMatch(bundle, /jgxbk\.admin\.xujk\.top/i);
  assert.doesNotMatch(bundle, /cloudflare:workers/i);
});

test("includes every campus image used by the handbook", async () => {
  const images = [
    "main-complex.jpg",
    "campus-panorama.jpg",
    "north-living.jpg",
    "sunrise.jpg",
    "moon-bridge.jpg",
  ];

  await Promise.all(images.map(async (name) => {
    const image = await readFile(new URL(`campus/${name}`, outRoot));
    assert.ok(image.length > 1000, `${name} should not be empty`);
    assert.equal(image[0], 0xff);
    assert.equal(image[1], 0xd8);
  }));
});
