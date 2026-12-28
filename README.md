<p align="center">
  <img src="images/icon128.png" width="88" height="88" alt="Logo Scionos Capture">
</p>

<h1 align="center">Scionos Capture</h1>

<p align="center"><strong>Capturez une page. Composez un document.<br>Gardez vos données sur votre appareil.</strong></p>

<p align="center">Une extension Chrome pour annoter, assembler et partager vos captures.</p>

[Français](README.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Español](README.es.md)

[![Version](https://img.shields.io/badge/version-1.6.0-blue)](RELEASE_NOTES.md) [![Vérification](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml/badge.svg)](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml) [![Licence MIT](https://img.shields.io/badge/licence-MIT-green)](LICENSE) ![Chrome](https://img.shields.io/badge/Chrome-Manifest_V3-4285F4)

<!-- source-version --> **1.6.0 — en préparation, non publiée.**

**[Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe)** · **[Code source](https://github.com/ScioNos/Scionos-Capture)** · **[Obtenir de l’aide](https://github.com/ScioNos/Scionos-Capture/issues)**

![Éditeur Scionos Capture 1.5.4 : annotation d’une image et aperçu d’une composition horizontale](store-assets/screenshot-real-1-composition-v1.5.4.png)

*Les captures d’écran de ce guide montrent la version 1.5.4 avec des exemples locaux.*

## De la page web au document

Pour signaler un problème, capturez les étapes qui le reproduisent, numérotez-les et exportez le tout dans un seul document. Enregistrez le projet pour pouvoir le compléter plus tard.

| Capturer précisément | Expliquer et composer | Retrouver son travail |
| --- | --- | --- |
| Page entière, zone visible, sélection, région défilante ou élément au clic. | Ajoutez du texte, des flèches et des masques. Assemblez plusieurs images avec leurs titres et légendes. | Exportez un projet portable ou retrouvez-le dans la bibliothèque locale. |

**Sans compte, télémétrie ni serveur de traitement.** Les images et métadonnées restent sur l’appareil. Vous décidez de ce que vous enregistrez et partagez.

## Installer depuis le Chrome Web Store

Le [Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) est le seul canal officiel de distribution et de mise à jour. [GitHub](https://github.com/ScioNos/Scionos-Capture) héberge le code source et la documentation.

1. Ouvrez la fiche dans Chrome, vérifiez la version proposée et confirmez l’ajout de l’extension.
2. Épinglez Scionos Capture dans la barre d’outils et ouvrez une page web ordinaire.

**Compatibilité.** La version 1.6.0 nécessite Chrome 145 ou une version ultérieure. Privilégiez un navigateur à jour. Microsoft Edge reste une cible secondaire.

## De la capture au projet en trois étapes

### 1. Capturer la bonne zone

Choisissez l’un des cinq modes, ajustez la sélection par poignées ou coordonnées, puis confirmez. La sélection d’un élément permet de remonter vers son parent ou de choisir son enfant. Un délai de **3, 5 ou 10 secondes**, annulable avec **Échap**, laisse le temps de préparer un menu ou un état temporaire.

Une zone défilante peut être définie par deux points ou au clavier. Elle conserve la largeur visible choisie et assemble verticalement les portions prises en charge.

<details>
<summary>Voir la sélection et ses réglages</summary>

![Sélection ajustable : poignées, coordonnées et confirmation avant capture](store-assets/screenshot-real-4-selection-v1.5.4.png)

</details>

### 2. Annoter et composer

Importez ou collez plusieurs images, changez leur ordre et choisissez une disposition verticale ou horizontale. Ajoutez des titres, des légendes et des étapes numérotées. Réglez l’espacement, les marges et le fond.

Dessinez, surlignez ou ajoutez des flèches, des formes, du texte et des pastilles numérotées. Utilisez le zoom pour ajuster une annotation et les commandes **Annuler** et **Refaire** pour revenir sur une modification.

| Résultat souhaité | Possibilités |
| --- | --- |
| Une image à partager | Exportez en PNG, JPEG ou WebP, ou copiez l’image dans le presse-papiers. |
| Un document à consulter | Rapport HTML autonome ou Markdown accompagné de ses images dans un ZIP. |
| Un PDF ou une impression | Téléchargement direct du PDF ou impression par le navigateur sans OCR. |
| Un travail à reprendre | Exportez un projet portable `.scionos` v2. Les projets v1 restent lisibles avec les annotations intégrées aux images. |

Validez ou annulez les modifications en cours avant d’exporter. Pendant la génération du fichier, cliquez sur **Annuler** ou appuyez sur **Échap** pour interrompre l’export.

#### Quel PDF choisir ?

Dans **Exporter → PDF**, réglez le papier (A4 ou Letter), l’orientation, les marges, l’échelle et les en-têtes et pieds de page. **Télécharger le PDF** crée directement le fichier sur votre appareil, sans dialogue d’impression.

- **PDF standard** : le texte de la page capturée et des annotations reste dans l’image. Les titres, légendes, en-têtes et pieds de page peuvent rester recherchables. Les sources affichées peuvent être cliquables.
- **PDF avec OCR** : cochez **Reconnaissance locale du texte (OCR)** et choisissez une langue (français, anglais, allemand ou espagnol). L’extension peut ajouter une couche de texte recherchable à partir des seuls pixels finaux des images, après masques solides et rognages.
- **PDF image uniquement** : convertit aussi les titres, légendes, en-têtes et pieds de page en pixels, sans couche de texte ni liens actifs. Ce choix désactive l’OCR et le projet le mémorise.

**Imprimer (sans OCR)** ouvre à la place le dialogue du navigateur, même si l’OCR est coché. La destination et le résultat dépendent du navigateur et des réglages d’impression.

Scionos Capture ne reprend jamais de couche de texte de la page (DOM). L’OCR est décoché à chaque ouverture du dialogue. Le projet ne conserve ni l’activation, ni la langue de reconnaissance, ni les résultats. **Le mode image ne masque rien** : couvrez les informations sensibles avec un masque solide et vérifiez aussi les titres et sources.

<details>
<summary>Voir les réglages d’export et de présentation</summary>

![Dialogue d’export : présentation PDF, marges, orientation et pagination](store-assets/screenshot-real-3-export-v1.5.4.png)

</details>

### 3. Enregistrer et retrouver ses projets

La bibliothèque conserve les projets **sur enregistrement explicite**, au-delà de la fermeture de l’éditeur. Parcourez les vignettes, recherchez par titre ou source, puis rouvrez, renommez, dupliquez, exportez ou supprimez un projet. Attendez la confirmation d’enregistrement avant de fermer l’éditeur. Une fermeture forcée peut interrompre la sauvegarde.

Choisissez une durée de **0, 7, 30 ou 90 jours** et un quota de **64 à 1 024 Mio** — **256 Mio** par défaut. Le choix **0 jour** signifie sans expiration automatique. Un fichier portable permet de conserver une copie séparée de la bibliothèque.

![Bibliothèque locale : projets enregistrés, actions et réglages de conservation](store-assets/screenshot-real-2-bibliotheque-v1.5.4.png)

## Confidentialité et maîtrise des données

- **Traitement local.** L’extension ne transmet pas vos captures, URL ou données de navigation à ScioNos ou à un tiers. Aucun code distant n’est exécuté.
- **Conservation.** La durée choisie dans la bibliothèque s’applique aux projets enregistrés. Vous gérez séparément les copies exportées.
- **Données sensibles.** Le flou reste un effet visuel. Quand vous enregistrez un projet, les masques solides et les rognages deviennent irréversibles. L’extension supprime par précaution les annotations qui touchent une zone masquée. Après un rognage, elle intègre les annotations précédentes à l’image pour préserver leur apparence et leur ordre.
- **Sources.** Dans le panneau **Document**, `sanitized` retire par défaut les paramètres de requête et les fragments des URL. Choisissez `none` pour omettre les sources ou `full` pour les conserver. Les identifiants intégrés aux URL HTTP(S) sont toujours retirés. Ce réglage s’applique aux projets et aux exports. Les sources retirées à l’enregistrement ne sont pas récupérables. Les exports depuis la bibliothèque utilisent toujours `sanitized`, même pour les anciens projets.
- **Vérification avant partage.** Les chemins d’URL, images, titres, légendes et dates peuvent encore être sensibles. Le diagnostic est local, sur activation explicite, sans télémétrie.

Consultez la [politique de confidentialité](PRIVACY.md) et le [modèle de sécurité](SECURITY.md).

<details>
<summary>Comprendre les permissions et le stockage temporaire</summary>

| Permission | Usage |
| --- | --- |
| `activeTab` et `scripting` | Capturer l’onglet choisi et injecter les outils après une action explicite. |
| `storage` | Mémoriser langue, délai et associations temporaires. |
| `unlimitedStorage` | Stocker les images et projets volumineux sur l’appareil. La bibliothèque applique toujours son propre quota. |
| `alarms` | Nettoyer les données temporaires expirées et les projets arrivés à échéance. |

Les fragments de capture restent dans une base locale IndexedDB jusqu’à l’assemblage ou au nettoyage après quinze minutes d’inactivité. La capture finale reste disponible tant qu’un éditeur associé est ouvert, même après rechargement. La fermeture du dernier éditeur entraîne sa suppression. Sans éditeur, le nettoyage peut intervenir quinze minutes après la création de la capture. La mise en veille du navigateur peut retarder le nettoyage.

</details>

## Ce qu’il faut savoir

- Les pages internes du navigateur et les boutiques d’extensions sont protégées contre l’injection.
- Les contenus animés, virtualisés ou sans fin peuvent rester incomplets. Certains éléments fixes ou `sticky` peuvent varier entre les portions.
- Le sélecteur ne parcourt pas l’intérieur des iframes ni les shadow roots fermés.
- Les imports PNG, JPEG et WebP dépassant **16 millions de pixels** ou **16 384 px par côté** sont refusés avant décodage, au lieu d’être réduits. La limite cumulée de composition reste de **32 millions de pixels**. Les rotations, inclinaisons et perspectives non prises en charge sont refusées explicitement.
- **PDF et impression** : 200 pages, 32 millions de pixels rendus et 128 Mio d’images PNG cumulées au maximum. Le PDF direct est lui-même limité à 128 Mio. Si un caractère n’est pas pris en charge ou si un en-tête ou pied de page déborde, raccourcissez le texte, essayez le mode image ou imprimez.
- **OCR** : 6 millions de pixels et 12 000 px par côté au maximum par portion de page, 10 000 mots par page et 50 000 par document, dans une limite de 4 Mio de données de mots estimées. En cas d’échec, réduisez la composition ou réessayez sans OCR.
- La reconnaissance peut être lente, omettre ou inventer des mots, voire ne rien détecter, surtout sur les fonds texturés. Vérifiez la langue et comparez le texte à l’image. L’ordre de lecture, la sélection et le copier-coller peuvent varier selon la mise en page et le lecteur PDF.

## Développer et contribuer

L’interface et l’aide existent en **français, anglais, allemand et espagnol**. Le projet utilise Manifest V3. PDFKit, la police Noto Sans, Tesseract (WebAssembly) et les quatre modèles de langue sont intégrés à l’extension.

Licences des composants intégrés : [PDFKit](vendor/THIRD-PARTY-NOTICES.txt) · [Noto Sans](vendor/NotoSans-LICENSE.txt) · [Tesseract.js / tessdata_fast](vendor/ocr/THIRD-PARTY-NOTICES.txt) · [WebAssembly](vendor/ocr/NATIVE-NOTICES.txt).

Pour le développement et les tests, utilisez **Node.js `^22.24.0 || >=24.24.0`**. Nous recommandons **Node.js 24.24 ou plus récent**.

```bash
npm ci
npx playwright install chromium
npm run verify
```

`verify` contrôle la syntaxe, le lint, le HTML, les tests unitaires, les traductions, le paquet et les régressions navigateur/accessibilité. `npm run test:native` teste les cinq modes dans Chrome et Edge installés avec de vraies captures et des profils jetables, sans profil personnel. `npm run package` génère l’archive et son empreinte dans `dist/`.

`npm run test:performance:tiling` mesure les décodages et la durée du PDF direct sur des images synthétiques, sans corpus privé.

<!-- local-package --> Archive locale : `scionos-capture-v1.6.0.zip` · SHA-256 : `scionos-capture-v1.6.0.zip.sha256`.

<details><summary>Historique de la version 1.5.4</summary>

Release GitHub publiée : `scionos-capture-v1.5.4.zip` · SHA-256 : `9b55bdc64ff717afbe8992fc61a410786d56e3b53975b934875e1d19f632856d`. La version 1.5.4 est aussi publiée sur le Chrome Web Store (fiche mise à jour le 15 décembre 2026).

</details>

[Contribuer](CONTRIBUTING.md) · [Changements](CHANGELOG.md) · [Notes de version](RELEASE_NOTES.md) · [Signaler un problème](https://github.com/ScioNos/Scionos-Capture/issues) · [Signaler une vulnérabilité](SECURITY.md)

---

Développé par **eyelo SA, Suisse**, sous la marque **ScioNos**. [Site](https://scionos.ch) · [Contact](mailto:info@eyelo.ch) · [Licence MIT](LICENSE)
