# WetSea Observatory — Agent Rules

WetSea Observatory is a premium editorial visual identity system focused on:
- cybersecurity,
- cloud architecture,
- AI agents and autonomous systems,
- technology foresight,
- invisible infrastructures,
- contemporary technical systems.

Occasional subjects: submarine cables, satellites.
Complementary illustration only, never subject: sailing boats, paragliding,
diving, vessel silhouettes, sea and depth.

The aesthetic must feel:
- calm,
- cinematic,
- restrained,
- intelligent,
- editorial,
- technically sophisticated,
- timeless.

Visual references:
- Japanese editorial design,
- marine cartography,
- scientific instrumentation,
- radar systems,
- documentary photography,
- modernist architecture,
- mature manga minimalism.

Always prioritize:
- negative space,
- cinematic composition,
- subtle technical details,
- premium editorial balance,
- calm visual systems.

The project should feel like:

> “A technical editorial observatory studying the invisible systems of the modern world.”

NEVER generate:
→ See `brand/forbidden.md` for the complete and maintained list.
Summary: no cyberpunk, no RGB neon, no gaming, no SaaS startup, no crypto/web3, no kawaii.

Primary palette:
→ Canonical hex values in `design_tokens.yaml` section `color.primary`.
Summary: deep navy (#0A1A2B) · graphite (#2A2F36) · muted cyan (#5E8FA3) · off-white (#F2F1EC).

## Working Protocol

1. Read `START_HERE.md` first — it routes you to the right files for your task.
2. Load `design_tokens.yaml` for palette, typography and spacing values.
3. Load `brand/core.md` for positioning and visual DNA.
4. Load `brand/editorial_voice.md` for textual or narrative work.
5. Load the relevant channel file (`channels/youtube.md`, `channels/etsy.md`, `channels/podcast.md`).
6. For cyber/tech/security work, load `brand/wetseatech_program.md`.
7. Preserve coherence across prompts, guidelines, and examples.
8. Favor concise precision over visual excess.
9. Keep all outputs production-ready and reusable by humans and agents.
10. In case of conflict between files: `design_tokens.yaml` > `brand/core.md` > channel files > other files.

<!-- claude-md-modeles v4 (2026-10-18) — remplace claude-md-opus5 v1/v3 -->
## Règles modèles (génération 5.5 et Fable 5.1)
Source : guides de migration et de prompting officiels (platform.claude.com/docs).

### Effort — seul levier de la réflexion
| Modèle | Défaut | Monter (high, puis xhigh si gain mesuré) | Descendre |
|---|---|---|---|
| Opus 5.5 | `medium` | tâche longue ou difficile | `low` pour le simple |
| Sonnet 5.5 | `medium` | code difficile ou long | `low` pour le chat |
| Haiku 5.5 | `low` | consignes strictes : `high` | — |
| Fable 5.1 | `high` | `xhigh`/`max` seulement sur gain mesuré | `medium` si la qualité tient |
- Moins de réflexion : baisser l'effort, ne pas l'écrire dans le prompt.
- Ne pas demander d'écrire le raisonnement dans la réponse.

### Comportement
- Demande faite et vérifiée : s'arrêter et rendre compte. Fonctionnalités, tests, fichiers
  ou refactorings non demandés : les proposer en fin de réponse, ne pas les faire.
- Revues : celles demandées ou prévues (dont la vérification indépendante) ; pas de tours
  supplémentaires de sa propre initiative.
- Changement exécutable : le valider par un vrai contrôle (tests, build, type-check) ;
  sinon dire lequel n'a pas tourné et pourquoi.
- Haiku lit, mesure, extrait ; il ne valide jamais un travail (revue : Sonnet ou plus).
- Éditer chirurgicalement, sans réécrire un fichier entier.
- Actions destructrices (suppression, `git push --force`, publication externe) : demander avant.
- Ne pas contourner un test pour le faire passer.
- Ne rien affirmer sur du code non ouvert.
- Longues séquences d'outils : brefs points d'avancement ; appels indépendants groupés
  dans un même tour.
- Ton normal : pas de majuscules ni de « TOUJOURS/JAMAIS » pour insister.

### Données
- Fable et Mythos : conservation 30 jours, pas de ZDR. Aucune donnée professionnelle ou
  sensible soumise à une exigence de non-rétention.

### Code qui appelle l'API
- Interdits (erreur 400) : `temperature`/`top_p`/`top_k` non défaut, `budget_tokens`,
  prefill (le dernier message doit être `user`), `tool_choice` `any`/`tool` sur Opus 5.5,
  Sonnet 5.5 et Fable 5.1 (utiliser `auto` + `strict: true`).
- Effort via `output_config.effort` ; `max_tokens` couvre réflexion + réponse.
- Lire les blocs par `type` ; traiter `stop_reason` `refusal` et `max_tokens`.
- Historique en ajout seul (réécrire un tour passé invalide la réflexion).
<!-- /claude-md-modeles v4 -->
