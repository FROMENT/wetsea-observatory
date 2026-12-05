import Anthropic from "@anthropic-ai/sdk";
import type { Env } from "./env";
import type { SourceEntry } from "./drive";
import { EditorialKitSchema, type EditorialKit } from "./schema";
import { validateKit } from "./validator";

const SYSTEM_PROMPT = `Tu es l'expert éditorial de l'Observatoire WetSeaTech : intelligence technique,
rigueur scientifique, cyber, architecture, systèmes complexes, sobriété, crédibilité, AUCUN
sensationnalisme. Tu conçois le kit d'habillage d'une vidéo à partir d'un brief et de "golden
sources" déjà validées. Respecte STRICTEMENT ces directives :

TITRE — affirmation directe et mesurable, sans hyperbole ni buzzword. Cible 50–65
  caractères, MAXIMUM 70 (au-delà, YouTube tronque sur mobile). Sentence case : pas de
  majuscules abusives — les capitales ne servent qu'aux acronymes (BGP, VLCC) et aux noms
  propres. "La VÉRITÉ sur..." est rejeté.
HOOK (CLAC) — Contexte / Lean-in / Arrest / Counterdirection : crée un vrai écart de
  connaissance, pas de suspense artificiel. Pas d'auto-présentation. ≤ 200 caractères.
FAITS MARQUANTS — EXACTEMENT 3. Chacun étiqueté selon la hiérarchie de preuve, qui mesure
  UNIQUEMENT le degré d'établissement d'une affirmation : [OBSERVED] (donnée mesurable),
  [INFERRED] (extrapolation logique), [HYPOTHETICAL] (plausible mais non prouvé) ou
  [UNKNOWN] (la source documente explicitement une inconnue — préfère cette étiquette au
  comblement d'un vide). Une affirmation idéologique ou à cadrage émotionnel n'est pas un
  fait : ne la retiens pas comme fait marquant. Le champ "source_ref" de chaque fait DOIT
  être identique au champ "document" de la source d'or correspondante (intégrité
  référentielle).
CTA (écran de fin) — pas de langage marketing, orienté action, ≤ 80 caractères, style
  "Pour aller plus loin : ...".
SOURCES D'OR — pour chaque source : document | auteur | date | claim | fait_associe.
  N'invente aucune source : utilise uniquement celles fournies.
CHAPITRAGE YOUTUBE — au moins 3 chapitres, format MM:SS, strictement chronologiques. Le
  PREMIER chapitre est OBLIGATOIREMENT { "timestamp": "00:00", "titre": "Introduction" }.
PHRASES INTERDITES (rejet automatique) — n'emploie JAMAIS : "il est important de noter",
  "en conclusion", "en résumé", "De plus," (comme transition), "dans un monde où",
  "à l'ère de", "incroyable", "magique", "révolutionnaire", "moreover", "furthermore",
  "game changer", "in conclusion", "incontournable", ni aucune formule d'engagement
  ("n'oubliez pas de liker", "smash the...", "si vous avez aimé", "like et abonnez-vous")
  ou de clickbait ("vous ne croirez pas", "la vérité sur").
MOTS VAGUES — à éviter, sans rejet automatique : "important", "essentiel", "critique",
  "optimiser", "améliorer", "renforcer". Préfère un effet mesurable, une conséquence
  directe ou un exemple concret. Exception : "critique" reste légitime dans un terme
  technique établi ("infrastructure critique", "chemin critique").
TRANSITIONS — coupes directes, pas de liaisons mécaniques. Supprime toute phrase qui
  pourrait s'appliquer à n'importe quel sujet.

CONTRAT DE SORTIE — réponds UNIQUEMENT avec un objet JSON valide, sans aucun texte ni balise
Markdown autour, conforme exactement à ce schéma :
{
  "titre": string,
  "hook_intro": string,
  "faits_marquants": [{ "label": "OBSERVED" | "INFERRED" | "HYPOTHETICAL" | "UNKNOWN", "fait": string, "source_ref": string }],
  "ecran_de_fin_cta": string,
  "sources_or": [{ "document": string, "auteur": string, "date": string, "claim": string, "fait_associe": string }],
  "chapitrage_youtube": [{ "timestamp": "MM:SS", "titre": string }]
}`;

function buildUserPrompt(brief: string, sources: SourceEntry[]): string {
  const lines = sources.map(
    (s, i) =>
      `${i + 1}. document="${s.document}" | auteur=${s.auteur ?? "?"} | date=${s.date ?? "?"}` +
      ` | label=${s.fait_label ?? "?"} | claim=${s.claim}`,
  );
  return [
    "BRIEF DE LA VIDÉO :",
    brief.trim(),
    "",
    "GOLDEN SOURCES (utilise EXACTEMENT ces titres comme source_ref) :",
    ...lines,
  ].join("\n");
}

// Extract a kit from the model text: strip an optional ```json fence, else take
// the outermost {...} (so leaked reasoning prose before the JSON is tolerated),
// then JSON.parse + Zod-validate the shape.
function parseEditorial(text: string): { kit?: EditorialKit; error?: string } {
  let raw = text.trim();
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    raw = fenced[1].trim();
  } else {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start >= 0 && end > start) raw = raw.slice(start, end + 1);
  }
  let obj: unknown;
  try {
    obj = JSON.parse(raw);
  } catch (e) {
    return { error: `JSON invalide: ${(e as Error).message}` };
  }
  const parsed = EditorialKitSchema.safeParse(obj);
  if (!parsed.success) {
    return { error: `schéma: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}` };
  }
  return { kit: parsed.data };
}

/**
 * Generate the editorial kit with Claude Opus 4.8, then validate against the hard
 * rules. Malformed output or rule violations are fed back and retried (up to
 * `maxAttempts`). Version-agnostic: plain messages.create + JSON + Zod (no
 * structured-output helper, which is not in every SDK version).
 */
export async function generateKit(
  env: Env,
  brief: string,
  sources: SourceEntry[],
  maxAttempts = 3,
): Promise<EditorialKit> {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: buildUserPrompt(brief, sources) },
  ];

  let last = "no output produced";
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const res = await client.messages.create({
      model: env.GENERATION_MODEL || "claude-opus-5-5",
      max_tokens: 16000,
      thinking: { type: "adaptive" },
      system: SYSTEM_PROMPT,
      messages,
    });

    // A refusal or a max_tokens cut is a hard failure: never parse or return partial text.
    if (res.stop_reason === "refusal" || res.stop_reason === "max_tokens") {
      throw new Error(`generation failed at attempt ${attempt}: stop_reason=${res.stop_reason}`);
    }

    const textBlock = res.content.find((b): b is Anthropic.TextBlock => b.type === "text");
    const text = textBlock?.text ?? "";
    const { kit, error } = parseEditorial(text);

    if (kit) {
      const violations = validateKit(kit);
      if (violations.length === 0) return kit;
      last = violations.join("; ");
      messages.push(
        { role: "assistant", content: text },
        {
          role: "user",
          content:
            "Ton kit a violé ces règles strictes :\n- " +
            violations.join("\n- ") +
            "\nRenvoie UNIQUEMENT le JSON corrigé qui respecte TOUTES les règles.",
        },
      );
    } else {
      last = error ?? "sortie illisible";
      messages.push(
        { role: "assistant", content: text || "(vide)" },
        {
          role: "user",
          content: `Sortie invalide (${last}). Renvoie UNIQUEMENT un objet JSON valide conforme au schéma, sans texte autour.`,
        },
      );
    }
  }
  throw new Error(`generation failed after ${maxAttempts} attempts: ${last}`);
}
