// Writes a static HTML file per route into dist/, with the page content and its own
// title, description, canonical and social tags. Crawlers (Google, Bing, GPTBot,
// ClaudeBot, PerplexityBot) read this HTML directly; browsers then start the app.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");

const { render } = await import(pathToFileURL(join(ssrDir, "entry-server.mjs")).href);
const { ROUTE_META, NOT_FOUND_META, SITE_URL } = await import(pathToFileURL(join(ssrDir, "entry-server.mjs")).href);

const template = readFileSync(join(dist, "index.html"), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function page(url, meta) {
  let appHtml = "";
  try {
    appHtml = render(url);
  } catch (err) {
    console.error(`prerender failed for ${url}:`, err);
    process.exitCode = 1;
  }
  const canonical = SITE_URL + meta.canonical;
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(meta.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(meta.title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(meta.description)}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta name="robots" content="[^"]*"\s*\/?>/, `<meta name="robots" content="${meta.noindex ? "noindex, follow" : "index, follow, max-image-preview:large"}" />`)
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
}

for (const [route, meta] of Object.entries(ROUTE_META)) {
  const file = route === "/" ? join(dist, "index.html") : join(dist, route.slice(1), "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(route, meta));
  console.log(`prerendered ${route}`);
}
writeFileSync(join(dist, "404.html"), page("/__not-found__", NOT_FOUND_META));
console.log("prerendered 404.html");

rmSync(ssrDir, { recursive: true, force: true });
