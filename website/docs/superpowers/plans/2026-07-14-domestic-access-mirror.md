# Domestic Access Mirror Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a free static mirror that does not depend on ChatGPT Sites or Cloudflare at runtime.

**Architecture:** Keep the existing Vinext/Sites build unchanged and add a separate Next.js static-export path. Static-mirror builds compile out remote admin requests, package local content and campus images, and publish the `out/` directory to Tencent EdgeOne Pages.

**Tech Stack:** Next.js 16, React 19, TypeScript, Node.js test runner, Tencent EdgeOne Pages

---

### Task 1: Replace obsolete template tests

**Files:**
- Modify: `tests/rendered-html.test.mjs`
- Create: `tests/static-export.test.mjs`
- Modify: `package.json`

- [ ] **Step 1: Replace starter assertions with product assertions**

Keep the existing Worker render helper, then assert status 200, the Chinese title, the non-official notice, the school-sites link, and absence of the obsolete skeleton text.

- [ ] **Step 2: Add a failing static-output test**

Read `out/index.html` and `out/school-sites/index.html`. Assert that both exist, contain the expected titles, use relative first-party assets, and do not contain `chatgpt.site` or `jgxbk.admin.xujk.top`.

- [ ] **Step 3: Add scripts**

```json
"build:static": "node scripts/build-static.mjs",
"test:static": "node --test tests/static-export.test.mjs"
```

- [ ] **Step 4: Run the new static test before implementation**

Run: `npm run test:static`

Expected: FAIL because `out/index.html` does not exist.

### Task 2: Add an isolated static-export build

**Files:**
- Create: `scripts/build-static.mjs`
- Modify: `next.config.ts`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Add the build wrapper**

Spawn the local Next CLI with these build-time variables:

```js
JGXBK_STATIC_EXPORT: "1"
NEXT_PUBLIC_JGX_STATIC_MIRROR: "1"
```

- [ ] **Step 2: Configure conditional export**

When `JGXBK_STATIC_EXPORT === "1"`, set:

```ts
output: "export",
trailingSlash: true,
images: { unoptimized: true }
```

Leave the existing Sites/Vinext build behavior unchanged otherwise.

- [ ] **Step 3: Make metadata static-export compatible**

Replace request-header-derived metadata with fixed canonical metadata based on `https://jgxbk.xujk.top`. This removes the dynamic `headers()` dependency while preserving production canonical and Open Graph values.

- [ ] **Step 4: Build the export**

Run: `npm run build:static`

Expected: Next.js creates `out/index.html` and `out/school-sites/index.html`.

### Task 3: Compile out Cloudflare-backed requests

**Files:**
- Create: `app/publicRuntime.ts`
- Modify: `app/AdTicker.tsx`
- Modify: `app/RemoteGalleryBridge.tsx`
- Modify: `app/ConsultDockRefined.tsx`
- Modify: `app/AnalyticsBeacon.tsx`

- [ ] **Step 1: Add shared runtime flags**

```ts
export const STATIC_MIRROR =
  process.env.NEXT_PUBLIC_JGX_STATIC_MIRROR === "1";
export const ADMIN_API =
  process.env.NEXT_PUBLIC_JGX_ADMIN_API || "https://jgxbk.admin.xujk.top";
```

- [ ] **Step 2: Disable remote content fetches in mirror builds**

Each content component must return from its effect before requesting `ADMIN_API` when `STATIC_MIRROR` is true. `AdTicker` should still fetch `/content/ads.md`; gallery and QR should retain their local fallback UI.

- [ ] **Step 3: Disable analytics in mirror builds**

`AnalyticsBeacon` must return `null` without creating a visitor ID or sending a network request when `STATIC_MIRROR` is true.

- [ ] **Step 4: Rebuild and inspect output**

Run: `npm run build:static && npm run test:static`

Expected: PASS and no backend hostname in exported HTML or JavaScript.

### Task 4: Restore first-party campus images

**Files:**
- Create: `public/campus/main-complex.jpg`
- Create: `public/campus/campus-panorama.jpg`
- Create: `public/campus/north-living.jpg`
- Create: `public/campus/sunrise.jpg`
- Create: `public/campus/moon-bridge.jpg`

- [ ] **Step 1: Download the five assets from the current production site**

Use the existing HTTPS URLs under `https://jgxbk.xujk.top/campus/`; these currently return HTTP 200 with JPEG content.

- [ ] **Step 2: Verify the files**

Check that every file is non-empty and has a JPEG signature. Keep the existing on-page source and photographer credits.

- [ ] **Step 3: Rebuild**

Run: `npm run build:static`

Expected: all five files are copied to `out/campus/`.

### Task 5: Full local verification

**Files:**
- Modify: `tests/static-export.test.mjs` if an uncovered regression requires a precise assertion

- [ ] **Step 1: Run project checks**

Run:

```text
npm test
npm run build:static
npm run test:static
npm run lint
npm exec tsc -- --noEmit
```

Expected: all commands exit 0.

- [ ] **Step 2: Serve the static output**

Run a local static server for `out/`, request `/` and `/school-sites/` with desktop, Android, and WeChat user agents, and verify HTTP 200 plus correct HTML content.

- [ ] **Step 3: Link and dependency scan**

Verify all first-party `src` and `href` targets exist in `out/`. Search exported HTML and JavaScript for `chatgpt.site`, `cloudflare`, and the admin hostname; no runtime dependency may remain.

### Task 6: Publish without changing production DNS

**Files:**
- No source changes expected

- [ ] **Step 1: Install or invoke EdgeOne CLI**

Use the official CLI and its China platform:

```text
edgeone login
edgeone pages deploy out -n jgxbk-cn -e production
```

The only expected user interaction is completing the Tencent account browser authorization if no valid local session exists.

- [ ] **Step 2: Verify the generated project URL**

Request the project URL with desktop, Android, and WeChat user agents. Confirm HTTPS, HTTP 200, static assets, both routes, and absence of Cloudflare block pages.

- [ ] **Step 3: Preserve rollback**

Do not modify `jgxbk.xujk.top`, `jgxbk.admin.xujk.top`, existing CNAME records, or Sites verification TXT records. Report the new mirror URL and measured results before proposing any DNS change.

### Constraints

- Do not purchase resources, submit ICP filing, or modify production DNS.
- Do not upload secrets, cookies, databases, or administrator credentials.
- Do not commit changes unless the user explicitly requests a commit.
