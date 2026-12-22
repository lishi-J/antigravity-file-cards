import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, "dist");
fs.mkdirSync(distDir, { recursive: true });

// 1. Bundle single-file inline MCP App HTML
const uiResult = await esbuild.build({
  entryPoints: [path.join(__dirname, "ui-src", "app.js")],
  bundle: true,
  format: "esm",
  minify: true,
  write: false,
});

const bundledJs = uiResult.outputFiles[0].text;
const template = fs.readFileSync(
  path.join(__dirname, "ui-src", "template.html"),
  "utf8"
);
const finalHtml = template.replace("/* __INLINE_APP_JS__ */", () => bundledJs);
const appHtmlPath = path.join(distDir, "app.html");
fs.writeFileSync(appHtmlPath, finalHtml, "utf8");
console.log(`Built dist/app.html (${Buffer.byteLength(finalHtml, "utf8")} bytes)`);

// 2. Bundle zero-dependency standalone MCP server
const serverOutPath = path.join(distDir, "server.mjs");
await esbuild.build({
  entryPoints: [path.join(__dirname, "server.mjs")],
  outfile: serverOutPath,
  bundle: true,
  platform: "node",
  target: "node18",
  format: "esm",
  minify: false,
  banner: {
    js: 'import { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);',
  },
});
console.log(
  `Built dist/server.mjs (${fs.statSync(serverOutPath).size} bytes)`
);
