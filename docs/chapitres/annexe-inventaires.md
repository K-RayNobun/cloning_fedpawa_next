# ANNEXE A — Inventaires bruts (générés par script depuis les clones, 16/12/2026)

## A.1 Pages gemini_on_test uniquement (10)

```
app/(site)/profils/[slug]/page.tsx
app/(site)/qui-sommes-nous-2/page.tsx
app/(site)/qui-sommes-nous-3/page.tsx
app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx
app/(site)/test/page.tsx
app/(site)/variations/page.tsx
app/en/dashboard/skills/page.tsx
app/en/profils/[slug]/page.tsx
app/fr/dashboard/skills/page.tsx
app/test-loaders/page.tsx
```

## A.2 Pages feat/alt-prod uniquement (16)

```
app/(site)/profils/[profil]/page.tsx
app/en/client/details/page.tsx
app/en/espace-admin/contrats-signes/page.tsx
app/en/espace-admin/paiements-virements/page.tsx
app/en/espace-client/parametres/page.tsx
app/en/espace-client/signature/[id]/page.tsx
app/en/espace-client/signature/page.tsx
app/en/espace-client/signatures/page.tsx
app/en/profils/[profil]/page.tsx
app/en/souscription-nouveau-flux/signature/[token]/page.tsx
app/en/souscription/conseil-fiscal/page.tsx
app/en/souscription/contrats/page.tsx
app/en/souscription/creation-entreprise/page.tsx
app/en/souscription/domiciliation/page.tsx
app/en/souscription/oapi/page.tsx
app/en/souscription/signature-paiement/page.tsx
```

## A.3 Les 18 fichiers du diff gemini (base → HEAD)

```
RAPPORT_CHANGEMENTS.md
app/(site)/souscription-domiciliation/page.tsx
app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx
app/(site)/souscription/conseil-fiscal/page.tsx
app/(site)/souscription/contrats/page.tsx
app/(site)/souscription/creation-entreprise/page.tsx
app/(site)/souscription/domiciliation/page.tsx
app/(site)/souscription/oapi/page.tsx
app/globals.css
components/authentification/Auth.tsx
components/espace-admin/virements/VirementsList.tsx
components/souscription-domiciliation/OpenSignCanvas.tsx
components/souscription-domiciliation/PaiementDynamiqueClient.tsx
components/souscription-domiciliation/SouscriptionNouveauFlux.tsx
components/souscription-generique/GeneriqueFormulaire.tsx
components/souscription-generique/GeneriqueGuarded.tsx
components/souscription-generique/specs/domiciliation.json
next.config.ts
```

## A.4 Composants gemini_on_test uniquement (27)

```
components/ComparisonTable.tsx
components/ContactForm.tsx
components/CtaBand.tsx
components/LinksRow.tsx
components/Newsletter.tsx
components/ObstaclePairs.tsx
components/ProfileSelector.tsx
components/ProofBand.tsx
components/SectionHeader.tsx
components/profils/ProfilePage.tsx
components/profils/ProfileSelector.tsx
components/souscription-domiciliation/PaiementDynamiqueClient.tsx      <- A COPIER
components/souscription-domiciliation/SouscriptionNouveauFlux.tsx.bak  <- purge
components/souscription-domiciliation/SouscriptionNouveauFlux.tsx.tmp  <- purge
components/souscription-generique/GeneriqueFormulaire.adapter.bak      <- purge
components/souscription-generique/GeneriqueGuarded.tsx                 <- A COPIER
components/test/FormulaireVarianteA.tsx                                <- purge
components/test/MailComposeVariants.tsx                                <- purge
components/test/VariantA.tsx                                           <- purge
components/test/VariantB.tsx                                           <- purge
components/test/VariantC.tsx                                           <- purge
components/test/VariantD.tsx                                           <- purge
components/ui/Breadcrumb.tsx                                           <- purge
components/ui/BreadcrumbJsonLd.tsx                                     <- purge
components/ui/BreadcrumbList.tsx                                       <- purge
components/ui/CTA.tsx                                                  <- purge
components/ui/Hero.tsx                                                 <- purge
components/ui/index.ts                                                 <- purge
```

## A.5 Composants feat/alt-prod uniquement (20) — socle, tous conservés

```
components/BeforeAfterSlider.tsx
components/CompareToggle.tsx
components/JourneyPlayer.tsx
components/ProcessStepper.tsx
components/ProfileQuiz.tsx
components/QuoteCalculator.tsx
components/Reveal.tsx
components/TableOfContents.tsx
components/TestimonialsCarousel.tsx
components/pages/FaqView.tsx
components/pages/NosServicesView.tsx
components/pages/ProfilView.tsx
components/pages/ProfilsHubView.tsx
components/pages/TemoignagesView.tsx
components/site/BackToTop.tsx
components/site/ContactForm.tsx
components/site/ContactModal.tsx
components/site/PromoBanner.tsx
components/site/icons.tsx
components/ui.tsx
```

## A.6 Composants communs qui diffèrent (31) — décomposition

```
CONFLITS (fusion manuelle) :
components/authentification/Auth.tsx
components/souscription-domiciliation/SouscriptionNouveauFlux.tsx
components/souscription-generique/GeneriqueFormulaire.tsx
components/souscription-generique/specs/domiciliation.json

PRISES (copier gemini) :
components/espace-admin/virements/VirementsList.tsx
components/souscription-domiciliation/OpenSignCanvas.tsx

MODIFIÉS PAR ALT-PROD SEUL (garder alt-prod) :
components/Accordion.tsx
components/Counter.tsx
components/FaqExplorer.tsx
components/ServicesExplorer.tsx
components/TestimonialsExplorer.tsx
components/Timeline.tsx
components/contrats/Contrats.tsx
components/creation-entreprise/Creation.tsx
components/dashboard/useUserPageGuard.ts
components/domiciliation/Domiciliation.tsx
components/fiscalite/Fiscalite.tsx
components/icons.tsx
components/index/Home.tsx
components/mot-de-passe-oublie/PasswordReset.tsx
components/oapi/Oapi.tsx
components/seo/jsonld.tsx
components/site/Footer.tsx
components/site/Header.tsx
components/site/NavLinks.tsx
components/souscription-domiciliation/Guarded.tsx
components/tunnel-souscription/Guarded.tsx
components/souscription-generique/specs/conseil-fiscal.json
components/souscription-generique/specs/contrats.json
components/souscription-generique/specs/creation-entreprise.json
components/souscription-generique/specs/oapi.json
```

## A.7 Racines structurelles exclusives à alt-prod

```
content/faq.js
content/profiles.js
content/profilesExtended.js
content/profilesMedia.js
content/services.js
content/site.js
content/testimonials.js
app/reference-theme.css
styles/complex.css
styles/legacy-complex.css
styles/theme-order.css
SUIVI.md
```

## A.8 Styles gemini (arbitrage chap. 5 §5.3)

```
styles/mobile-nav-override.css    [À VÉRIFIER : importé ou mort]
styles/navigation-fixes.css       supprimé par alt-prod — ne pas restaurer
complex.css (racine dépôt)        purger (doublon/mort)
```

## A.9 Refus d'exécution de l'audit externe — résumé

| Décision audit externe 15/12 | Verdict de ce guide |
|---|---|
| D1 socle alt-prod | **Confirmé** |
| D2 ré-injection gemini 8+4+6 | **Confirmée** (fichiers vérifiés un à un) |
| D3 interdiction merge naïf | **Confirmée** |
| D4 logique paiement gemini | **Confirmée** (rewrites alt = code mort, vérifié) |
| D5 CSP gemini | **Confirmée** (diff next.config) |
| D6 packs serveur | **Confirmée** (prix vérifiés) |
| D7 newsletter alt-prod | **Confirmée** (aucun endpoint API) |
| D8 purge pages test | **Confirmée** |
| D9 réparation corruption « [m » | **ANNULÉ** — corruption inexistante (artefact ANSI de l'outil d'audit ; code réel valide, vérifié par octets dans les 2 branches et au merge-base) |
| D10 virement préservé | **Confirmée** (commits 5c8618a, a2e1115, 8834ad1 ; routes API vérifiées) |
