# Scionos Capture 1.5.4 — Audit de publication

14 décembre 2026 · [Notes de version](GITHUB_RELEASE_1.5.4.md) · [Fiche Store et visuels](STORE_LISTING.md)

## Périmètre

La référence de départ est [la fusion de la 1.5.3](https://github.com/ScioNos/Scionos-Capture/commit/ddcf8df72881caabc6b1547c68a1dd1c210e4261) sur `main`. La version 1.5.3 n’a pas eu de release distincte. La 1.5.4 reprend ses changements depuis la dernière [release 1.5.2](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.2). La [fiche publique Chrome](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) affichait la 1.5.2 au début de la revue.

Cette revue couvre les parcours utilisateur, la cohérence des déclarations de confidentialité, la compatibilité, les traductions, les mesures de ressources et le contenu livré. Elle ne constitue ni un test d’intrusion ni une certification de sécurité.

## Écarts corrigés

| Constat | Changement et contrôle |
| --- | --- |
| La capture analysait le texte et les feuilles de style de la page puis rejetait systématiquement le résultat. | [Capture native](content-capture.js) sans extraction de texte. Le [contrôle de géométrie](content-dom.js) vérifie toujours les déplacements et dimensions pendant l’acquisition et le décodage. Deux [tests navigateur](tests/e2e/reliability.spec.js) vérifient zéro appel à l’extracteur, une couche vide et la hauteur finale pour zone visible et page entière. |
| Les descriptions locales promettaient du texte de page recherchable dans les PDF et contenaient des instructions de préparation. | Fiches FR, EN, ES et DE réécrites. Les titres et légendes peuvent rester recherchables en PDF standard. Le mode image uniquement les convertit en pixels. Aucun OCR. Les pixels visibles doivent toujours être protégés si nécessaire. |
| Les guides indiquaient que la revue de la 1.5.3 était encore en attente. Ils attribuaient les réglages de bibliothèque à la permission `storage`. | Guides, [politique de confidentialité](PRIVACY.md), journal et liens actualisés. Les réglages de la bibliothèque sont dans IndexedDB. La langue et le délai utilisent `chrome.storage.local`, les associations d’onglets utilisent `chrome.storage.session`. |
| Certains rapports de mesure pouvaient remplacer les résultats de la 1.5.3. | [Dossier de qualification](scripts/qualification-directory.mjs) calculé selon la version du manifeste, soit `dist/qa-1.5.4/`. |

## Résultats locaux sous Windows

Environnement Node.js 26.13.1, npm 12.2.2, Playwright 1.65.1. Les essais utilisent des données synthétiques et des profils temporaires.

| Contrôle | Résultat |
| --- | --- |
| `npm run verify:core` | Syntaxe, ESLint, HTML et validation du paquet réussis. 178 tests unitaires réussis, aucun ignoré. |
| `npm run test:e2e` | 180 scénarios Chromium réussis en 9,6 minutes, y compris accessibilité, captures, import, export, annulation, bibliothèque et ressources. |
| `npm run test:native` | Chrome 158.0.8127.108 et Edge 159.0.4402.55. Pixels et dimensions vérifiés pour la zone visible, la page entière, la sélection, la zone défilante et l’élément sur les deux navigateurs. |
| `npm run test:native:acquisition` | Changement d’onglet, aller-retour et navigation testés avec succès dans chaque navigateur. Les deux profils ont été supprimés. |
| `npm run test:performance` | Trois répétitions terminées sur les scénarios synthétiques. Aucune accélération globale déduite. |
| `npm run test:performance:pdf` | Dix scénarios réussis, dont la préparation près de 32 millions de pixels, les refus de dépassement et le nettoyage après échec de l’encodeur. |
| `npm run test:performance:resources` | Une campagne terminée, trois prélèvements par étape, avec un et quatre imports et des bibliothèques de 100 et 1 000 projets. |
| Localisation et Store | 194 clés par langue. Descriptions courtes de 92 à 113 caractères. Cinq images de 1 280 × 800 vérifiées visuellement et par [empreinte](store-assets/screenshots-real-v1.5.4.json). |

## Distribution et limites

- Manifest V3 avec minimum Chrome 106 au lieu de 102 en 1.5.2. Le minimum repose sur les API utilisées. Aucun essai natif sur la version 106.
- Cinq permissions inchangées (`activeTab`, `alarms`, `scripting`, `storage`, `unlimitedStorage`), aucune permission d’hôte. L’arbre npm de production est vide. La revue du paquet et des appels réseau ne relève aucun envoi automatique de captures.
- Le ZIP local contient les 35 fichiers de la [liste de distribution](scripts/release-files.mjs). Comparaison de chaque entrée décompressée avec sa source et vérification du fichier SHA-256 adjacent. Une reconstruction peut changer les métadonnées ZIP. Utiliser la somme jointe à l’archive effectivement publiée.
- Les essais sans interface ne couvrent pas le changement physique de fenêtre sur le bureau. Les mesures de mémoire ne garantissent pas la détection de pics transitoires. Le banc PDF mesure la préparation des pages et le nettoyage, sans piloter une imprimante.
- La qualification technique et le statut de diffusion par Google sont indépendants. Consulter le [suivi des vérifications GitHub](https://github.com/ScioNos/Scionos-Capture/actions) et la fiche publique pour leur état actuel.

## Publication constatée

Le 23 décembre 2026, l’API GitHub confirme que la [release v1.5.4](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4) est publiée depuis le 14 décembre 2026 à 15:37:12 UTC (16:37:12 en Europe/Zurich), avec `draft: false`, `prerelease: false`, et qu’elle est la dernière release. Le tag annoté `v1.5.4` pointe vers le commit `07d2e9dfcd4b49106bff587af6152a4a46533cd4`, qui était la tête de `main` lors de la publication et que les deux workflows de ce commit ont validé : [Verify extension](https://github.com/ScioNos/Scionos-Capture/actions/runs/49309474433) et [Verify release package](https://github.com/ScioNos/Scionos-Capture/actions/runs/49309474384).

La release joint le ZIP de 174 278 octets et son fichier `.sha256`. Le téléchargement public a été vérifié : l’empreinte SHA-256 recalculée est `9b55bdc64ff717afbe8992fc61a410786d56e3b53975b934875e1d19f632856d`, conforme au fichier `.sha256` et aux métadonnées de l’API. Après extraction, les 35 fichiers correspondent octet pour octet aux sources du tag ; les tests de qualification locaux ci-dessus restent ceux de leur campagne d’origine.

La [fiche publique du Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) affichait la version 1.5.4, mise à jour le 15 décembre 2026, lors de cette vérification. Cette constatation porte sur la fiche publique, pas sur les éventuels brouillons ou réglages internes du tableau de bord. Les mises à jour documentaires sur `main` ne modifient ni le tag, ni l’archive attachée à la release.
