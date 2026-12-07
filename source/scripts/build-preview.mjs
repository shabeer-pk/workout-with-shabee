// Builds a single-file preview (preview/index.html) from the Vite source,
// so it can be opened on a phone without npm. React, ReactDOM, Babel and
// three.js load from cdnjs. Run: node scripts/build-preview.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const order = [
  'src/engine/timer.js',
  'src/engine/poses.js',
  'src/engine/skeleton2d.js',
  'src/data/exercises.js',
  'src/data/workouts.js',
  'src/i18n.js',
  'src/sound.js',
  'src/components/Figure2D.jsx',
  'src/components/Figure3D.jsx',
  'src/App.jsx',
  'src/main.jsx',
];

// Strip ES module syntax so the files can share one browser script scope.
const strip = (code) =>
  code
    .replace(/^import \* as THREE from 'three';\s*$/gm, '')
    .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^import\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export default function /gm, 'function ')
    .replace(/^export (function|const|class) /gm, '$1 ');

const bundle = [
  "const { Component, useEffect, useMemo, useRef, useState, StrictMode } = React;",
  "const { createRoot } = ReactDOM;",
  "const THREE = window.THREE;",
  ...order.map((p) => `\n// ---- ${p} ----\n` + strip(read(p))),
].join('\n');

const css = read('src/styles.css');

const html = `<!DOCTYPE html>
<html lang="ml">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<meta name="theme-color" content="#0d0c0a" />
<title>Workout with Shabee</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;700;800&family=Noto+Sans+Arabic:wght@400;700;800&display=swap" />
<style>
${css}
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.module.js",
  "three/examples/jsm/": "https://cdn.jsdelivr.net/npm/three@0.152.2/examples/jsm/"
} }
</script>
<script src="https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.25.6/babel.min.js"></script>
</head>
<body>
<div id="root">ലോഡ് ചെയ്യുന്നു…</div>
<script type="text/babel" data-presets="react">
${bundle}
</script>
</body>
</html>
`;

mkdirSync(join(root, 'preview'), { recursive: true });
writeFileSync(join(root, 'preview', 'index.html'), html);
console.log('Wrote preview/index.html', html.length, 'bytes');
