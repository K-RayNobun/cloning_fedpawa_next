# Kit E2E — mission fusion FEDPAWA (`feat/fusion`)

Kit de recette reconstruit et committé (décisions A.6, B.9, D.5, K.7) :
**les scripts et helpers sont versionnés, les sorties ne le sont pas**
(`e2e/artifacts/` est gitigné).

## Contenu

| Fichier | Rôle |
|---|---|
| `mail_sink/mail_sink.py` | Sink SMTP + interface HTTP JSON sur **:8090** (multiplexés). Intercepte les mails de Laravel, réécrit `https://www.fedpawa.com` → `http://127.0.0.1:3000`, expose les liens réécrits à Playwright. Reconstruction du composant perdu (réponses B.1-B.9). |
| `check_prix.py` | Test de cohérence **D6** statique (décision D.5) : compare `specs/domiciliation.json` avec les 3 grilles serveur. Échoue au moindre écart. |
| `helpers.py` | Constantes (ports, comptes de test), sélecteurs dérivés du code réel de `feat/fusion`, helper `attendre_mail()` (polling sink, ex-B.8), assertion dynamique D6 (N.5). |
| `e2e_nominal.py` | Scénario nominal : connexion → souscription domiciliation (?pack=) → 5 étapes → signature → lien e-mail réécrit → paiement MoMo → signature. Vérifie BUG-001 (1 seul POST /souscription) et le prix D6 à l'étape paiement. |
| `e2e_virement.py` | Scénario virement D10 : client (init + montant + preuve) → admin (rejet motivé via `prompt()` natif, validation via `confirm()`) → bascule signature à la prochaine visite (8834ad1). |
| `fixtures/fichier_test.pdf` | Fichier PDF minimal pour les uploads KYC/preuve. |

## Environnement complet (Phase 6)

1. **Backend** (dépôt `cloned_fedpawa_api`, branche master ≥ `b10ce26` — le fix
   D6 y est fusionné) :
   - `.env` de test : `MAIL_MAILER=smtp`, `MAIL_HOST=127.0.0.1`, `MAIL_PORT=8090`,
     identifiants factices, `MAIL_ENCRYPTION=null` ; **aucun secret Campay de
     production** (M.6 — sandbox 100 %) ; `APP_URL` reste sur la production,
     c'est le sink qui réécrit (F.8).
   - `php artisan migrate:fresh && php artisan db:seed --class=E2eSeeder`
     (comptes : `client.test@fedpawa.test`, `admin.test@fedpawa.test`,
     `client.unverified@fedpawa.test` — mot de passe `E2eTest#2026`).
   - `php artisan test` d'abord (17 fichiers existent — la M.9 est résolue,
     le test `D6PackGridTest` protège le fix) ;
   - `php artisan serve` sur :8000.
2. **Sink** : `python3 e2e/mail_sink/mail_sink.py` (:8090).
3. **Front** : `.env.local` avec `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000`
   **avant le build** (variable de build Next, A.1) ; puis **un seul**
   `next build && next start` sur :3000 avant la série E2E (N.7).
   Interdiction absolue du mode dev même pour le débogage UI (A.8).
4. **Playwright** : `pip install playwright && playwright install chromium`
   (n'importe quelle version récente, A.5).

## Ordre d'exécution (plan M.3 avec les amendements de l'agent)

1. build + `php artisan test` — typecheck **non-régressif** : les erreurs
   préexistantes du socle ne bloquent pas, critère = « aucune nouvelle erreur »
   (amendement a) ;
2. `check_prix.py` (statique, gratuit) ;
3. E2E souscription nominal (`e2e_nominal.py`) ;
4. E2E e-mail → paiement (inclus dans le nominal via le sink) ;
5. **vérification visuelle mi-parcours** : page de paiement et thème navy/or
   (amendement b — L.9 risque de contraste) ;
6. E2E virement client+admin (`e2e_virement.py`) ;
7. régression visuelle sur la liste M.1 (ci-dessous).

Critère de sortie : **2 runs complets verts consécutifs** (réponse M.8)
avant le tag `fusion-v1`.

## Liste M.1 officielle (régression visuelle, figée)

Pages vérifiées à chaque session (navigation alt-prod, thème navy `#D4AF37`/or,
bandeau, tiroir mobile) :

1. `/` accueil FR ; 2. `/en` accueil EN ; 3. `/nos-services` ; 4-8. les 5 pages
services (`/domiciliation`, `/creation-entreprise`, `/conseil-fiscal`,
`/contrats`, `/oapi`) ; 9. `/souscription-domiciliation` (+ les 4
`/souscription/*`) ; 10. `/tunnel-souscription` ; 11. `/temoignages` ;
12. `/faq` ; 13. `/contact` ; 14. `/qui-sommes-nous` ; 15. `/profils` + 4
profils ; 16. `/authentification` (connexion + inscription) ;
17. `/espace-client` ; 18. `/espace-admin/paiements-virements` ;
19. page paiement dynamique `/souscription-nouveau-flux/paiement/[token]` ;
20. miroirs EN `/en/souscription/*` (garde 79af6fd).

## Sélecteurs à confirmer au premier run

Les sélecteurs de `helpers.py` sont dérivés du code réel (Auth : inputs
`name="email"`/`name="password"` ; formulaire : CTA « Procéder à la Signature → »
avec verrou « Envoi en cours… » ; PaiementDynamiqueClient : « MTN Mobile Money »
/ « Orange Money », input `type="tel"` ; VirementsList : « Valider le virement »
+ dialogues natifs `confirm()`/`prompt()`). Le déroulé exact des 5 étapes
(champs exigés par étape) est décrit par le spec
`components/souscription-generique/specs/domiciliation.json` (628 lignes) —
l'agent E.4 renvoie au spec : les scripts suivent son ordre.

## Ce qui reste hors périmètre automatisé

- tracé tactile d'OpenSignCanvas (L.10 : jamais testé, souris seulement —
  test manuel mobile ou événements tactiles Playwright) ;
- flux de vérification d'e-mail (compte `client.unverified` + lien signé
  Laravel capté par le sink — N.9 : vérifier que la signature couvre le
  chemin/paramètres, pas le host ; repli = mapping hosts local) ;
- newsletter : **point clos** — le composant n'existe que dans gemini et
  postait vers `/api/newsletter` qui n'existe nulle part (ni route Next ni
  route Laravel). Il n'y a rien à tester ; le CSS orphelin restant dans
  `globals.css` est une dette documentée (D7).
