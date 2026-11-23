# Corrections de l’audit

## Metassur — 18 novembre 2026

- [x] Rétablir la source agences sans changer les cinq fiches existantes ; ajouter Metassur et ses neuf prestations FR/AR, coordonnées et logo officiels confirmés.
- [x] Réutiliser la fiche et l’annuaire ; ajouter liens par prestation/ville, demande qualifiable, sélection manuelle de trois prestataires maximum et envoi email explicite sans crédits.
- [x] Ajouter une gestion réservée aux administrateurs puisque aucun back-office n’existe ; lecture/écriture protégées côté serveur et RLS, zones et prestations configurables.
- [x] Vérifier dépôt public, filtres, SEO et RTL desktop/mobile, 13 tests ; conserver /annuaire et /ar/annuaire hors indexation/sitemap, sans publier le site. Test supprimé après contrôle.
- [ ] Tester édition, qualification et transmission connecté : aucun compte applicatif existant et création du compte de test non autorisée ; un administrateur doit se connecter puis être habilité explicitement. Aucun rôle admin attribué automatiquement.

## Positionnement acquisition clients & achat automatique — 30 octobre 2026

- [x] Accueil FR/AR : positionnement « plateforme d’acquisition clients et de visibilité », retrait des volumes de leads par forfait (« Jusqu’à 5 / 15 / 36 leads ») et de « NOS 3 PROMESSES » ; crédits présentés comme utilisables librement (visibilité, campagnes, opportunités). Les « jusqu’à 3 devis » côté clients sont conservés.
- [x] Section « Achat automatique » FR/AR, question FAQ et formulaire prestataire de l’accueil : mode d’achat, zone d’intervention et budget mensuel, enregistrés dans `need_details` et détaillés dans l’email.
- [ ] Colonnes dédiées pour ces critères : la migration doit être appliquée via Lovable (les migrations poussées par git ne le sont pas, cf. tables agences absentes).
- [ ] Moteur réel d’attribution et de débit des crédits : nécessite les comptes prestataires et un solde de crédits.

## Audit technique SEO — 23 octobre 2026

- [x] Examiner les pages, liens, réponses HTTP, balises et sitemap ; corriger les groupes Googlebot/Bingbot sans changer le design ni les exclusions volontaires.
- [x] Vérifier les corrections et fournir un rapport distinguant les défauts du site des états rapportés par Google.
- [ ] Diagnostiquer les 134 occurrences : bloqué par l’absence d’exports des URL concernées, connexion Search Console refusée.
- [ ] Ajouter les fiches d’agences au sitemap : source permanente rétablie le 18 novembre ; extension à traiter séparément. Sitemap actuel conservé, sans changement des exclusions annuaire FR/AR.

## Offre du premier mois — 10 places

- [x] 26 octobre 2026 : titre remplacé par « Plus que quelques places pour profiter du 1er mois offert » en FR/AR ; compteur et mentions du nombre conservés.
- [x] 26 octobre 2026 : « quelques places » affiché partout — compteur, formulaire prestataires et mentions précises, en FR/AR ; plus aucun nombre visible.

- [x] Remplacer l’ancienne limite et afficher un compteur de 10 places en FR/AR.
- [x] Vérifier les six pages concernées sur mobile et ordinateur, tester la limite et préparer la demande de publication.

- [x] Retirer les cartes « الإشهار » (Publicité) et « الاستثمار » (Investissement) de la grille des métiers de l’accueil FR et AR.

- [x] Corriger l’offre et les cartes IA en FR et AR.
- [x] Corriger les langues, les métiers arabes, les villes et l’aide Santé (25 villes confirmées).
- [x] Corriger l’accessibilité des logos et les liens des footers. Les pages /services/<slug> sont des fiches d’agences, pas des métiers : garder les ancres des métiers sans page dédiée ; Nettoyage ouvre sa page FR/AR.
- [x] Exclure uniquement annuaire FR/AR de l’indexation et du sitemap ; vérifier hreflang régionaux dans le HTML reçu.
- [x] Vérifier les 22 pages FR/AR, les changements de langue et l’aide conditionnelle, sans erreur ; préserver design, H1, tarifs, mentions légales et Powered by HoverSwitch.
- [x] Rediriger en permanence /annaire vers /annuaire (301), sans autre changement ; adresse hors sitemap.

## Pré-lancement : retirer la date de lancement

- [x] Retirer la date de lancement (1er novembre 2026) et le compte à rebours des 8 emplacements, en FR et en AR, avec les textes validés.
- [x] Vérifier l’ouverture du lien Instagram (page.ma01) depuis les pieds de page, mobile et ordinateur

## Parcours personnalisé → préinscription

- [x] Bouton « Je réserve ma place gratuitement » après le parcours IA : préremplit activité + ville dans le formulaire prestataire et mesure les clics ; parcours réel vérifié.

## Avantages partenaires

- [x] Créer la page « Avantages partenaires » FR/AR : recherche par activité et ville, exemples fictifs validés, bouton « Demander cette offre » vers le formulaire prestataire et suivi des clics.
- [x] Vérifier les filtres, le préremplissage et les clics dans les deux langues, sur téléphone et ordinateur ; demander la publication de cette page et du bouton du parcours personnalisé.
- [x] Quick wins batch 1/4 (client journey): funnel tracking, hero buttons, 3-step client forms with CNDP consent, confirmation
- [x] Wire contact_lead, view_credit_balance, track_lead_status in the provider space.
- [x] Quick wins batch 2/4: directory métier+ville filters, uniform cards/profiles, quote form on every agency, empty-state request
- [x] Quick wins batch 3/4: provider auth, admin agency link, isolated lead statuses, read-only credit availability, FR/AR end-to-end tests; separate commit, no publication.
- [ ] Quick wins batch 4/4: Arabic entry and language equivalents, direct GTM events, directory/profile/cleaning SEO, old URL handling, bilingual smoke tests; separate commit, no publication.
- [ ] Capture all visible quick-wins surfaces at 390px and 1366px, with a committed screenshot index.

Batch 3 verified: own-agency RLS reads and RPC actions, admin account linking, real client → provider qualification, required unsuccessful closure, FR/AR at 390/1366, sign-out guard, saved-request success despite failed email. Migration: `0004_provider_accounts_and_lead_workflow.sql`. Hosted email delivery/settings and a real credit ledger are not verified; no credit ledger exists.
