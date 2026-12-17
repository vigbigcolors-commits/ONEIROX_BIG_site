/**
 * Checks that no 6-word phrase appears in two or more of the batch-1
 * historical articles. Compared text: lead, direct answer and article body.
 * Excluded: header/footer, byline, related-reading block, disclaimer, and the
 * "Sources" list (a shared citation is expected to be identical).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const slugs = [
  "dream-about-meeting-someone-new-meaning",
  "dream-about-a-black-dog-meaning-interpretation",
  "dream-about-winning-the-lottery-meaning",
  "dream-about-being-caught-cheating-in-exam",
  "dream-about-a-dog-barking-at-you-meaning-interpretation",
];
const N = 6;
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");

function articleText(slug) {
  const html = fs.readFileSync(path.join(root, "public", slug, "index.html"), "utf8");
  const lead = html.match(/<p class="dm-lead">([\s\S]*?)<\/p>/)[1];
  const answer = html.match(/<span class="dm-signal__tag">[^<]*<\/span><p>([\s\S]*?)<\/p>/)[1];
  let body = html.split('<div class="dm-prose dm-prose--gold">')[1].split('<section class="dm-related"')[0];
  body = body.replace(/<h2>Sources<\/h2>[\s\S]*$/, "");
  return decode(`${lead} ${answer} ${body}`.replace(/<[^>]+>/g, " "));
}

const words = (t) => t.toLowerCase().replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(Boolean);
const seen = new Map();
const counts = {};
for (const slug of slugs) {
  const w = words(articleText(slug));
  counts[slug] = w.length;
  const own = new Set();
  for (let i = 0; i + N <= w.length; i++) own.add(w.slice(i, i + N).join(" "));
  for (const g of own) {
    if (!seen.has(g)) seen.set(g, new Set());
    seen.get(g).add(slug);
  }
}
const repeats = [...seen].filter(([, set]) => set.size >= 2);
let sizeFail = false;
for (const [slug, n] of Object.entries(counts)) {
  console.log(`${slug}: ${n} words (lead+answer+body)`);
  if (n < 900 || n > 1300) {
    console.error(`${slug}: ${n} words is outside 900-1300`);
    sizeFail = true;
  }
}
if (sizeFail) process.exit(1);
if (repeats.length) {
  for (const [g, set] of repeats) console.error(`REPEAT "${g}" in: ${[...set].join(", ")}`);
  console.error(`${repeats.length} repeated ${N}-word phrases`);
  process.exit(1);
}
console.log(`No ${N}-word phrase is shared by two or more of the ${slugs.length} articles.`);
