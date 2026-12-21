/**
 * Restores five more historical WordPress articles at their original URLs.
 *
 * Unlike batch 1, the article bodies are edited, evidence-labelled versions of
 * the author's text kept in pseo/content/historical-restores/. The WordPress
 * export is only used to confirm each slug exists and to read its original
 * publish date. Internal links are rebuilt here (hub + live related pages).
 *
 * Usage: node pseo/scripts/build-historical-restores-batch2.mjs <wp-posts.json>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const input = process.argv[2];
if (!input) throw new Error("Usage: node pseo/scripts/build-historical-restores-batch2.mjs <wp-posts.json>");

const MODIFIED = "2026-12-16";
const AUTHOR = "Vigen G.R.";

export const pages = [
  {
    slug: "dream-about-meeting-someone-new-meaning",
    title: "Dream About Meeting Someone New",
    description: "What a dream about meeting someone new can reflect: unfamiliar situations, new roles, or parts of yourself. A grounded guide, not a prediction.",
    lead: "A dream about meeting someone new does not predict that you will meet that person. It is more useful to read it as a scene about something unfamiliar, such as a new situation, role, or side of yourself, and about how you reacted to it.",
    answer: "Start with how the person made you feel: curious, drawn in, uneasy, or unsure. That reaction usually says more about the dream than the stranger's face does.",
    hub: ["/dreams/recurring-dreams/", "Recurring dreams"],
    related: [
      ["/dreaming-about-someone-you-havent-seen-in-years/", "Dreaming about someone you haven't seen in years"],
      ["/dream-about-someone-helping-you-meaning/", "Dream about someone helping you"],
      ["/dream-about-someone-texting-you-meaning/", "Dream about someone texting you"],
    ],
  },
  {
    slug: "dream-about-a-black-dog-meaning-interpretation",
    title: "Dream About a Black Dog",
    description: "How to read a dream about a black dog: colour, behaviour, distance, and your own history with dogs, without diagnosis or prediction.",
    lead: "A black dog in a dream has no fixed meaning. The colour is often linked with something unlit or unspoken, such as a mood or a subject you have been avoiding, but how the dog behaved and your own history with dogs matter more than the colour.",
    answer: "Notice whether the dog stood still, followed, approached, or was yours. A calm presence suggests something you are aware of but keep at a distance. A threatening one raises a different question.",
    hub: ["/dreams/dogs/", "Dream about dogs"],
    related: [
      ["/dream-about-a-dog-in-your-house/", "Dream about a dog in your house"],
      ["/dream-about-a-dog-barking-at-you-meaning-interpretation/", "Dream about a dog barking at you"],
      ["/dream-about-saving-a-dog/", "Dream about saving a dog"],
    ],
  },
  {
    slug: "dream-about-winning-the-lottery-meaning",
    title: "Dream About Winning the Lottery",
    description: "What a lottery-win dream can reflect: relief, wishes, or a stuck situation. It is not a prediction or a reason to play.",
    lead: "Dreaming of winning the lottery is not a sign that you will win, and it is not advice to play. A more useful question is what the win relieved or changed in the dream.",
    answer: "Pay attention to the feeling at the moment of winning: relief, excitement, disbelief, or emptiness. It usually points to what you hope would change, which is rarely only money.",
    hub: ["/dreams/money-and-wealth/", "Dreams about money and wealth"],
    related: [
      ["/dreams/money-and-wealth/finding-money/", "Dream about finding money"],
      ["/dreams/money-and-wealth/losing-wallet/", "Dream about losing your wallet"],
      ["/dreams/money-and-wealth/debt-chase/", "Dream about being chased over debt"],
    ],
  },
  {
    slug: "dream-about-being-caught-cheating-in-exam",
    title: "Dream About Being Caught Cheating in an Exam",
    description: "Why a dream about being caught cheating in an exam often reflects fear of being found out, and how to read who caught you.",
    lead: "A dream about being caught cheating in an exam is often less about dishonesty than about the fear of being found out: feeling that you are performing at a level you do not feel you have earned.",
    answer: "Look at who caught you and how you reacted, including any relief. Those details say more than the exam itself and point to the waking situation the dream may be echoing.",
    hub: ["/dreams/exam-anxiety-dreams/", "Exam anxiety dreams"],
    related: [
      ["/dreams/anxiety-dreams/", "Anxiety dreams"],
      ["/dreams/being-late/", "Dreams about being late"],
      ["/dreams/naked-in-public/", "Dreams about being naked in public"],
    ],
  },
  {
    slug: "dream-about-a-dog-barking-at-you-meaning-interpretation",
    title: "Dream About a Dog Barking at You",
    description: "How to read a dream about a dog barking at you: the target of the barking, your reaction, and why it is a signal rather than a prediction.",
    lead: "A dog barking at you in a dream is better read as a signal than as an attack. Something is asking for attention, and what the dog faces (you, a door, something unseen) shows where. It is not a warning about real events.",
    answer: "Recover what the dog was facing and what you did about the barking. Whether you listened, tried to quiet it, or got used to it often mirrors how you treat a doubt while awake.",
    hub: ["/dreams/dogs/", "Dream about dogs"],
    related: [
      ["/dream-about-saving-a-dog/", "Dream about saving a dog"],
      ["/dream-about-a-black-dog-meaning-interpretation/", "Dream about a black dog"],
      ["/dream-about-a-dog-in-your-house/", "Dream about a dog in your house"],
    ],
  },
];

function esc(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function longDate(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

export function pageHtml(entry, body, published) {
  const url = `https://oneirox.com/${entry.slug}/`;
  const pageTitle = `${entry.title} | Oneirox`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: entry.title,
    description: entry.description,
    url,
    mainEntityOfPage: url,
    datePublished: published,
    dateModified: MODIFIED,
    author: { "@type": "Person", name: AUTHOR },
    publisher: { "@type": "Organization", name: "Oneirox", url: "https://oneirox.com/" },
  };
  const hubLink = `<a href="${entry.hub[0]}">${esc(entry.hub[1])}</a>`;
  const relatedItems = entry.related.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(entry.description)}">
  <link rel="canonical" href="${url}">
  <meta name="robots" content="index,follow">
  <link rel="stylesheet" href="/css/fonts.css">
  <link rel="stylesheet" href="/dreams/assets/dream-meaning.css">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body class="dm-body">
  <header class="dm-top"><a class="dm-brand" href="/">Oneirox</a><nav class="dm-nav" aria-label="Dream Meaning"><a href="/dreams/">Dream Meaning</a><a href="/lab/">Lab</a><a href="/#lab-search">Lab Search</a></nav></header>
  <main class="dm-main">
    <p class="dm-breadcrumb"><a href="/">Oneirox</a> · <a href="/dreams/">Dream Meaning</a> · ${hubLink} · ${esc(entry.title)}</p>
    <h1 class="dm-title">${esc(entry.title)}</h1>
    <p class="dm-lead">${esc(entry.lead)}</p>
    <section class="dm-signal" aria-label="A direct answer"><span class="dm-signal__tag">A DIRECT ANSWER</span><p>${esc(entry.answer)}</p></section>
    <p class="dm-breadcrumb">By ${esc(AUTHOR)} · Updated <time datetime="${MODIFIED}">${longDate(MODIFIED)}</time></p>
    <div class="dm-prose dm-prose--gold">
${body}
    </div>
    <section class="dm-related" aria-label="Related reading"><h2>Related reading</h2><p>More on this topic: ${hubLink}</p><ul>${relatedItems}</ul></section>
    <p class="dm-disclaimer">This article is for reflection and education. It is not medical, mental-health, or financial advice, and a dream does not diagnose or predict anything.</p>
  </main>
  <footer class="dm-foot"><a href="/dreams/">Dream Meaning</a> · <a href="/mechanics/rem/">REM mechanics</a> · <a href="/somatic/">Somatic utilities</a> · <a href="/#lab-search">Lab Search</a></footer>
</body>
</html>
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const posts = JSON.parse(fs.readFileSync(input, "utf8"));
  for (const entry of pages) {
    const post = posts.find((item) => item.slug === entry.slug);
    if (!post) throw new Error(`Missing WordPress article: ${entry.slug}`);
    const body = fs.readFileSync(path.join(root, "pseo/content/historical-restores", `${entry.slug}.html`), "utf8").trim();
    const published = String(post.date).slice(0, 10);
    const dir = path.join(root, "public", entry.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), pageHtml(entry, body, published));
  }
  console.log(`Restored ${pages.length} historical pages (batch 2).`);
}
