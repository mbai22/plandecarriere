# Plan de Carrière — Mbaihornom Willifred

Site web personnel présentant mon plan de carrière en **Génie Logiciel & Développement Systèmes**, avec un suivi des opportunités de formation, bourses, stages et plateformes freelance accessibles depuis le Tchad.

## 🎯 Objectif

Licence obtenue à l'Université de Dschang : poursuivre en master pour passer à **Ingénieur Logiciel professionnel** via un plan structuré en 4 étapes, en exploitant les ressources gratuites et bourses internationales.

## 📄 Pages

| Page | Description |
|---|---|
| `index.html` | Page vitrine « Ma carrière » avec bouton de connexion au dashboard |
| `dashboard.html` | Dashboard : deadlines, suivi des candidatures, compétences |
| `profil.html` | Profil personnel |
| `cv.html` | CV imprimable en deux versions (emploi / master), export PDF |
| `competences.html` | Compétences techniques |
| `objectifs.html` | Objectifs court/moyen/long terme |
| `projets.html` | Idées d'applications pour résoudre des problèmes au Tchad |
| `orientation.html` | Test d'orientation : 7 voies en informatique |
| `plan4.html` | Plan PRO (4 étapes) |
| `plan.html` | Timeline 2026-2027 |
| `plateformes.html` | Plateformes d'apprentissage |
| `certifications.html` | Certifications abordables |
| `emplois.html` | Emplois informatique au Tchad (N'Djamena) : offres, employeurs, sites |
| `urgent.html` | Opportunités avec deadlines, filtrables par voie |
| `ecoles.html` | Écoles de code gratuites |
| `grants.html` | Financements et grants |
| `bourses.html` | Bourses d'études |
| `masters.html` | Programmes Master |
| `freelance.html` | Plateformes freelance |
| `prospection.html` | Clients à contacter en janvier 2027, messages WhatsApp prêts, liste chiffrée (`prospects.enc.json`) ouverte avec un code |
| `devis.html` | Modèle de devis : services, total, acompte, export PDF |
| `modeles.html` | Catalogue PDF, affiche des packs et modèles Ramadan à montrer aux clients |
| `ressources.html` | Liens et coordonnées |

## 🎨 Structure

Toutes les pages (sauf la vitrine) utilisent la même mise en page de dashboard :
- `dashboard.css` : thème clair vert/citron et composants communs
- `app.js` : barre latérale, barre du haut et menu mobile, générés sur chaque page

Les icônes viennent de [Lucide](https://lucide.dev), chargé depuis unpkg.

## 🚀 Déploiement

Hébergé sur Vercel (https://plandecarriere.vercel.app), mis à jour à chaque push sur `main`. Site statique en HTML/CSS/JS, sans étape de build.

## 🔒 Accès

Toutes les pages du dashboard demandent un code (`app.js`). Seules la vitrine et `cv.html` s'ouvrent sans code. Seule la liste de prospection est vraiment chiffrée : les autres pages sont masquées, mais leur contenu reste lisible dans ce dépôt.

## 📱 Application installable

Le site est une PWA : on peut l'installer comme une application et il marche hors-ligne.

- **Android (Chrome)** : menu ⋮ → « Installer l'application » (ou bouton « Installer l'app » en haut des pages)
- **iPhone (Safari)** : bouton Partager → « Sur l'écran d'accueil »
- **PC (Chrome / Edge)** : icône d'installation dans la barre d'adresse

Fichiers : `manifest.webmanifest` (nom, couleurs, icônes), `sw.js` (cache hors-ligne), `assets/icons/`.
Les pages se mettent à jour toutes seules quand on est en ligne. Après avoir modifié `dashboard.css` ou `app.js`, changer `VERSION` dans `sw.js` pour que les téléphones prennent la nouvelle version. Une nouvelle page doit aussi être ajoutée à la liste `PAGES` de `sw.js`.

## 📬 Contact

- **Nom** : Mbaihornom Willifred
- **Localisation** : Tchad
- **Email** : (à renseigner)
- **GitHub** : [github.com/mbai22](https://github.com/mbai22)
