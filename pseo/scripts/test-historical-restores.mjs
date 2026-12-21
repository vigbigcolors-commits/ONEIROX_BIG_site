import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const publicDir = path.join(root, "public");
const slugs = [
  "dreaming-about-someone-you-havent-seen-in-years",
  "dream-about-someone-texting-you-meaning",
  "dream-about-someone-you-dont-talk-to-anymore-meaning",
  "dream-about-big-snake-meaning-interpretation",
  "dream-about-a-dog-in-your-house",
  "dream-about-someone-confessing-love-meaning",
  "dream-about-someone-ignoring-you-meaning",
  "dream-about-saving-a-dog",
  "dream-about-head-injury-meaning",
  "dream-about-someone-helping-you-meaning",
];
const restoredRedirects = new Set([
  "/dreaming-about-someone-you-havent-seen-in-years/",
  "/dream-about-big-snake-meaning-interpretation/",
  "/dream-about-a-dog-in-your-house/",
  "/dream-about-saving-a-dog/",
]);
const batch2 = [
  "dream-about-meeting-someone-new-meaning",
  "dream-about-a-black-dog-meaning-interpretation",
  "dream-about-winning-the-lottery-meaning",
  "dream-about-being-caught-cheating-in-exam",
  "dream-about-a-dog-barking-at-you-meaning-interpretation",
];
const batch2Hubs = {
  "dream-about-meeting-someone-new-meaning": "dreams/recurring-dreams/",
  "dream-about-a-black-dog-meaning-interpretation": "dreams/dogs/",
  "dream-about-winning-the-lottery-meaning": "dreams/money-and-wealth/",
  "dream-about-being-caught-cheating-in-exam": "dreams/exam-anxiety-dreams/",
  "dream-about-a-dog-barking-at-you-meaning-interpretation": "dreams/dogs/",
};
for (const slug of batch2) {
  slugs.push(slug);
  restoredRedirects.add(`/${slug}/`);
}
const redirects = fs.readFileSync(path.join(publicDir, "_redirects"), "utf8");
const sitemap = fs.readFileSync(path.join(publicDir, "sitemap-core.xml"), "utf8");
const failures = [];

for (const slug of slugs) {
  const url = `https://oneirox.com/${slug}/`;
  const file = path.join(publicDir, slug, "index.html");
  if (!fs.existsSync(file)) {
    failures.push(`${slug}: missing static page`);
    continue;
  }
  const html = fs.readFileSync(file, "utf8");
  if ((html.match(/<h1\b/gi) || []).length !== 1) failures.push(`${slug}: expected one H1`);
  if ((html.match(/<link\s+rel="canonical"/gi) || []).length !== 1 || !html.includes(`href="${url}"`)) {
    failures.push(`${slug}: missing self-canonical`);
  }
  if (!html.includes('name="robots" content="index,follow"')) failures.push(`${slug}: not index,follow`);
  if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(`${slug}: missing title`);
  if (!/<meta\s+name="description"\s+content="[^"]+">/i.test(html)) failures.push(`${slug}: missing description`);
  if (!html.includes('<div class="dm-prose dm-prose--gold">')) failures.push(`${slug}: missing static article body`);
  if (!sitemap.includes(`<loc>${url}</loc>`)) failures.push(`${slug}: absent from core sitemap`);
}

for (const source of restoredRedirects) {
  if (new RegExp(`^${source.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "m").test(redirects)) {
    failures.push(`${source}: redirect remains`);
  }
}

const expectedInbound = [
  ["dreams/recurring-dreams/index.html", "/dreaming-about-someone-you-havent-seen-in-years/"],
  ["dreams/snakes/index.html", "/dream-about-big-snake-meaning-interpretation/"],
  ["dreams/dogs/index.html", "/dream-about-a-dog-in-your-house/"],
  ["dreams/dogs/index.html", "/dream-about-saving-a-dog/"],
];
for (const [file, href] of expectedInbound) {
  const html = fs.readFileSync(path.join(publicDir, file), "utf8");
  if (!html.includes(`href="${href}"`)) failures.push(`${file}: missing contextual link to ${href}`);
}

// Batch 2: editorial, link and live-target checks.
const urlExists = (href) => {
  const clean = href.split("#")[0].split("?")[0];
  if (!clean.startsWith("/")) return true;
  const target = path.join(publicDir, clean);
  return fs.existsSync(path.join(target, "index.html")) || (fs.existsSync(target) && fs.statSync(target).isFile());
};
for (const slug of batch2) {
  const html = fs.readFileSync(path.join(publicDir, slug, "index.html"), "utf8");
  const title = (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || "";
  const decoded = title.replace(/&amp;/g, "&");
  if (decoded.length > 60) failures.push(`${slug}: title is ${decoded.length} chars (max 60)`);
  if (!html.includes("By Vigen G.R.") || !/Updated <time datetime="\d{4}-\d{2}-\d{2}">/.test(html)) failures.push(`${slug}: missing author/updated date`);
  if (!html.includes('"dateModified"') || !html.includes('"author"')) failures.push(`${slug}: JSON-LD lacks author/dateModified`);
  if (/the sentence this dream/i.test(html)) failures.push(`${slug}: template block remains`);
  if (/\sstyle=|<script(?![^>]*ld\+json)|onx-faq/i.test(html)) failures.push(`${slug}: inline styling or scripts remain`);
  if (/Lieberman|dorsal striatum|Cartwright|Bowlby|karmic|inheritance error/i.test(html)) failures.push(`${slug}: unverified claim remains`);
  if (/(died|dead|deceased|dying)/i.test(slug) && !/crisis (help)?line/i.test(html)) failures.push(`${slug}: missing crisis-line sentence`);
  if (/(died|dead|deceased)/i.test(slug) && !/(not|no|nothing)[^.<]{0,80}(message|contact|communicat)/i.test(html)) failures.push(`${slug}: must state the dream is not a message or contact from the deceased`);
  if (/Walker|ventral striatum|Jerningham|Churchill/i.test(html)) failures.push(`${slug}: unverified claim remains`);
  const main = (html.split('<section class="dm-related"')[1] || "").split("</section>")[0];
  const hrefs = [...main.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  const internal = [...new Set(hrefs.filter((h) => h.startsWith("/")))];
  if (!internal.includes("/" + batch2Hubs[slug])) failures.push(`${slug}: missing link to hub`);
  const near = internal.filter((h) => h !== "/" + batch2Hubs[slug] && !h.startsWith("/#") && h !== "/dreams/" && h !== "/");
  if (near.length < 2 || near.length > 4) failures.push(`${slug}: expected 2-4 related article links, found ${near.length}`);
  for (const h of internal) if (!urlExists(h)) failures.push(`${slug}: internal link is not live: ${h}`);
  // Related links must be indexable. Lottery is a known exception: the money cluster has no indexable sibling article yet.
  if (slug !== "dream-about-winning-the-lottery-meaning") {
    for (const h of internal) {
      const target = path.join(publicDir, h, "index.html");
      if (fs.existsSync(target) && /name="robots" content="noindex/.test(fs.readFileSync(target, "utf8"))) failures.push(`${slug}: related link is noindex: ${h}`);
    }
  }
  // "What science says" block: before the interpretation, 100-150 words, labelled, every cited PMID listed in Sources.
  {
    const sciStart = html.indexOf("<h2>What science says</h2>");
    const firstScenario = html.indexOf("<h2>Common scenarios</h2>");
    if (sciStart < 0) failures.push(`${slug}: missing "What science says" block`);
    else {
      if (firstScenario >= 0 && sciStart > firstScenario) failures.push(`${slug}: science block must come before the interpretation`);
      const rest = html.slice(sciStart + "<h2>What science says</h2>".length);
      const sci = rest.slice(0, rest.indexOf("<h2>"));
      const n = sci.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
      if (n < 100 || n > 150) failures.push(`${slug}: science block is ${n} words (need 100-150)`);
      if (!/ESTABLISHED\./.test(sci) && !/SUPPORTED HYPOTHESIS\./.test(sci)) failures.push(`${slug}: science block lacks an evidence label`);
      if (!/SPECULATIVE \/ ONEIROX INTERPRETATION\./.test(sci)) failures.push(`${slug}: science block lacks the SPECULATIVE label`);
      // Brain-region words (amygdala, thalamus, prefrontal) are allowed only inside this block and the Sources list,
      // only with an evidence label and a PMID in the same paragraph, and only about the character of the experience.
      const REGION = /amygdal|thalam|prefrontal|hippocamp|insula|cingulate/i;
      const outsideSci = html.replace(sci, "").split("<h2>Sources</h2>")[0];
      if (REGION.test(outsideSci.replace(/<head>[\s\S]*?<\/head>/, ""))) failures.push(`${slug}: brain-region word outside the science block`);
      for (const para of sci.split(/<\/p>/)) {
        if (!REGION.test(para)) continue;
        if (!/(ESTABLISHED|SUPPORTED HYPOTHESIS|SPECULATIVE)/.test(para)) failures.push(`${slug}: region mentioned without an evidence label`);
        if (!/PMID \d+/.test(para)) failures.push(`${slug}: region mentioned without a source`);
        if (/(hippocamp|insula|cingulate)/i.test(para)) failures.push(`${slug}: region outside the allowed set (amygdala, thalamus, prefrontal)`);
        if (/(snake|dog|chase|chased|exam|job|stranger|water|relative|lottery)[^.]{0,80}(because of|caused by|produced by|generated by)[^.]{0,40}(amygdal|thalam|prefrontal)/i.test(para) || /(amygdal|thalam|prefrontal)[^.]{0,60}(rehears|represent|encod|stands for|means that|is why you dreamed|chose)/i.test(para)) failures.push(`${slug}: region linked to dream content or meaning`);
      }
      if (/rehears(ed|ing) (this|the|a)|your brain (wanted|was trying)|amygdala (was )?(rehears|processing this)/i.test(sci)) failures.push(`${slug}: forbidden intent formula in science block`);
      const sourcesPart = html.split("<h2>Sources</h2>")[1] || "";
      for (const m of sci.matchAll(/PMID (\d+)/g)) if (!sourcesPart.includes(`pubmed.ncbi.nlm.nih.gov/${m[1]}/`)) failures.push(`${slug}: PMID ${m[1]} cited but not in Sources`);
    }
  }
  const hub = fs.readFileSync(path.join(publicDir, batch2Hubs[slug], "index.html"), "utf8");
  if (!hub.includes(`href="/${slug}/"`)) failures.push(`${batch2Hubs[slug]}: hub does not link back to /${slug}/`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Historical restores OK: ${slugs.length} pages`);
