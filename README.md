# @imago/sileo-solid

A SolidJS port of the Sileo toast API and visual design for Imago. The upstream Sileo package is React-only; this package implements its toast store and renderer with Solid ownership and native CSS transitions.

The implementation is derived from Sileo 0.1.5 by Aaryan (Hiaaryan), MIT licensed, at the fixed source revision [`9793f844349983e140cf33cebbb8f51626d41407`](https://github.com/hiaaryan/sileo/tree/9793f844349983e140cf33cebbb8f51626d41407). Upstream SVG paths, geometry, colors, timing values, and CSS are retained or adapted. See [LICENSE](./LICENSE) for attribution.

## API

```tsx
import "@imago/sileo-solid/styles.css";
import { sileo, Toaster } from "@imago/sileo-solid";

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

Import `@imago/sileo-solid/styles.css` once in the application entry point to load the toast styles.

## Development

- `bun install` installs the Solid build and test tools.
- `bun run build` writes ESM and declaration files to `dist/` and extracts `dist/sileo.css`.
- `bun run test` checks the API, DOM output, persistent toast behavior, button callbacks, theme and position, and owner cleanup.
- `bun run dev` serves the demo at `http://127.0.0.1:3007` after a build.

The source code is public, and Imago currently consumes this package through a local dependency.
