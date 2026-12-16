# CHAPITRE 7 — Plan de fusion fichier par fichier, avec hunks concrets

Convention : la branche cible `fusion/gemini-alt` part de `feat/alt-prod`. « Copier gemini »
= écraser le fichier cible par la version `origin/gemini_on_test`. Toute opération = 1
commit unitaire (message `fusion(cible): <fichier> — <arbitrage>`). Les sources
`gemini_on_test` et `feat/alt-prod` ne sont **jamais** modifiées.

Récapitulatif exécutable (détail ci-dessous) :

| Étape | Opérations | Fichiers |
|---|---|---|
| A | 4 AJOUTS | `paiement/[token]/page.tsx`, `PaiementDynamiqueClient.tsx`, `GeneriqueGuarded.tsx`, `RAPPORT_CHANGEMENTS.md` |
| B | 8 PRISES | `next.config.ts`, `VirementsList.tsx`, `OpenSignCanvas.tsx`, 5 × `souscription/*/page.tsx` |
| C | 6 FUSIONS | `globals.css`, `Auth.tsx`, `souscription-domiciliation/page.tsx`, `SouscriptionNouveauFlux.tsx`, `GeneriqueFormulaire.tsx`, `domiciliation.json` |
| D | PURGES | pages ×9, composants ×27, lib/content ×4, CSS ×3 (grep préalable) |
| E | 7 contre-vérifications | greps + `git diff --stat` |

## Étape A — Ajouts gemini (copie directe, alt n'a pas ces fichiers)

| # | Fichier | Pourquoi | Post-traitement |
|---|---|---|---|
| A1 | `app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx` | Cible des liens e-mail générés par l'API (`frontUrl('souscription-nouveau-flux/paiement/'.$paymentToken)`, chap. 6 §6.1) | Vérifier metadata : `robots: { index: false }` attendu (URL tokenisée — ne doit pas être indexable). Si absent, ajouter dans le commit A1 et documenter |
| A2 | `components/souscription-domiciliation/PaiementDynamiqueClient.tsx` | Client de A1 : facture + Mobile Money, appelle `POST /souscription/payment-link/consume` (public) et `/{draftId}/pay` | aucun |
| A3 | `components/souscription-generique/GeneriqueGuarded.tsx` | Garde des 5 formulaires FR (fetch `/me`) | aucun |
| A4 | `RAPPORT_CHANGEMENTS.md` | Traceabilité des fixes gemini (sessions 13–15/12) | aucun |

## Étape B — Prises gemini (alt au niveau du merge-base — copie directe sans fusion)

| # | Fichier | Fix gemini porté | Preuve « alt au merge-base » |
|---|---|---|---|
| B1 | `next.config.ts` | CSP `connect-src` toujours + origine API (D5) ; suppression des 2 rewrites `[token]` (D4) | fichier absent du diff alt `ea10a3a..origin/feat/alt-prod` |
| B2 | `components/espace-admin/virements/VirementsList.tsx` | `apiAuthGet`/`apiAuthPost` (sinon 401), `preuveUrl` calculé, boutons authentifiés (`a2e1115`) | idem |
| B3 | `components/souscription-domiciliation/OpenSignCanvas.tsx` | `setHasSignature(true)` au tracé (`daa8fa8`) | idem |
| B4 | `app/(site)/souscription/conseil-fiscal/page.tsx` | garde `GeneriqueGuarded` + service dynamique (`c45ac12`) | idem |
| B5 | `app/(site)/souscription/contrats/page.tsx` | idem | idem |
| B6 | `app/(site)/souscription/creation-entreprise/page.tsx` | idem | idem |
| B7 | `app/(site)/souscription/domiciliation/page.tsx` | idem | idem |
| B8 | `app/(site)/souscription/oapi/page.tsx` | idem | idem |

## Étape C — Les 6 fusions manuelles, hunk par hunk

Méthode commune : `diff <(git show origin/feat/alt-prod:<f>) <(git show
origin/gemini_on_test:<f>)`, classer chaque hunk « habillage » (alt) / « fonctionnel »
(gemini) / « purge » (logs), appliquer selon les tables ci-dessous, puis `npx tsc --noEmit`
sur le fichier (script `typecheck`).

### C1 — `app/globals.css` (gemini +29 lignes ; alt +6 lignes ; deux ajouts orthogonaux)

- **Partir du fichier alt** (socle, contient `@layer legacy` F1) ;
- **réinjecter le bloc gemini intégral** (29 lignes mesurées), qui est un ajout autonome :
  commentaire `/* FIX: menu déroulant "SERVICES" … */` + les règles
  `.main-nav .nav-dropdown { position: relative }`, `.main-nav .dropdown-menu` (position
  absolute, top: 100%, min-width 220px, z-index 1000, shadow) + `.dropdown-menu li a` +
  hover + `.nav-dropdown:hover/.focus-within → display:block` ;
- compatibilité vérifiée : les classes `.main-nav` et `.nav-dropdown` **existent toujours**
  dans le `NavLinks.tsx` alt (vérifié par `git grep`), les règles s'appliquent donc bien ;
- retirer la mention CSS newsletter résiduelle si présente (D7) ;
- **ne pas** restaurer `styles/mobile-nav-override.css` ni `styles/navigation-fixes.css`
  (purge D) ;
- noter : les styles virement/sous-étape 2.c **ne sont pas dans globals.css** mais dans
  `components/souscription-domiciliation/SouscriptionNouveauFlux.css`, fichier **identique**
  des deux branches (non listé dans les 31 différents) — il arrive donc gratuit avec le
  socle alt. Aucune action CSS supplémentaire pour le virement.

### C2 — `components/authentification/Auth.tsx` (hunks orthogonaux des deux côtés)

- **Partir du fichier alt** (contient : −4 `console.log [AUTH][loader]` dans `handleLogin`
  et `handleSignup`, et la conversion a11y `<a href="#">` → `<button type="button">` ×2
  dans `form-switch`) ;
- **ajouter les 2 hunks gemini**, exactement :
  1. formulaire LOGIN : `<form onSubmit={handleLogin}>` → `<form onSubmit={handleLogin}
     method="dialog">` avec le commentaire gemini (« method="dialog" : si l'utilisateur
     soumet avant la fin de l'hydratation React … le mot de passe finissait en clair dans
     l'URL (GET) ») ;
  2. formulaire SIGNUP : idem sur `<form onSubmit={handleSignup} method="dialog">` ;
- les deux séries de hunks touchent des lignes distinctes (finally / form-switch côté alt ;
  balise `<form>` côté gemini) : aucune résolution de conflit texte réelle.

### C3 — `app/(site)/souscription-domiciliation/page.tsx` (deux hunks d'1 ligne chacun)

- **Partir du fichier alt** (canonical : `SITE_URL + "/souscription-domiciliation"`) ;
- **ajouter le hunk gemini** : la constante `description` passe à « 5 étapes (entreprise,
  représentant, contact, formule & pack, documents KYC) » (alignée sur le formulaire réel
  harmonisé en C5).

### C4 — `components/souscription-domiciliation/SouscriptionNouveauFlux.tsx` (la fusion majeure)

gemini = +378/−29 depuis la base (feature virement complète + reprise d'état) ; alt = −19
(purge `console.log [BLOCAGE 8A/8B/8C]`). Le différentiel gemini est **dominant** et
testé E2E : **partir du fichier gemini**, puis :

1. **purger les 3 `console.log` restants** (lignes gemini 326 `[BLOCAGE 8A] LECTURE DRAFT
   ID`, 359 `[BLOCAGE 8B] CHARGEMENT DRAFT API`, 423 `[BLOCAGE 8C] ERREUR API APRÈS
   REDIRECTION`) — même intention que la purge alt (F-série) ; les gardes
   `DEBUG_ENABLED` ne suffisent pas (console production) ;
2. vérifier que les habillages alt de ce fichier sont couverts : le diff alt base→alt
   (−19) ne supprime que du log — **aucun habillage alt à réinjecter** ici ;
3. points fonctionnels à préserver tels quels (checklist de relecture du commit) :
   rendu de la sous-étape 2.c dans `step === 'payment'` (suppression du `&& false` d'origine),
   `init` transmet le montant, polling statut 10 s, poller dossier 15 s → bascule signature,
   reprise d'état au chargement (rejeté/validé/preuve), `emailPaymentState` remis à `idle`
   dans le `finally`, fetch preview en URL absolue `API_BASE_URL` ;
4. l'import `./SouscriptionNouveauFlux.css` (identique des deux branches) reste inchangé.

### C5 — `components/souscription-generique/GeneriqueFormulaire.tsx` (deux convergences prouvées)

gemini = +61/−35 ; alt = +34/−82. Deux **convergences** rendent la fusion plus sûre
qu'attendu :

1. **`validateFile` au niveau module : implémentations identiques octet pour octet** des
   deux branches (même `MAX_FILE_SIZE = 8 * 1024 * 1024`, même logique extension/mime,
   mêmes messages). Verdict : garder celle du fichier retenu, documenter l'équivalence
   dans le commit ;
2. **prop `onReject` sur `DropzoneGen`** : présente des deux côtés.

**Partir du fichier gemini** (il porte les correctifs fonctionnels exclusifs, testés), puis
appliquer les apports alt :

- purge des ~27 `console.log` gemini restants (les `[DRAFT]`/`[AUTH]` mesurés — alt a purgé
  les siens : aligner le fichier sur la même hygiène) ;
- les deux gardes TS alt sur `spec.gammes` : `hasGammePack && (spec.gammes?.length ?? 0) >
  0 && !form.gamme` et `const gamme = (spec.gammes ?? [])[0]` (robustesse si une spec
  secondaire n'a pas de gammes — applicable aux 5 specs consommées) ;
- le commentaire F27 alt (traçabilité de la cause racine du ReferenceError) ;
- checklist fonctionnelle gemini à préserver : `validateFile` au niveau module,
  présélection du pack `?pack=` (bloc `spec.packDetails?.[urlPack]` → `set("gamme", …)` +
  `set("pack", urlPack)`), priorité du pack URL sur le brouillon restauré
  (`if (up && spec.packDetails?.[up] && merged.pack !== up)`), suppression du doublon
  « FCFA FCFA », espace « Adresse : », titre 5 étapes harmonisé ;
- vérifier le lien DropzoneGen → `onReject={(msg) => setErrors({msg})}` toujours câblé.

### C6 — `components/souscription-generique/specs/domiciliation.json`

- **Partir du fichier gemini** (catalogue 6 packs aligné exactement sur
  `SouscriptionNouveauFluxController::PACKS_SERVER` : `national-essential` 25 000,
  `national-business` 45 000, `national-premium` 70 000, `international-essential` 50 000,
  `international-business` 110 000, `international-premium` 175 000 — vérifié ligne à ligne,
  chap. 6 §6.4) ;
- **ajouter le hunk alt** (1 ligne) : placeholder téléphone
  `"+237 6XX XXX XXX"` → `"+237 6XX XX XX XX"` (cohérence avec les 4 specs secondaires alt) ;
- interdits absolus dans le résultat final : `national-basic`, `national-pro`,
  `international-basic`, `international-pro` (catalogue ancien flux → devis 0 FCFA en
  nouveau flux), et tout prix ≠ catalogue serveur.

## Étape D — Purges (ne rien copier depuis gemini)

| D# | Catégorie | Fichiers | Garde-fou |
|---|---|---|---|
| D1 | Pages test (9) | `test/`, `variations/`, `qui-sommes-nous-2/3/`, `test-loaders/`, `profils/[slug]` FR+EN, `en|fr/dashboard/skills/` | chap. 3 zone 8 ; ne pas copier leurs composants |
| D2 | Composants rejetés (27) | `Newsletter.tsx`, `components/test/` (5), `.bak`/`.tmp` (3), `profils/ProfilePage`+`ProfileSelector`+`ProfileSelector` racine, kit vitrine (7), kit `ui/` (6) + TrustLogos sans objet | chap. 4 §4.1 |
| D3 | `lib/content/` (4) | `faq.ts`, `profiles.ts`, `services.ts`, `testimonials.ts` | importeurs purgés/réécrits alt |
| D4 | CSS gemini (3) | `complex.css` racine, `styles/mobile-nav-override.css`, `styles/navigation-fixes.css` | grep d'import préalable (chap. 5 §5.3) ; si un style manque en recette, ré-ajouter dans `globals.css` fusionné |
| D5 | Hygiène | aucun `console.log` de debug résiduel dans les fichiers C4/C5 ; aucun artefact `.bak`/`.tmp` recopié | grep étape E |

## Étape E — Contre-vérifications transversales (avant build)

1. `grep -rn "lib/content" app/ components/` → **0** ;
2. `grep -rn "components/ui'" app/ components/` (kit purgé) → 0, ou réécrit vers
   `components/ui.tsx` alt ;
3. `grep -rn "Newsletter" app/ components/ styles/ app/globals.css` → 0 import vivant ;
4. `grep -rnE '"(national|international)-(basic|pro)"' components/souscription-generique/specs/`
   → **0** ; `grep -oE '"priceFCFA": [0-9]+' specs/domiciliation.json` → exactement
   25000, 45000, 70000, 50000, 110000, 175000 ;
5. `grep -n "paiement/:token\*" next.config.ts` → **0** rewrite résiduel ;
   `grep -n "connect-src" next.config.ts` → origine API toujours incluse ;
6. `grep -rn "console\.log" components/souscription-domiciliation/ components/souscription-generique/`
   → 0 ;
7. `git diff origin/feat/alt-prod --stat` → ne doit lister **que** les fichiers A–C
   (19 fichiers : 4 + 8 + 6 = 18 + éventuels post-traitements documentés) ; tout autre
   fichier modifié = erreur de procédure.

## 7.7 Coût et ordre recommandés

Ordre d'exécution recommandé : **A (4 commits) → B (8 commits) → C (6 commits) → D (4-5
commits de purge groupés par catégorie) → E (1 commit de contre-vérification, non
modifiant)**. Chaque étape C est suivie de `npm run typecheck`. Total attendu : ~23 commits
unitaires (journal complet attendu au chap. 8 §8.5). Durée estimée pour un exécuteur sans
contexte : 2–3 h hors recette (chap. 9 : 3–4 h).
