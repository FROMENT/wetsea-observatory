# WetSea Observatory — Editorial Voice

**Status:** CANONICAL
**Scope:** Ton, structure narrative et discipline rédactionnelle
**Authority:** `brand/core.md` pour le positionnement de marque
**Dependencies:** `brand/core.md`, `brand/forbidden.md`
**Consumers:** Articles, scripts, tutoriels, podcasts et adaptations de canal

---

## Intention

WetSea Observatory explique les systèmes invisibles avec une voix mesurée,
technique, contemplative et globale. Le texte doit être sophistiqué mais
lisible, documentaire sans être froid, narratif sans spectacle.

Le lecteur ou l'auditeur doit sentir une intelligence d'observation : les faits
sont établis avant l'interprétation, les mécanismes sont rendus visibles, et les
conséquences sont décrites sans amplification artificielle.

---

## Modèle narratif

1. **Observation** — ce qui est visible, mesurable ou directement documenté.
2. **Système** — le mécanisme, les dépendances et les acteurs qui produisent le
   phénomène.
3. **Implication** — pourquoi le système compte, ce qu'il rend possible et où
   se trouvent ses limites.

Une production plus longue peut ajouter contradictions, conséquences,
incertitudes et décisions, mais elle doit conserver cette progression.

---

## Hiérarchie de preuve

> **Source canonique de la taxonomie de preuve.** Pour ajouter ou retirer un
> label : modifier **uniquement ce fichier**. Les autres fichiers y renvoient au
> lieu de reproduire la liste (`notebooklm/directives.md`,
> `wetsea-packaging/`). Le code l'implémente dans
> `wetsea-packaging/src/schema.ts` (`FACT_LABELS`), qui cite ce fichier.

- Séparer clairement les faits observés des interprétations.
- Préférer les sources primaires et les exemples nommés.
- Signaler les limites documentaires au lieu de combler les vides.
- Utiliser, lorsque nécessaire, les labels :
  - `[OBSERVED]` — donnée mesurable, directement documentée
  - `[INFERRED]` — extrapolation logique à partir de l'observé
  - `[HYPOTHETICAL]` — plausible mais non prouvé, signalé comme tel
  - `[UNKNOWN]` — inconnue assumée ; préférable au comblement d'un vide
- Ne jamais transformer une hypothèse en certitude narrative.

Ces quatre labels forment **un seul axe** : le degré d'établissement d'une
affirmation. Le cadrage d'une affirmation — idéologique, émotionnel, militant —
est un **autre axe** et ne constitue pas un label de preuve : la position du
canon sur l'idéologie est de l'écarter, pas de l'étiqueter puis de la publier
comme fait. Une affirmation à cadrage idéologique s'attribue à son auteur dans
le corps du texte ; elle ne devient pas un « fait marquant ».

---

## Écriture

### Titres

- Concis, analytiques et spécifiques.
- Ils révèlent le sujet sans le dramatiser.
- Ils évitent les promesses vagues et les superlatifs.

### Légendes

- Factuelles et non sensationnelles.
- Elles nomment l'objet, le lieu, le mécanisme ou la mesure utile.
- Elles n'expliquent pas ce que l'image montre déjà clairement.

### Corps

- Paragraphes structurés autour de mécanismes réels.
- Exemples concrets avant généralisation.
- Vocabulaire technique précis, défini lorsque le public peut ne pas le connaître.
- Transitions fondées sur la causalité, pas sur des formules génériques.

---

## Rythme

- Commencer par la réalité du système, pas par une présentation de soi.
- Ouvrir une lacune de compréhension légitime plutôt qu'un suspense artificiel.
- Alterner faits, mécanismes, exemples et conséquences.
- Laisser respirer le texte : la densité ne doit pas devenir une accumulation.
- Préférer une omission honnête à une précision fabriquée.

Pour les hooks, utiliser `frameworks/clac.md`.

---

## Anti-hype et anti-marketing

Éviter :

- les promesses de transformation universelle
- le langage de consultant générique
- les superlatifs sans preuve
- les injonctions promotionnelles
- les conclusions artificiellement urgentes
- les expressions de clickbait
- les appels à l'action mécaniques

Préférer :

- une source à consulter
- une question analytique
- une conséquence opérationnelle
- une limite encore inconnue
- une prochaine piste d'observation

---

## Équilibre visuel-texte

- Un titre fort.
- Une sous-structure claire.
- Des annotations limitées à ce qui améliore la compréhension.
- Aucun texte ne doit compenser un concept visuel insuffisant.
- L'espace négatif éditorial s'applique aussi à l'écriture : supprimer les
  répétitions et les transitions sans fonction.

---

## Contrôle qualité

Avant validation :

- [ ] Le sujet précis est-il identifiable dès le début ?
- [ ] Les faits et interprétations sont-ils distingués ?
- [ ] Le mécanisme central est-il expliqué ?
- [ ] Les exemples sont-ils concrets et pertinents ?
- [ ] Les limites ou inconnues sont-elles déclarées ?
- [ ] Le texte pourrait-il appartenir à une marque générique ? Si oui, réécrire.
- [ ] Le ton reste-t-il calme, technique et non promotionnel ?
