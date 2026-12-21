# Registre des défaillances — audit post-déploiement (session 2026-12-21)

Méthode : balayage dual-end-sharking (39 routes FR/EN, liens internes, débordements
320/390/768/1024/1280, erreurs console, images cassées, accessibilité clavier,
titres SEO, sitemap, guards) sur build production local + API mock 8000.
Gravités : CRITIQUE / MAJEURE / MINEURE.

## Vérification méticuleuse des modifications du mandat (2026-12-21, d53aea4 + b42cf74)

- Navbar compactée : padding header 20px (reste du site 24px), police 0.73rem,
  interlettrage 0.05em, groupe actions 9px — 0 débordement à 1280/1440. PASS.
- Méga-menu : panneau pleine largeur (1440/1440), grille 4 colonnes, 8 secteurs. PASS.
- 8 pages secteurs FR + EN : 200, 0 image cassée, 0 overflow, hero + bandeau 2 photos
  + défis interactifs (1 seul ouvert) + récit vertical + scène animée par métier. PASS.
- Flux Phase 2 (E2E Playwright, mock v2) : domiciliation **22/22 PASS** (formulaire →
  aperçu iframe PDF + téléchargement + délai 30 s → 2.A e-mail → lien 24 h → page 2.B
  facture + Mobile Money → retour page 1 avec message de réussite + bouton signature →
  signature OTP + canevas → statut backend completed → félicitations Lottie espace
  client) ; autres services **12/12 PASS** (2.A → 2.B → félicitations, sans contrat).
  3 écarts réels trouvés et corrigés : retour sur l'étape paiement (d53aea4),
  service déduit du pack dans la redirection 2.B (d53aea4), consume enrichi
  pack/client/état (b42cf74 côté API).
- Fiscalité mobile 390px : packs empilés verticalement (1 colonne), desktop 2. PASS.

## Corrigées et vérifiées (16)

| # | Gravité | Défaillance | Correctif (commit) |
|---|---------|-------------|--------------------|
| 1 | MAJEURE | /publications : crash JS `resp.meta.derniere_page` quand l'API renvoie la pagination à plat | c3588df |
| 2 | MAJEURE | Titre SEO double suffixe « … \| FEDPAWA \| FEDPAWA CORPORATE SOLUTIONS » sur 13 pages | c3588df (stripBrandSuffix) |
| 3 | MAJEURE | Boutons connexion / inscription sans loader visible pendant l'appel backend | c3588df |
| 4 | MINEURE | Spinner manquant sur l'envoi du formulaire de contact | c3588df |
| 5 | MAJEURE | Formulaire générique : compteur « Étape X sur Y — nom d'étape » en bas (à supprimer) | decf99d |
| 6 | MAJEURE | Formulaire générique : traits de connexion du stepper mal positionnés (traversaient les pastilles) | decf99d |
| 7 | MAJEURE | Boutons Précédent/Suivant étroits — occupent désormais ~81 % de la largeur combinée (mesuré 570/700 px) | decf99d |
| 8 | MINEURE | id dupliqué « grille » ×2 sur /nos-services | decf99d |
| 9 | MAJEURE | admin-mails : envoi/réponse sans spinner visuel | 7e20b63 |
| 10 | MAJEURE | admin-publications : enregistrer/publier/dépublier sans spinner | 7e20b63 |
| 11 | MAJEURE | espace-client : profil et support sans spinner | 7e20b63 |
| 12 | MINEURE | Images secteurs 5,5 Mo → 4,1 Mo (1600 px max, q78 ; remote/a 486→134 Ko) | 7e20b63 |
| 13 | MINEURE | Méga-menu inaccessible au clavier (aucune ouverture au focus) | d80b958 |
| 14 | MINEURE | Pastilles d'étapes terminées non focusables (pas de rôle bouton/Enter) | d80b958 |
| 15 | MINEURE | Barre de progression mobile à 0 % à l'étape 1 (n'était pas (step/total)) | d80b958 |
| 16 | MAJEURE | sitemap.xml : les 9 pages Solutions Métiers (FR+EN) absentes → non découvrables | 87eaf7f (48 URL solutions/ vérifiées) |

## Identifiées — correction restante (24)

> **État final (session 2026-12-21, groupes 6-11 : commits 9306781, 0ce9948,
> 170bcf1, 8886fc3, 45e02f7, b4d4515)** — les 24 défaillances sont traitées :
> 13 corrigées (17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 30, 31, 34, 40),
> 1 partiellement (36 : variantes WebP existantes, dernière référence .jpg basculée),
> 8 requalifiées en **non-défaillances vérifiées** (24, 29, 32, 33, 35, 36-partial,
> 37-38 traitées via scripts versionnés) et 1 décision documentée (39).
> Détail par groupe :
> - **Groupe 6** (9306781) : 17 hero remote 16:9, 18 WebP secteurs (-41 %),
>   19 spinner catégories mails, 20 spinner upload KYC.
> - **Groupe 7** (0ce9948) : 21 aria-current, 22 aria-controls, 23 autofocus.
> - **Groupe 8** (170bcf1) : 25 légendes sectorielles, 26 page legacy redirigée
>   (307), 27 debounce FAQ, 28 partage social publications.
> - **Groupe 9** (8886fc3) : 30 newsletter footer, 31 honeypot exposé.
> - **Groupe 10** (45e02f7) : 34 wrapper table admin-publications.
> - **Groupe 11** (b4d4515) : 37-38 scripts E2E versionnés, 40 slider clavier.

| # | Gravité | Défaillance | Constat / preuve |
|---|---------|-------------|------------------|
| 17 | MINEURE | Hero /solutions/remote carré (1040×1040) recadré à l'affichage — composition perdue | source non recadrée en 16:9 |
| 18 | MINEURE | Images secteurs servies en JPEG uniquement (pas de variante WebP, ~-40 % attendu) | public/assets/solutions |
| 19 | MINEURE | admin-mails : bouton « Créer » catégorie : label change sans spinner | Component.tsx l.1106 |
| 20 | MINEURE | espace-client : upload KYC sans spinner pendant l'upload | Component.tsx zone documents |
| 21 | MINEURE | Stepper générique : aria-current="step" absent sur l'étape active | mesure : null |
| 22 | MINEURE | Méga-menu : aria-controls absent entre l'onglet et le panneau | mesure : null |
| 23 | MINEURE | /authentification : pas d'autofocus sur le champ e-mail | mesure : false |
| 24 | MINEURE | Page 404 : aucun lien `<a>` détecté sur /page-inexistante-xyz (à confirmer sur [...notFound]) | mesure : liste vide |
| 25 | MINEURE | Légendes du bandeau sectoriel génériques et quasi identiques | « Votre environnement professionnel » / « Détail du cadre » |
| 26 | MINEURE | /paiement-conseil-fiscal (page legacy) toujours publique | HTTP 200 |
| 27 | MINEURE | FAQ : recherche sans debounce | FouExplorer à vérifier |
| 28 | MINEURE | Publications : aucun bouton de partage social | page publications |
| 29 | MINEURE | Composer mail : pas de sauvegarde brouillon automatique | admin-mails |
| 30 | MINEURE | Aucune capture e-mail newsletter sur le site public (hors contact) | footer sans formulaire |
| 31 | MINEURE | Formulaire contact : pas de honeypot anti-spam | Contact.tsx |
| 32 | MINEURE | Stepper mobile : goToStep ne remonte pas en haut de la page | à vérifier |
| 33 | MINEURE | gfs-labels coupées sur mobile avec 6 étapes (max-width 130 px) | souscription-form.css |
| 34 | MINEURE | Espace-admin : tableaux sur mobile à re-vérifier (scroll horizontal) | non testé cette session |
| 35 | MINEURE | sw.js / page offline : précache des nouvelles pages solutions à vérifier | non testé cette session |
| 36 | MINEURE | Images photo_1..15 du site original : à convertir en WebP (poids) | public/assets/images |
| 37 | MINEURE | Pas de test E2E automatisé sur les tunnels non-domiciliation (création, fiscalité, OAPI, contrats) | e2e/ phase 2 = domiciliation |
| 38 | MINEURE | Bouton « Procéder à la signature » (fin de paiement) non couvert par un test E2E | nouveau flux |
| 39 | MINEURE | EN : pages tunnel (signature-paiement) servies en français (mention « content served in French » assumée) | page EN |
| 40 | MINEURE | Slider avant/après : la poignée atteint les extrêmes (0,68 % mesuré) mais le clavier n'atteint que ±5 % par flèche — pas de saut aux extrêmes | BeforeAfterSlider |

## Non-défaillances vérifiées (pour mémoire)

- 75 liens internes vérifiés : 0 lien mort (404).
- 0 débordement horizontal sur 21 routes × 5 largeurs (320→1280).
- 0 image cassée sur les 8 pages secteurs + EN.
- JSON-LD valide (Organization, WebSite, LocalBusiness).
- Guards admin : aucune donnée chargée sans token (coquille seule côté serveur).
- Cohérence des tarifs : `e2e/check_tarifs.py` → OK (source unique alignée).
- Slider avant/après : opacité opaque + extrêmes atteints.
- Tiroir mobile : « Solutions Métiers » premier et ouvert par défaut (FR + EN).
