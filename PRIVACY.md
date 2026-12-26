# Politique de confidentialité de Scionos Capture

[Français](PRIVACY.md) · [English](PRIVACY.en.md) · [Español](PRIVACY.es.md) · [Deutsch](PRIVACY.de.md)

**1.6.0 — en préparation, non publiée.**

Le [Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) est le seul canal officiel de distribution et de mise à jour. [GitHub](https://github.com/ScioNos/Scionos-Capture) héberge le code source et la documentation.

**Scionos Capture traite vos données sur votre appareil.** L’extension n’envoie ni captures, ni projets, ni URL, ni données de navigation à eyelo SA, à ScioNos ou à des tiers. Elle fonctionne sans compte, sans publicité, sans télémétrie et sans bibliothèque chargée à distance.

## Données utilisées

Vous déclenchez chaque capture de l’onglet actif. Vous pouvez annuler le compte à rebours. L’extension utilise les pixels visibles et la disposition de la page pour délimiter la sélection et assembler les vues successives lors du défilement. Elle relève le titre et l’URL au début de la capture et enregistre la date et l’heure.

Aucune couche de texte issue de la structure de la page capturée (DOM) ne passe dans le projet ou le PDF, même si vous rouvrez un ancien projet. L’extension ne réutilise pas les anciens blocs de texte.

La reconnaissance optique de caractères (OCR) est facultative et désactivée à chaque ouverture du dialogue d’export. Elle fonctionne entièrement sur l’appareil avec le moteur et les modèles inclus dans l’extension. L’OCR ne reçoit que les pixels finaux de la composition, après masques solides et rognages, jamais l’image d’origine avant ces modifications. Les mots et leurs positions sont traités en mémoire pour le seul PDF demandé. L’extension n’envoie aucune image ni aucun texte reconnu et ne conserve pas de copie séparée du résultat.

L’éditeur traite les images que vous importez ou collez, les projets que vous ouvrez et les éléments de votre composition, dont les annotations, titres, légendes, étapes, sources et dates. La copie d’une image dans le presse-papiers se fait à votre demande.

Le diagnostic local est désactivé par défaut. Si vous l’activez explicitement, il conserve en mémoire des informations techniques comme les étapes de traitement, les durées, les dimensions et les volumes de données. Il n’enregistre ni contenu de page, ni image, ni URL et ne transmet aucun rapport.

## Stockage et durée de conservation

Le navigateur conserve les captures temporaires et la bibliothèque dans sa base de données locale (IndexedDB).

- L’extension supprime les **fragments de capture** après assemblage ou après 15 minutes sans activité.
- **La capture et ses métadonnées** restent disponibles tant qu’un onglet éditeur associé est ouvert, même après rechargement ou au-delà de 15 minutes. L’extension les supprime à la fermeture du dernier onglet associé. Une capture sans éditeur peut être supprimée 15 minutes après sa création.
- Vous choisissez les **projets à enregistrer dans la bibliothèque**, avec leurs images, annotations, paramètres, métadonnées et vignettes. Par défaut, ils n’expirent pas (0 jour). Vous pouvez choisir 7, 30 ou 90 jours. La durée s’applique aux prochains enregistrements ou mises à jour, sans modifier les échéances existantes. L’extension supprime automatiquement les projets expirés. Le quota est réglable de 64 à 1 024 Mio, avec 256 Mio par défaut.
- IndexedDB conserve les **préférences de la bibliothèque**. La langue et le délai de capture (0, 3, 5 ou 10 secondes) restent dans `chrome.storage.local`. Le lien entre l’onglet éditeur et la capture ne dure que le temps de la session du navigateur (`chrome.storage.session`).

Si le navigateur est suspendu, le nettoyage peut attendre son réveil. L’extension vérifie de nouveau les onglets ouverts et les échéances à la reprise et au redémarrage.

## Projets et exports

Dans le panneau **Document**, le réglage **Sources et liens enregistrés** s’applique aux projets et aux exports. Il ne modifie pas l’URL de la capture temporaire. Le projet mémorise ce choix et les réglages de présentation du PDF, y compris le mode image uniquement, mais ni l’activation de l’OCR, ni la langue de reconnaissance, ni les résultats.

- `sanitized` (par défaut) retire les paramètres de requête et le fragment de l’URL.
- `none` exclut les sources et les liens.
- `full` conserve les paramètres de requête et le fragment.

Seules les URL HTTP(S) sont retenues. L’extension retire toujours les noms d’utilisateur et mots de passe intégrés à ces URL. Un export direct depuis la bibliothèque utilise toujours `sanitized`. Changer de réglage ne restaure pas les informations retirées d’un projet enregistré et ne modifie pas les copies précédentes.

Appliquez ou annulez les modifications en attente avant d’enregistrer ou d’exporter.

**Pour cacher une information confidentielle, utilisez un masque solide.** Le flou est un effet visuel. À l’enregistrement en bibliothèque ou dans un fichier `.scionos`, les masques solides et les rognages deviennent définitifs dans la copie enregistrée. Un masque supprime les annotations antérieures qu’il touche. Un rognage intègre les annotations antérieures à l’image. Les autres annotations peuvent rester modifiables.

### PDF et impression

- **PDF standard** : le texte des captures et des annotations reste dans l’image. Les titres, légendes, en-têtes et pieds de page peuvent rester recherchables. Le titre du document figure aussi dans les métadonnées et les sources affichées peuvent être des liens actifs.
- **PDF avec OCR** : le PDF direct peut en plus contenir une couche invisible de texte reconnu, consultable par recherche ou extraction. Elle peut inclure des données sensibles visibles dans les images, même avec `none`, et contenir des erreurs ou des omissions. Quiconque reçoit le PDF reçoit aussi cette couche.
- **PDF image uniquement** : les titres, légendes, en-têtes et pieds de page deviennent aussi des pixels. L’extension désactive l’OCR et n’ajoute ni couche de texte, ni lien actif, ni titre du document dans les métadonnées du PDF direct. Les informations visibles restent lisibles et le nom du fichier peut reprendre le titre.
- **Imprimer (sans OCR)** : l’extension ouvre le dialogue du navigateur sans lancer l’OCR. Vérifiez la destination choisie et les informations que le navigateur ou le service d’impression peut ajouter.

Avant de partager un projet, un export (PNG, JPEG, WebP, HTML, Markdown/ZIP ou PDF) ou une impression, vérifiez les images, les chemins des URL, les titres, les légendes et les dates. Même sans lien, ils peuvent révéler des informations personnelles.

## Suppression et sauvegardes

Vous pouvez supprimer les projets un par un ou vider la bibliothèque. Pour effacer les données de l’extension, utilisez la gestion des extensions du navigateur ou désinstallez Scionos Capture.

Si vous souhaitez garder une sauvegarde, exportez le projet au format `.scionos` et vérifiez que le téléchargement a abouti. Le nettoyage et la désinstallation ne suppriment pas les fichiers enregistrés séparément. Vous décidez où les conserver, avec qui les partager et quand supprimer chaque copie.

## Responsable et contact

**eyelo SA** (IDE CHE-108.174.302), canton de Vaud, Suisse, édite Scionos Capture sous la marque [ScioNos](https://scionos.ch).

Pour toute question de confidentialité, écrivez à [info@eyelo.ch](mailto:info@eyelo.ch). Pour signaler une vulnérabilité, suivez exclusivement la [procédure de signalement](SECURITY.md).

*Historique 1.5.4 — Publiée sur GitHub le 14 décembre 2026 ; version 1.5.4 affichée sur la fiche Chrome Web Store, mise à jour le 15 décembre 2026.*
