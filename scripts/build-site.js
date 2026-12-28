/**
 * Builds the static marketing site for Vercel into public/.
 * The app itself (panel, bot, RCON, signup/contact/status APIs) runs on Railway —
 * vercel.json redirects /signup, /setup, /admin, and /api there.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { renderEntries } from "../src/server/site/changelog.js";
import { renderFaq } from "../src/server/site/faq.js";
import { applyShell, PAGES, renderRobots, SITE_URL } from "../src/server/site/shell.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public");
const site = path.join(root, "src", "server", "site");
const assets = path.join(root, "assets");

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const read = (file) => readFileSync(path.join(site, file), "utf8");
const write = (file, contents) => writeFileSync(path.join(out, file), contents);

for (const meta of Object.values(PAGES)) {
  if (meta.out === "index.html") continue;
  write(
    meta.out,
    applyShell(read(meta.file)).replace("</head>", '<meta name="robots" content="noindex, follow" />\n</head>')
      .replace("<!--ENTRIES-->", () => renderEntries())
      .replace("<!--FAQ-->", () => renderFaq()),
  );
}

write("site.css", read("site.css"));
write("legal.css", read("legal.css"));
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE_URL}/</loc></url></urlset>`);
write("robots.txt", renderRobots());

cpSync(path.join(assets, "usely-logo.png"), path.join(out, "logo.png"));
cpSync(path.join(root, "early", "favicon.ico"), path.join(out, "favicon.ico"));
cpSync(path.join(root, "early", "apple-touch-icon.png"), path.join(out, "apple-touch-icon.png"));
cpSync(path.join(root, "early", "showcase", "share.png"), path.join(out, "og.png"));
cpSync(path.join(assets, "fonts"), path.join(out, "fonts"), { recursive: true });

console.log(`Marketing site built to public/ (${Object.keys(PAGES).length} pages)`);

// Swap only the public storefront during Usely early access. Retain the
// original Rust templates for the existing app and a one-commit rollback.
cpSync(path.join(root, 'early'), path.join(out, 'early'), {
  recursive: true,
  filter: source => path.basename(source) !== 'index.html',
});
cpSync(path.join(root, 'early', 'index.html'), path.join(out, 'index.html'));

// Publish the game-development guides, policies and contact forms at clean URLs.
const publicPages = ["docs", "faq", "privacy", "terms", "contact"];
for (const slug of [...publicPages, "unsubscribe"]) {
  cpSync(path.join(root, "early", "showcase", slug + ".html"), path.join(out, slug + ".html"));
}
const sitemapEntries = ["", ...publicPages].map(slug =>
  `  <url><loc>${SITE_URL}/${slug}</loc></url>`
).join("\n");
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries}
</urlset>`);
