# Scionos Capture 1.5.4 — Chrome Web Store

Mise à jour de la [fiche existante](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) de l’éditeur Eyelo SA. Catégorie « Outils pour les développeurs ». Conserver le même identifiant et la distribution existante.

## Descriptions

Les descriptions courtes proviennent de `appDesc` dans le paquet. Les textes complets sont prêts à copier dans les champs de chaque langue.

- [Français](store-assets/listing-fr.txt)
- [English](store-assets/listing-en.txt)
- [Español](store-assets/listing-es.txt)
- [Deutsch](store-assets/listing-de.txt)

## Captures de la version 1.5.4

Cinq visuels de 1 280 × 800 pixels illustrent la [composition](store-assets/screenshot-real-1-composition-v1.5.4.png), la [bibliothèque](store-assets/screenshot-real-2-bibliotheque-v1.5.4.png), [l’export PDF](store-assets/screenshot-real-3-export-v1.5.4.png), la [sélection](store-assets/screenshot-real-4-selection-v1.5.4.png) et la [fenêtre de capture](store-assets/screenshot-real-5-popup-v1.5.4.png). Les exemples en français utilisent des données fictives. La sélection est montrée avant acquisition avec un transfert simulé. La fenêtre de capture est ouverte dans un onglet à sa largeur native.

Le [générateur](scripts/generate-real-store-assets.mjs) produit les images et [leurs empreintes SHA-256](store-assets/screenshots-real-v1.5.4.json) avec un profil temporaire.

## Liens

- Site : https://scionos.ch
- Code source : https://github.com/ScioNos/Scionos-Capture
- Assistance : https://github.com/ScioNos/Scionos-Capture/issues
- Confidentialité : https://github.com/ScioNos/Scionos-Capture/blob/main/PRIVACY.md
- Contact : info@eyelo.ch

## But unique et permissions

**But unique :** capturer le contenu visible d’une page web à la demande de l’utilisateur, puis l’annoter, le composer, le conserver et l’exporter localement.

- `activeTab` : accéder temporairement à l’onglet choisi après activation explicite pour acquérir ses pixels.
- `scripting` permet d’activer la sélection, le défilement et les contrôles de géométrie dans la page choisie.
- `storage` conserve la langue, le délai de capture et les associations temporaires entre captures et éditeurs. Les préférences de bibliothèque sont dans IndexedDB.
- `unlimitedStorage` : stocker localement les grandes captures, les fragments et les projets de bibliothèque sans échec du quota standard ; un quota applicatif configurable limite la bibliothèque.
- `alarms` : nettoyer les captures orphelines et transferts abandonnés et supprimer les projets de bibliothèque dont la durée de conservation a expiré.

Le paquet inclut tout le code exécuté. Aucun script distant ni télémétrie. L’extension traite les pixels, le titre, l’URL, les images importées, les annotations et les projets localement. Elle ne transmet pas ces données à l’éditeur ou à des tiers. Les captures natives n’ajoutent aucune couche de texte de la page aux projets ou PDF. Les fichiers exportés restent sous le contrôle de l’utilisateur.

## Parcours de vérification pour la boutique

Aucun identifiant ni compte applicatif n’est nécessaire.

1. Installer l’extension et ouvrir une page web ordinaire. Depuis la barre d’outils, tester les cinq modes et confirmer les sélections. Essayer le délai de 3 secondes et son annulation. Les pages internes du navigateur et les boutiques d’extensions sont protégées et ne sont pas capturables.
2. Modifier une capture, sélectionner et déplacer une annotation, puis exporter une image. Ouvrir Imprimer/PDF pour vérifier les réglages de mise en page. Utiliser un masque solide pour les données confidentielles.
3. Depuis la popup, ouvrir une nouvelle composition. Importer deux images locales, les réordonner, choisir une disposition, ajouter titres et légendes, puis essayer PNG, JPEG, WebP, HTML et Markdown/ZIP.
4. Enregistrer un projet .scionos, fermer l’éditeur et rouvrir le fichier. Les annotations prises en charge restent éditables ; les masques et rognages enregistrés sont définitifs. Les projets v1 restent lisibles avec annotations aplaties.
5. Enregistrer explicitement dans la bibliothèque, rechercher, renommer, dupliquer, rouvrir et supprimer le projet. Vérifier les durées 0, 7, 30 ou 90 jours et le quota configurable de 64 à 1 024 Mio (256 Mio par défaut). 0 jour signifie sans expiration automatique.
6. Vérifier que le mode « PDF image uniquement » convertit aussi les titres et légendes en pixels. Annuler un export avec Échap, puis réessayer.
7. Vérifier les quatre langues depuis le menu de langue. Passer à un autre onglet en pleine capture et confirmer que l’opération est interrompue.

## Distribution

Utiliser `scionos-capture-v1.5.4.zip`, après comparaison avec le fichier `.sha256` joint à la [release GitHub](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4). Le minimum déclaré est Chrome 106. Les cinq permissions restent inchangées depuis la 1.5.2.
