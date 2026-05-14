# Adding Qwik.js Frontend Support to Zero-Native

This document describes how Qwik was integrated as a 6th frontend framework in zero-native, following the existing patterns for React, Vue, Svelte, and Next.js.

---

## Overview

Qwik is a resumable web framework by Builder.io that uses `component$()`, `useSignal()`, and `useVisibleTask$()` for reactive UIs. It builds with Vite via `@builder.io/qwik/optimizer`.

---

## Files Modified

### 1. Core Template Engine — `src/tooling/templates.zig`

This is the single most important file. It defines the `Frontend` enum and generates scaffolded project files.

**Enum (line ~5):**
```zig
pub const Frontend = enum {
    next, vite, react, svelte, vue, qwik,
    // parse(), distDir(), devPort(), devUrl() — all updated
};
```

- `distDir()` → `"frontend/dist"` (same as other Vite frameworks)
- `devPort()` → `"5173"` (Vite default)
- `devUrl()` → `"http://127.0.0.1:5173/"`

**Dispatch (line ~1031):**
```zig
.qwik => try writeQwikFrontend(allocator, io, app_dir, names),
```

**New template functions (~6 functions, ~120 lines):**

| Function | Type | Purpose |
|----------|------|---------|
| `writeQwikFrontend` | Writer | Creates dirs, orchestrates file writes |
| `qwikPackageJson` | Dynamic | Generates `package.json` with `@builder.io/qwik` dep |
| `qwikViteConfig` | Static | Vite config with `qwikVite()` plugin + client input config |
| `qwikIndexHtml` | Dynamic | HTML entry with `<div id="root">` |
| `qwikMainTsx` | Static | Client-side bootstrap using `render()` from Qwik |
| `qwikAppTsx` | Dynamic | Root component with bridge detection using `useSignal` + `useVisibleTask$` |

**Key Qwik-specific detail:** The `qwikVite()` plugin requires explicit `client.input` and `client.devInput` paths since we don't use the default `src/components/app/app.tsx` convention:

```js
qwikVite({
  client: {
    input: "src/App.tsx",
    devInput: "src/main.tsx",
  },
})
```

**Vite version note:** Qwik 1.x requires `vite >=5 <8`. The other frameworks use Vite 8, so Qwik uses `^7.3.3` instead.

### 2. Example App — `examples/qwik/`

Complete 13-file example app mirroring the React/Vue examples:

```
examples/qwik/
  app.zon              # Manifest with qwik-example id, port 5173
  build.zig            # Zig build (app_exe_name = "qwik")
  build.zig.zon        # Package manifest
  src/main.zig         # App entry pointing to frontend/dist
  src/runner.zig       # Platform runner (identical across all examples)
  assets/icon.icns     # App icon
  frontend/
    package.json       # @builder.io/qwik + vite
    vite.config.js     # qwikVite plugin with client config
    index.html         # HTML shell
    src/App.tsx         # Qwik component with bridge check
    src/main.tsx        # render() bootstrap
    src/index.css       # Shared styles (reused from other examples)
  README.md
```

### 3. Build System — `build.zig`

```zig
addExampleTestStep(b, frontend_examples_step, "test-example-qwik", "Run Qwik example tests", "examples/qwik");
```

### 4. CI — `.github/workflows/ci.yml`

```yaml
for frontend in next vite react svelte vue qwik; do
```

### 5. Documentation (6 files updated)

- `docs/src/app/quick-start/page.mdx` — frontend options list
- `docs/src/app/cli/page.mdx` — CLI usage string
- `docs/src/app/frontend/page.mdx` — framework recipes + examples list
- `docs/src/app/cli/dev/page.mdx` — dev server recipe
- `docs/src/app/page.mdx` — landing page link text
- `README.md` — examples list
- `packages/zero-native/README.md` — CLI usage string

---

## Pattern for Adding Any New Framework

1. Add enum value to `Frontend` in `templates.zig`
2. Update all switch statements (`parse`, `distDir`, `devPort`, `devUrl`)
3. Add dispatch case in `writeFrontendFiles`
4. Write ~6 template functions (writer, package.json, config, index.html, main entry, app component)
5. Create `examples/<framework>/` with complete app
6. Add test step in root `build.zig`
7. Add framework to CI scaffold loop
8. Update all doc files that list frameworks

## Verification Checklist

- [ ] `zig build` compiles
- [ ] `zig build test` passes
- [ ] `zero-native init test-app --frontend qwik` scaffolds correctly
- [ ] `zero-native validate app.zon` passes on scaffolded app
- [ ] `zig build test -Dplatform=null` passes on scaffolded app
- [ ] `zig build run` launches the native window with Qwik UI
- [ ] `zig build dev` starts dev server with hot reload
