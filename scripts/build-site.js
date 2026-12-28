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
  if (!["status.html", "changelog.html", "pricing.html"].includes(meta.out)) continue;
  write(
    meta.out,
    applyShell(read(meta.file)).replaceAll('<a href="/docs">Docs</a>', "").replace("</head>", '<meta name="robots" content="noindex, follow" />\n</head>')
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

// The public showcase is a finite set of films and excerpts. Never copy a
// whole historical checkout into the public directory.
const early = path.join(root, "early");
const showcase = path.join(early, "showcase");
const dest = path.join(out, "early", "showcase");
mkdirSync(dest, { recursive: true });
for (const icon of ["favicon.ico", "apple-touch-icon.png"]) {
  cpSync(path.join(early, icon), path.join(out, "early", icon));
}
cpSync(path.join(early, "index.html"), path.join(out, "index.html"));
const staticFiles = [
  "main.js", "waitlist.js", "pages.js", "pages.css", "style.css", "mark.svg", "share.png",
  "regular.woff", "bold.woff", "heavy.woff", "mono.woff",
  "inter-license.txt", "dm-sans-license.txt", "dm-mono-license.txt",
];
const shots = ["surf", "swell", "below", "reef", "rig", "hook", "deck", "pvp", "optic", "third", "harbor"];
for (const shot of shots) {
  for (const prefix of ["", "before-"]) {
    staticFiles.push(prefix + shot + ".mp4", prefix + shot + ".jpg");
  }
}
for (const file of staticFiles) cpSync(path.join(showcase, file), path.join(dest, file));
const publicPages = ["faq", "privacy", "terms", "contact"];
for (const slug of [...publicPages, "unsubscribe"]) {
  cpSync(path.join(showcase, slug + ".html"), path.join(out, slug + ".html"));
}
const sitemapEntries = ["", ...publicPages].map(slug =>
  `  <url><loc>${SITE_URL}/${slug}</loc></url>`
).join("\n");
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries}
</urlset>`);
console.log("Built Usely waitlist with " + shots.length + " film pairs.");
