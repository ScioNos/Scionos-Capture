<p align="center">
  <img src="images/icon128.png" width="88" height="88" alt="Logo Scionos Capture">
</p>

<h1 align="center">Scionos Capture</h1>

<p align="center"><strong>Capturez une page. Composez un document.<br>Gardez vos données sur votre appareil.</strong></p>

<p align="center">Une extension pour annoter, assembler et partager vos captures dans Chrome et Microsoft Edge.</p>

[Français](README.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Español](README.es.md)

[![Version](https://img.shields.io/badge/version-1.5.4-blue)](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4) [![Vérification](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml/badge.svg)](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml) [![Licence MIT](https://img.shields.io/badge/licence-MIT-green)](LICENSE) ![Chrome et Edge](https://img.shields.io/badge/Chrome_%26_Edge-Manifest_V3-4285F4)

**[Télécharger la version 1.5.4](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4)** · 14 décembre 2026 · **[Voir la fiche Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe)** · **[Obtenir de l’aide](https://github.com/ScioNos/Scionos-Capture/issues)**

![Éditeur Scionos Capture 1.5.4 : annotation d’une image et aperçu d’une composition horizontale](store-assets/screenshot-real-1-composition-v1.5.4.png)

*Les captures d’écran de ce guide montrent la version 1.5.4 avec des exemples locaux.*

## De la page web au document

Pour signaler un problème, capturez les étapes qui le reproduisent, numérotez-les et exportez le tout dans un seul document. Enregistrez le projet pour pouvoir le compléter plus tard.

| Capturer précisément | Expliquer et composer | Retrouver son travail |
| --- | --- | --- |
| Page entière, zone visible, sélection, région défilante ou élément au clic. | Ajoutez du texte, des flèches et des masques. Assemblez plusieurs images avec leurs titres et légendes. | Exportez un projet portable ou retrouvez-le dans la bibliothèque locale. |

**Sans compte, télémétrie ni serveur de traitement.** Les images et métadonnées restent sur l’appareil. Vous décidez de ce que vous enregistrez et partagez.

## Installer depuis GitHub

**Configuration minimale** — Google Chrome 106 ou Microsoft Edge 106.

1. Depuis la [release v1.5.4](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4), téléchargez [`scionos-capture-v1.5.4.zip`](https://github.com/ScioNos/Scionos-Capture/releases/download/v1.5.4/scionos-capture-v1.5.4.zip) et [`scionos-capture-v1.5.4.zip.sha256`](https://github.com/ScioNos/Scionos-Capture/releases/download/v1.5.4/scionos-capture-v1.5.4.zip.sha256).
2. Comparez l’empreinte SHA-256 du ZIP à celle du fichier `.sha256`. Si elles correspondent, extrayez le ZIP dans un dossier que vous conserverez.
3. Ouvrez `chrome://extensions` ou `edge://extensions` et activez le **Mode développeur**.
4. Cliquez sur **Charger l’extension non empaquetée** et choisissez le dossier qui contient `manifest.json`.
5. Épinglez Scionos Capture dans la barre d’outils et ouvrez une page web ordinaire.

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
| Une version imprimée | Impression/PDF, avec marges, orientation, échelle et en-têtes/pieds de page. |
| Un travail à reprendre | Exportez un projet portable `.scionos` v2. Les projets v1 restent lisibles avec les annotations intégrées aux images. |

Validez ou annulez les modifications en cours avant d’exporter. Pendant la génération du fichier, cliquez sur **Annuler** ou appuyez sur **Échap** pour interrompre l’export.

#### Quel texte peut-on rechercher dans un PDF ?

Le texte visible sur la page et celui des annotations font partie de l’image. Scionos Capture n’ajoute aucune couche de texte issue de la page (DOM) et n’effectue pas de reconnaissance de caractères (OCR). Les images importées et les projets rouverts n’ajoutent pas non plus de couche de texte source.

- **Par défaut**, les titres et légendes ajoutés au document ainsi que les en-têtes et pieds de page peuvent rester recherchables.
- Dans **Exporter → PDF**, cochez **PDF image uniquement** pour convertir aussi ces éléments en images. Le projet mémorise ce choix. Les données visibles restent lisibles. Couvrez les informations sensibles avec un masque solide avant d’exporter.

<details>
<summary>Voir les réglages d’export et de présentation</summary>

![Dialogue d’export : présentation PDF, marges, orientation et pagination](store-assets/screenshot-real-3-export-v1.5.4.png)

</details>

### 3. Enregistrer et retrouver ses projets

La bibliothèque conserve les projets **sur enregistrement explicite**, au-delà de la fermeture de l’éditeur. Parcourez les vignettes, recherchez par titre ou source, puis rouvrez, renommez, dupliquez, exportez ou supprimez un projet.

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

## Développer et contribuer

L’interface et l’aide existent en **français, anglais, allemand et espagnol**. Le projet utilise Manifest V3 et n’a aucune dépendance JavaScript d’exécution externe.

Pour le développement et les tests, utilisez **Node.js `^22.22.0 || >=24.8.0`**. Nous recommandons **Node.js 24.8 ou plus récent**.

```bash
npm ci
npx playwright install chromium
npm run verify
```

`verify` contrôle la syntaxe, le lint, le HTML, les tests unitaires, les traductions, le paquet et les régressions navigateur/accessibilité. `npm run test:native` teste les cinq modes dans Chrome et Edge installés avec de vraies captures et des profils jetables, sans profil personnel. `npm run package` génère l’archive et son empreinte dans `dist/`.

<!-- local-package --> Archive locale : `scionos-capture-v1.5.4.zip` · SHA-256 : `scionos-capture-v1.5.4.zip.sha256`.

[Contribuer](CONTRIBUTING.md) · [Changements](CHANGELOG.md) · [Notes de version](RELEASE_NOTES.md) · [Signaler un problème](https://github.com/ScioNos/Scionos-Capture/issues) · [Signaler une vulnérabilité](SECURITY.md)

---

Développé par **eyelo SA, Suisse**, sous la marque **ScioNos**. [Site](https://scionos.ch) · [Contact](mailto:info@eyelo.ch) · [Licence MIT](LICENSE)
