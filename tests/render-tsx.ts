// Minimal TSX renderer for Node's built-in test runner: transpiles a local .tsx module
// with the repo's TypeScript compiler, stubs `next/link`, and renders to static HTML via
// `react-dom/server` so page and client component rendering can be verified in `npm test`.

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const requireFromHere = createRequire(import.meta.url);

function loadModule(absPath: string, cache: Map<string, Record<string, unknown>>): Record<string, unknown> {
  if (cache.has(absPath)) {
    return cache.get(absPath)!;
  }

  const source = readFileSync(absPath, "utf8");
  const transpiled = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });

  const mod: { exports: Record<string, unknown> } = { exports: {} };
  cache.set(absPath, mod.exports);

  const dir = path.dirname(absPath);
  const localRequire = (specifier: string): unknown => {
    if (specifier === "next/link") {
      return {
        __esModule: true,
        default: function LinkStub({
          href,
          children,
          ...rest
        }: {
          href: string;
          children?: React.ReactNode;
          [key: string]: unknown;
        }) {
          return React.createElement("a", { href, ...rest }, children);
        },
      };
    }

    if (specifier.startsWith(".")) {
      const base = path.resolve(dir, specifier);
      const candidates = [
        base,
        `${base}.tsx`,
        `${base}.ts`,
        path.join(base, "index.tsx"),
        path.join(base, "index.ts"),
      ];
      for (const candidate of candidates) {
        try {
          readFileSync(candidate);
          return loadModule(candidate, cache);
        } catch {
          // Try next candidate extension.
        }
      }
    }

    return requireFromHere(specifier);
  };

  const fn = new Function("require", "module", "exports", transpiled.outputText);
  fn(localRequire, mod, mod.exports);
  cache.set(absPath, mod.exports);
  return mod.exports;
}

/** Loads a `.tsx` module and renders its default (or named) React component to HTML. */
export function renderTsxModule(
  absPath: string,
  exportName = "default",
  props: Record<string, unknown> = {},
): { html: string; exports: Record<string, unknown> } {
  const exportsObj = loadModule(absPath, new Map());
  const Component = exportsObj[exportName] as React.ComponentType<Record<string, unknown>>;
  if (typeof Component !== "function") {
    throw new Error(`Export "${exportName}" in ${absPath} is not a React component.`);
  }
  const html = renderToStaticMarkup(React.createElement(Component, props));
  return { html, exports: exportsObj };
}
