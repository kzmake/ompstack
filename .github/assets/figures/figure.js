// Shared by the figure sources in this folder. `pnpm figures` renders each source to <name>-<lang>-<theme>.png.
// To preview one in a browser, open it with a query such as ?lang=ja&theme=dark.
//
// A source marks up three things:
//   <meta name="figure-width" content="880">   the figure's width in CSS pixels; its height follows its content
//   data-en="..." data-ja="..."                  the text of a node, per language
//   data-count="skills"                          a number that scripts/render-figures.mjs counts in the plugin tree

const query = new URLSearchParams(location.search);
const lang = query.get("lang") === "ja" ? "ja" : "en";
const root = document.documentElement;
root.lang = lang;
root.dataset.theme = query.get("theme") === "dark" ? "dark" : "light";

for (const node of document.querySelectorAll("[data-en]")) node.textContent = node.dataset[lang];
for (const node of document.querySelectorAll("[data-count]")) node.textContent = query.get(node.dataset.count) ?? "?";

const figure = document.querySelector(".figure");
figure.style.width = `${document.querySelector('meta[name="figure-width"]').content}px`;
// scripts/render-figures.mjs reads this to size the screenshot.
root.dataset.height = String(Math.ceil(figure.getBoundingClientRect().height));
