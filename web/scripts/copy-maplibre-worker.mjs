// Copia o worker do MapLibre GL para public/vendor/. O MapLibre 6 e
// distribuido apenas como ESM e procura o worker ao lado do proprio modulo,
// o que nao funciona depois que o bundler do Next.js reempacota o codigo.
// O app aponta setWorkerUrl() para esta copia (ver components/StationMap.tsx).
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve("maplibre-gl/package.json"));
const target = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "vendor");
mkdirSync(target, { recursive: true });
copyFileSync(join(pkgDir, "dist", "maplibre-gl-worker.mjs"), join(target, "maplibre-gl-worker.mjs"));
console.log("maplibre-gl worker copied to public/vendor/");
