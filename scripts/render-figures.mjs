#!/usr/bin/env node

// Render every figure source in .github/assets/figures to the PNG files that the READMEs embed:
// .github/assets/<name>-<lang>-<theme>.png, for English and Japanese, light and dark.
// It needs Google Chrome or Chromium. Set CHROME to the browser's path when it is not found.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, loadConfig } from "./lib/config.mjs";
import { FIGURE_COUNTS, inventory } from "./lib/inventory.mjs";

const ASSETS = join(ROOT, ".github", "assets");
const SOURCES = join(ASSETS, "figures");
const LANGS = ["en", "ja"];
const THEMES = ["light", "dark"];
const BROWSERS = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "google-chrome",
  "chromium",
  "chromium-browser",
];

function runsWith(command, args) {
  try {
    execFileSync(command, args, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function runs(command) {
  if (!command) return false;
  return isAbsolute(command) ? existsSync(command) : runsWith(command, ["--version"]);
}

const browser = BROWSERS.find(runs);
if (!browser) {
  console.log("FAIL no Chrome or Chromium found. Set CHROME to the browser's path.");
  process.exit(1);
}

function chrome(...args) {
  // The scale factor is part of layout: a 1.5px border is 1px tall at scale 1. So the measuring run uses it too.
  return execFileSync(browser, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
}

const counts = inventory(ROOT, loadConfig().adapter.skill);
const figures = readdirSync(SOURCES)
  .filter((file) => file.endsWith(".html"))
  .map((file) => file.slice(0, -".html".length))
  .sort();

const written = [];
for (const name of figures) {
  const source = join(SOURCES, `${name}.html`);
  const width = readFileSync(source, "utf8").match(/<meta name="figure-width" content="(\d+)">/)?.[1];
  if (!width) throw new Error(`${source} has no <meta name="figure-width" content="...">`);
  for (const lang of LANGS) {
    for (const theme of THEMES) {
      const url = `${pathToFileURL(source)}?${new URLSearchParams({ lang, theme, ...counts })}`;
      // The figure's height follows its content, so ask the page before taking the screenshot.
      const height = chrome(`--window-size=${width},2000`, "--dump-dom", url).match(/data-height="(\d+)"/)?.[1];
      if (!height) throw new Error(`${source} did not report its height; does it load figure.js?`);
      const out = join(ASSETS, `${name}-${lang}-${theme}.png`);
      chrome("--default-background-color=00000000", `--window-size=${width},${height}`, `--screenshot=${out}`, url);
      if (!existsSync(out)) throw new Error(`${browser} did not write ${out}`);
      written.push(out);
      console.log(`.github/assets/${name}-${lang}-${theme}.png  ${width}x${height}`);
    }
  }
}

// scripts/generate.mjs compares these numbers with the tree it builds, and says when the figures are behind.
writeFileSync(join(ROOT, FIGURE_COUNTS), `${JSON.stringify(counts, null, 2)}\n`);

// Chrome writes large PNG files. oxipng repacks them without changing a visible pixel.
const oxipng = [["oxipng"], ["mise", "exec", "--", "oxipng"]].find(([command, ...args]) => runs(command) && (args.length === 0 || runsWith(command, [...args, "--version"])));
if (oxipng) {
  const [command, ...args] = oxipng;
  execFileSync(command, [...args, "--opt", "4", "--strip", "safe", "--alpha", "--quiet", ...written], { stdio: "inherit" });
  console.log(`repacked ${written.length} files with oxipng.`);
} else {
  console.log("note: oxipng is not installed, so the files are larger than they need to be. Run `mise install`.");
}
