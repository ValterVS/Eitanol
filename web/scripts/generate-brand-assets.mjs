// Gera os arquivos da marca EiTanol a partir de lib/brand/symbol.ts (fonte
// unica dos tracados). Os arquivos gerados sao versionados; rode de novo so
// quando o simbolo mudar:  node scripts/generate-brand-assets.mjs  (em web/)
//
// Usa o Chromium do Playwright (ja instalado para os testes) para rasterizar.
// O logotipo horizontal e o card de compartilhamento usam a Urbanist, baixada
// do Google Fonts apenas durante a geracao (o app serve a fonte localmente).
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { BRAND_GREEN, BRAND_GREEN_ON_DARK, symbolSvg } from "../lib/brand/symbol.ts";

const OUT = {
  app: "app",
  brand: "public/brand",
  icons: "public/icons",
};
for (const dir of Object.values(OUT)) mkdirSync(dir, { recursive: true });

// ---- Vetores ----
const write = (path, content) => {
  writeFileSync(path, content);
  console.log(path);
};
write(`${OUT.app}/icon.svg`, symbolSvg({ compact: true }));
write(`${OUT.brand}/eitanol-symbol.svg`, symbolSvg());
write(`${OUT.brand}/eitanol-symbol-on-dark.svg`, symbolSvg({ color: BRAND_GREEN_ON_DARK }));
write(`${OUT.brand}/eitanol-symbol-mono-ink.svg`, symbolSvg({ tile: "none", fg: "#121A17" }));
write(`${OUT.brand}/eitanol-symbol-mono-white.svg`, symbolSvg({ tile: "none", fg: "#FFFFFF" }));
write(`${OUT.brand}/eitanol-app-icon.svg`, symbolSvg({ tile: "bleed", scale: 0.84 }));

// ---- Rasterizacao ----
const browser = await chromium.launch();
const page = await browser.newPage();

async function renderPng(html, width, height, path, transparent = true) {
  await page.setViewportSize({ width, height });
  await page.setContent(
    `<!doctype html><html><head><link rel="preconnect" href="https://fonts.gstatic.com">` +
      `<link href="https://fonts.googleapis.com/css2?family=Urbanist:wght@600;800&display=block" rel="stylesheet">` +
      `<style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${html}</body></html>`,
    { waitUntil: "networkidle" },
  );
  await page.evaluate(() => document.fonts.ready);
  const buffer = await page.screenshot({ omitBackground: transparent, clip: { x: 0, y: 0, width, height } });
  if (path) {
    writeFileSync(path, buffer);
    console.log(path);
  }
  return buffer;
}

const icon = (svg, size) => svg.replace("<svg ", `<svg width="${size}" height="${size}" `);

// Favicon .ico (16, 32 e 48 px, versao compacta) com PNGs embutidos.
const icoImages = [];
for (const size of [16, 32, 48]) icoImages.push({ size, data: await renderPng(icon(symbolSvg({ compact: true }), size), size, size) });
const header = Buffer.alloc(6 + 16 * icoImages.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(icoImages.length, 4);
let offset = header.length;
icoImages.forEach(({ size, data }, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(size, e);
  header.writeUInt8(size, e + 1);
  header.writeUInt8(0, e + 2);
  header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(data.length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += data.length;
});
write(`${OUT.app}/favicon.ico`, Buffer.concat([header, ...icoImages.map((i) => i.data)]));

// iOS aplica a propria mascara: quadrado cheio, sem transparencia.
await renderPng(icon(symbolSvg({ tile: "bleed", scale: 0.84 }), 180), 180, 180, `${OUT.app}/apple-icon.png`, false);
// PWA / apps (uso futuro): "any" com cantos arredondados e "maskable" com area segura.
for (const size of [192, 512]) await renderPng(icon(symbolSvg(), size), size, size, `${OUT.icons}/icon-${size}.png`);
await renderPng(icon(symbolSvg({ tile: "bleed", scale: 0.7 }), 512), 512, 512, `${OUT.icons}/icon-maskable-512.png`, false);
await renderPng(icon(symbolSvg({ tile: "bleed", scale: 0.84 }), 1024), 1024, 1024, `${OUT.icons}/icon-1024.png`, false);

// Logotipo horizontal (PNG @2x e @4x) nos dois temas.
const logo = (dark, scale) => {
  const h = 48 * scale;
  return {
    html:
      `<div style="display:inline-flex;align-items:center;gap:${12 * scale}px;padding:0;font:800 ${33 * scale}px/1 Urbanist;letter-spacing:-0.025em;color:${dark ? "#ECF1EF" : "#121A17"}">` +
      `${icon(symbolSvg({ color: dark ? BRAND_GREEN_ON_DARK : BRAND_GREEN }), h)}<span>EiTanol</span></div>`,
    w: 182 * scale,
    h,
  };
};
for (const dark of [false, true]) {
  for (const scale of [2, 4]) {
    const { html, w, h } = logo(dark, scale);
    await renderPng(html, w, h, `${OUT.brand}/eitanol-logo-${dark ? "dark" : "light"}@${scale}x.png`);
  }
}

// Card de compartilhamento (Open Graph), 1200 x 630.
await renderPng(
  `<div style="width:1200px;height:630px;box-sizing:border-box;padding:96px;background:#F3F5F4;display:flex;flex-direction:column;justify-content:space-between;font-family:Urbanist;color:#121A17">` +
    `<div style="display:flex;align-items:center;gap:28px;font-weight:800;font-size:84px;letter-spacing:-0.025em">${icon(symbolSvg(), 112)}EiTanol</div>` +
    `<div style="font-weight:600;font-size:52px;line-height:1.15;max-width:900px">Descubra onde realmente compensa abastecer.</div>` +
    `<div style="height:14px;width:220px;border-radius:7px;background:${BRAND_GREEN}"></div></div>`,
  1200,
  630,
  `${OUT.app}/opengraph-image.png`,
  false,
);
write(`${OUT.app}/opengraph-image.alt.txt`, "EiTanol: descubra onde realmente compensa abastecer.");

await browser.close();
