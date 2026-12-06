# sileo-solid

A SolidJS port of the Sileo toast API and visual design for Imago. The upstream Sileo package is React-only; this package implements its toast store and renderer with Solid ownership and native CSS transitions.

The implementation is derived from Sileo 0.1.5 by Aaryan (Hiaaryan), MIT licensed, at the fixed source revision [`9793f844349983e140cf33cebbb8f51626d41407`](https://github.com/hiaaryan/sileo/tree/9793f844349983e140cf33cebbb8f51626d41407). Upstream SVG paths, geometry, colors, timing values, and CSS are retained or adapted. See [LICENSE](./LICENSE) for attribution.

## API

```tsx
import "sileo-solid/styles.css";
import { sileo, Toaster } from "sileo-solid";

function App() {
  return <Toaster position="bottom-right" theme="light" />;
}

sileo.success({
  title: "Update ready",
  description: "Version 1.2.3 has been downloaded",
  duration: null,
});
```

The port provides `show`, `success`, `error`, `warning`, `info`, `action`, `promise`, `dismiss`, and `clear`, plus the Sileo `Toaster` options for position, offset, per-toast defaults, and light, dark, or system theme. `duration: null` keeps a toast visible until it is dismissed or cleared. A toast button calls its `onClick` callback.

Theme names describe the toast surface: `light` uses a light background with dark description text, and `dark` uses a dark background with light description text. This differs from upstream Sileo 0.1.5, which maps these surface colors in reverse. Use `theme="system"` to follow `prefers-color-scheme`, including changes while a toast is visible. Omitting `theme` retains the upstream white default; explicit `fill` options still take precedence.

Import `sileo-solid/styles.css` once in the application entry point to load the toast styles. This package requires Solid 2 and `@solidjs/web`.

The consuming application supplies Solid through peer dependencies. The library
build leaves framework packages and their subpaths external. This repository
pins Solid for its own development and tests.

To install a pinned GitHub revision:

```sh
bun add github:GrahLnn/sileo-solid#<commit>
```

Each commit includes the JavaScript, declarations, and CSS exported from `dist/`.
Run `bun run build` and commit any changed distribution files with source changes.

For a local application, pack this project and install its distribution tarball:

```sh
bun pm pack --filename sileo-solid.tgz
# In the consuming application:
bun add ../sileo-solid/sileo-solid.tgz
```

The `prepack` hook builds the JavaScript, declarations and CSS. The `files` list
includes only the distribution, README and license; Solid stays external and is
resolved from the consuming application. Local-folder installation can link
individual files back into the development checkout and resolve that checkout's
Solid instead, so use the tarball to exercise the same boundary as publication.

## Development

- `bun install` installs the Solid build and test tools.
- `bun run build` uses Rsbuild's native Solid compiler, writes ESM and declaration files to `dist/`, and extracts `dist/sileo.css`.
- `bun run test` checks the API, DOM output, persistent toast behavior, button callbacks, theme and position, and owner cleanup.
- `bun run dev` builds the library and serves the Rsbuild demo at `http://127.0.0.1:3007`.
- `bun run demo:build` writes the standalone demo to `demo-dist/`.
- `bun run typecheck`, `bun run lint`, and `bun run fmt:check` check source, demo, tests, and formatting. Tests run with Rstest and happy-dom.

Solid 2 batches updates. Imperative consumers that must read the DOM immediately after a toast call can use Solid's `flush()`; ordinary event handlers and reactive JSX observe the next batch automatically.
