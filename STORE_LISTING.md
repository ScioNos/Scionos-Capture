# Scionos Capture 1.6.0 — Chrome Web Store

**Préparation locale, non publiée.** Seul le Chrome Web Store est visé. Ce dossier ne confirme ni soumission ni disponibilité de la 1.6.0.

**État constaté le 23 décembre 2026 :** la [fiche publique](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) affiche la version 1.5.4, mise à jour le 15 décembre 2026. La [release GitHub v1.5.4](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4) est publiée depuis le 14 décembre 2026.

Mise à jour de la [fiche existante](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) de l’éditeur Eyelo SA. Catégorie « Outils pour les développeurs ». Conserver le même identifiant et la distribution existante.

## Descriptions

Les descriptions courtes proviennent de `appDesc` dans le paquet. Relire les quatre textes complets avant toute soumission :

- [Français](store-assets/listing-fr.txt)
- [English](store-assets/listing-en.txt)
- [Español](store-assets/listing-es.txt)
- [Deutsch](store-assets/listing-de.txt)

## Visuels historiques — version 1.5.4

Ces captures ne montrent pas les nouvelles commandes de téléchargement direct et d’OCR de la 1.6.0. Vérifier les visuels à retenir avant toute soumission.

Cinq visuels de 1 280 × 800 pixels illustrent la [composition](store-assets/screenshot-real-1-composition-v1.5.4.png), la [bibliothèque](store-assets/screenshot-real-2-bibliotheque-v1.5.4.png), [l’export PDF](store-assets/screenshot-real-3-export-v1.5.4.png), la [sélection](store-assets/screenshot-real-4-selection-v1.5.4.png) et la [fenêtre de capture](store-assets/screenshot-real-5-popup-v1.5.4.png). Les exemples en français utilisent des données fictives. La sélection est montrée avant acquisition avec un transfert simulé. La fenêtre de capture est ouverte dans un onglet à sa largeur native.

Le [générateur](scripts/generate-real-store-assets.mjs) utilise un profil temporaire. Les [empreintes SHA-256](store-assets/screenshots-real-v1.5.4.json) ci-jointes concernent uniquement les cinq visuels de la 1.5.4.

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

## Traitement des données et code embarqué

L’extension traite localement les pixels, le titre, l’URL, les images importées, les annotations et les projets. Elle ne transmet pas ces données à l’éditeur ou à des tiers. Aucun script distant ni télémétrie. Les exports restent sous le contrôle de l’utilisateur.

Le paquet contient PDFKit, la police Noto Sans, le moteur OCR Tesseract et les quatre modèles linguistiques. Le mot-clé `wasm-unsafe-eval` de la politique de sécurité autorise la compilation du WebAssembly embarqué pour l’OCR. Il n’autorise pas `eval()` en JavaScript et n’ajoute aucune permission.

Le PDF direct ne reprend pas le texte source de la page web (DOM). Sur demande explicite, l’OCR analyse les pixels finaux après masquage et rognage. Les mots reconnus peuvent être recherchés dans le PDF téléchargé. Ni le projet `.scionos` ni la bibliothèque ne conservent les résultats de l’OCR. Le choix de l’OCR n’est pas mémorisé. Le flou et le mode image uniquement ne cachent pas les données visibles : utiliser un masque solide.

## Parcours de vérification pour la boutique

Aucun identifiant ni compte applicatif n’est nécessaire.

1. Installer l’extension et ouvrir une page web ordinaire. Depuis la barre d’outils, tester les cinq modes et confirmer les sélections. Essayer le délai de 3 secondes et son annulation. Les pages internes du navigateur et les boutiques d’extensions sont protégées et ne sont pas capturables.
2. Modifier une capture, sélectionner et déplacer une annotation, puis exporter une image. Ouvrir Imprimer/PDF pour vérifier les réglages de mise en page. Utiliser un masque solide pour les données confidentielles.
3. Depuis la popup, ouvrir une nouvelle composition. Importer deux images locales, les réordonner, choisir une disposition, ajouter titres et légendes, puis essayer PNG, JPEG, WebP, HTML et Markdown/ZIP.
4. Enregistrer un projet .scionos, fermer l’éditeur et rouvrir le fichier. Les annotations prises en charge restent éditables ; les masques et rognages enregistrés sont définitifs. Les projets v1 restent lisibles avec annotations aplaties.
5. Enregistrer explicitement dans la bibliothèque, rechercher, renommer, dupliquer, rouvrir et supprimer le projet. Vérifier les durées 0, 7, 30 ou 90 jours et le quota configurable de 64 à 1 024 Mio (256 Mio par défaut). 0 jour signifie sans expiration automatique.
6. Dans **Exporter → PDF**, laisser les deux cases « PDF image uniquement » et « Reconnaissance locale du texte (OCR) » décochées. Choisir **Télécharger le PDF**. Vérifier que le fichier est créé sans ouvrir le dialogue d’impression et rechercher une légende ajoutée dans l’éditeur.
7. Importer une image contenant du texte net et fictif, masquer un mot avec un masque solide, puis activer l’OCR. Choisir la langue du texte (français, anglais, espagnol ou allemand) et télécharger le PDF. Rechercher un mot visible et vérifier que le mot masqué reste absent. La reconnaissance peut être lente ou inexacte. Si la limite de 6 millions de pixels ou de 12 000 pixels par côté de la portion analysée sur une page est dépassée, réduire la composition ou réessayer sans OCR.
8. Rouvrir la fenêtre d’export et vérifier que l’OCR est décoché. Activer **PDF image uniquement** : l’OCR est indisponible et les titres, légendes, en-têtes et pieds de page sont rendus en pixels. Tester séparément **Imprimer (sans OCR)**. Annuler un export en cours avec Échap, puis réessayer.
9. Vérifier les quatre langues depuis le menu de langue. Passer à un autre onglet en pleine capture et confirmer que l’opération est interrompue.

## Distribution — préparation 1.6.0

Archive locale attendue : `scionos-capture-v1.6.0.zip`. Comparer son empreinte à `scionos-capture-v1.6.0.zip.sha256` avant toute soumission sur la fiche existante. Les cinq permissions sont inchangées. Chrome 145 ou une version ultérieure est nécessaire pour installer l’extension ou la mettre à jour vers la version 1.6.0.

## Référence historique — 1.5.4

L’archive publiée est `scionos-capture-v1.5.4.zip` (174 278 octets), accompagnée de son fichier `.sha256` dans la [release GitHub](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4). Son empreinte SHA-256 est `9b55bdc64ff717afbe8992fc61a410786d56e3b53975b934875e1d19f632856d` ; elle a été recalculée après téléchargement et ses 35 fichiers correspondent aux sources du tag. Le minimum déclaré est Chrome 106. Les cinq permissions restent inchangées depuis la 1.5.2.
