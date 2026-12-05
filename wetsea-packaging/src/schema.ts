import { z } from "zod";

// --- Fact taxonomy (WetSeaTech directive) ---
// Canonical definition: brand/editorial_voice.md § "Hiérarchie de preuve",
// echoed in MASTER_DIRECTIVES.md as "Epistemic Separation". One axis only —
// how well established a claim is. [IDEOLOGICAL] is deliberately absent: it
// describes framing, a different axis, and the canon's stance on ideology is
// to reject it, not to publish a "fait marquant" wearing that label.
export const FACT_LABELS = ["OBSERVED", "INFERRED", "HYPOTHETICAL", "UNKNOWN"] as const;

export const FaitSchema = z.object({
  label: z.enum(FACT_LABELS),
  fait: z.string(),
  // MUST equal one sources_or[].document (referential integrity, enforced in validator).
  source_ref: z.string(),
});

export const SourceSchema = z.object({
  document: z.string(),
  auteur: z.string(),
  date: z.string(),
  claim: z.string(),
  fait_associe: z.string(),
});

export const ChapitreSchema = z.object({
  timestamp: z.string(), // MM:SS — validated downstream
  titre: z.string(),
});

// The editorial subset the model generates. Length/format/domain rules are NOT
// expressed here (structured-output JSON Schema can't carry maxLength/pattern/minItems);
// they live in validator.ts and drive the retry loop.
export const EditorialKitSchema = z.object({
  titre: z.string(),
  hook_intro: z.string(),
  faits_marquants: z.array(FaitSchema),
  ecran_de_fin_cta: z.string(),
  sources_or: z.array(SourceSchema),
  chapitrage_youtube: z.array(ChapitreSchema),
});
export type EditorialKit = z.infer<typeof EditorialKitSchema>;

// Brand invariants — never model-generated, merged in after generation.
export const BRAND = {
  WetSeaTech: {
    project: "WetSeaTech",
    tone_flags: ["analytical", "restrained_irony"],
    // Hard-rejected by the validator. Sources, in order below:
    //  · notebooklm/directives.md § ANTI-AI LANGUAGE FILTER "Forbidden expressions"
    //  · prompts/script_template.md + channels/youtube.md — banned CTA wordings
    //  · channels/youtube_titles.md — banned clickbait formulas
    // "de plus," carries its comma on purpose: that is the mechanical connector
    // the canon bans, while the bare bigram also means "more than" ("un câble de
    // plus de 5 000 km"), which is legitimate and must not be rejected.
    // The canon's separate "Avoid vague words" list is NOT here — see VAGUE_WORDS.
    forbidden_phrases: [
      "il est important de noter",
      "en conclusion",
      "en résumé",
      "de plus,",
      "dans un monde où",
      "à l'ère de",
      "incroyable",
      "magique",
      "révolutionnaire",
      "moreover",
      "furthermore",
      "game changer",
      "in conclusion",
      "n'oubliez pas de liker",
      "smash the",
      "si vous avez aimé",
      "like et abonnez-vous",
      "vous ne croirez pas",
      "la vérité sur",
      "incontournable", // not canon-sourced: pipeline-originated, kept for continuity
    ],
    color_palette: { primary: "#0A1A2B", secondary: "#2A2F36", accent: "#5E8FA3" },
    visual_style: "technical_documentary",
  },
} as const;

/**
 * The canon's SECOND tier: notebooklm/directives.md says "Avoid vague words",
 * a deliberately weaker verb than the "Forbidden expressions" above. They are
 * steered in the generation prompt, not hard-rejected, for two reasons: the
 * canon does not forbid them, and "critique" is a load-bearing term of this
 * channel's own subject ("infrastructure critique", "chemin critique") — a
 * hard ban would reject correct copy.
 *
 * Deliberately outside BRAND: assembleKit() spreads BRAND into every kit, and
 * this list is guidance for the model, not an invariant to publish.
 */
export const VAGUE_WORDS = [
  "important",
  "essentiel",
  "critique",
  "optimiser",
  "améliorer",
  "renforcer",
] as const;

export type Channel = keyof typeof BRAND;

export function assembleKit(
  channel: Channel,
  sujet: string,
  langue: string,
  editorial: EditorialKit,
) {
  return {
    ...BRAND[channel],
    content_type: "video_script",
    sujet,
    langue,
    ...editorial,
  };
}
