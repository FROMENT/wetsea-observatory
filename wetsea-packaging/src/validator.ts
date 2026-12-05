import type { EditorialKit } from "./schema";
import { FACT_LABELS, BRAND } from "./schema";

const MMSS = /^\d{2}:\d{2}$/;
const len = (s: string) => [...s].length; // count code points, not UTF-16 units

// "majuscules abusives (TOUT EN MAJUSCULES = interdit)" — channels/youtube_titles.md.
// A run of 6+ capitals is the discriminator: every clickbait example the canon
// forbids trips it (VÉRITÉ, CHOQUANT, PERSONNE, INCROYABLE, SECRET, EFFONDRER)
// while every domain acronym it uses stays under it (BGP, VLCC, IETF, AS, AE).
// \p{Lu} rather than A-Z so accented capitals count.
const SHOUTING = /\p{Lu}{6,}/u;

// Phrase matching has to survive apostrophe style: the canon writes "à l’ère de"
// and "n’oubliez pas" with U+2019, while a model may emit ASCII "'" (or the
// reverse). Comparing raw, "à l’ère de" does not contain "à l'ère de" — the ban
// would silently never fire. Fold the quote variants and runs of whitespace.
const norm = (s: string) =>
  s.toLowerCase().replace(/[’‘ʼ`´]/g, "'").replace(/\s+/g, " ");

function toSeconds(ts: string): number {
  const [m, s] = ts.split(":").map(Number);
  return m * 60 + s;
}

/**
 * Returns a list of hard-rule violations. Empty list == valid.
 * These rules cannot be expressed in the structured-output JSON Schema,
 * so they are enforced here and fed back into the generation retry loop.
 */
export function validateKit(k: EditorialKit): string[] {
  const v: string[] = [];

  // 70 is the canon's hard ceiling (channels/youtube_titles.md: "Longueur
  // maximale 70", ideal 50–65) and the point where YouTube truncates on mobile.
  if (len(k.titre) > 70) v.push(`titre is ${len(k.titre)} chars (max 70)`);
  if (SHOUTING.test(k.titre))
    v.push(`titre uses abusive capitals ("${k.titre.match(SHOUTING)?.[0]}") — the canon forbids them`);
  if (len(k.hook_intro) > 200) v.push(`hook_intro is ${len(k.hook_intro)} chars (max 200)`);
  if (len(k.ecran_de_fin_cta) > 80) v.push(`ecran_de_fin_cta is ${len(k.ecran_de_fin_cta)} chars (max 80)`);

  if (k.faits_marquants.length !== 3)
    v.push(`faits_marquants must be exactly 3 (got ${k.faits_marquants.length})`);
  for (const [i, f] of k.faits_marquants.entries())
    if (!FACT_LABELS.includes(f.label as any))
      v.push(`faits_marquants[${i}].label invalid: ${f.label}`);

  const ch = k.chapitrage_youtube;
  if (ch.length < 3) v.push("chapitrage_youtube needs at least 3 chapters");
  if (ch.length === 0 || ch[0].timestamp !== "00:00")
    v.push('first chapter timestamp must be "00:00"');
  if (ch.length === 0 || ch[0].titre !== "Introduction")
    v.push('first chapter titre must be "Introduction"');

  let prev = -1;
  for (const c of ch) {
    if (!MMSS.test(c.timestamp)) {
      v.push(`chapter timestamp "${c.timestamp}" is not MM:SS`);
      continue;
    }
    const s = toSeconds(c.timestamp);
    if (s <= prev) v.push(`chapters not strictly chronological at "${c.timestamp}"`);
    prev = s;
  }

  // Referential integrity: every fact's source_ref must resolve to a golden source.
  const docs = new Set(k.sources_or.map((s) => s.document));
  for (const [i, f] of k.faits_marquants.entries())
    if (!docs.has(f.source_ref))
      v.push(`faits_marquants[${i}].source_ref "${f.source_ref}" is not a sources_or document`);

  // Editorial anti-drift: the brand canon bans certain phrases outright
  // ("n'emploie jamais ..."). The system prompt only *asks* the model to avoid
  // them; enforce it here so a drifted phrasing cannot slip through the retry
  // loop or the /publish re-validation. Scan the model-authored fields only —
  // not sources_or claims, which are verbatim external quotes.
  const authored = norm(
    [
      k.titre,
      k.hook_intro,
      k.ecran_de_fin_cta,
      ...k.faits_marquants.map((f) => f.fait),
      ...k.chapitrage_youtube.map((c) => c.titre),
    ].join("\n"),
  );
  for (const phrase of BRAND.WetSeaTech.forbidden_phrases)
    if (authored.includes(norm(phrase)))
      v.push(`forbidden phrase "${phrase}" appears in the kit (brand canon bans it)`);

  return v;
}
