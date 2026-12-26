# Sécurité

[Français](SECURITY.md) · [English](SECURITY.en.md) · [Español](SECURITY.es.md) · [Deutsch](SECURITY.de.md)

## Versions prises en charge

La version 1.6.0 (`1.6.x`) est en préparation. Pour les installations existantes, utilisez la dernière mise à jour du Chrome Web Store.

La [release GitHub v1.5.4](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4) est publiée depuis le 14 décembre 2026. La [fiche publique du Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) affichait la version 1.5.4, mise à jour le 15 décembre 2026, lors de la vérification du 23 décembre 2026.

## Signaler une vulnérabilité

N’ouvrez pas d’issue publique pour une vulnérabilité exploitable. Utilisez le [signalement privé GitHub](https://github.com/ScioNos/Scionos-Capture/security/advisories/new) ou contactez directement `info@eyelo.ch` en fournissant la version, l’impact, les étapes de reproduction et une preuve non destructive si possible.

Un accusé de réception est visé sous 3 jours ouvrés et une première évaluation sous 7 jours ouvrés. Les délais de correction dépendent de la gravité; la publication coordonnée intervient après disponibilité d’un correctif.

## Modèle de sécurité

Les captures, y compris les tuiles d’une zone défilante, restent dans l’origine locale de l’extension. Aucun script distant n’est exécuté et la zone défilante n’ajoute aucune permission. Les captures orphelines expirent après quinze minutes et sont purgées au prochain réveil si le navigateur était suspendu. Le masquage solide doit être utilisé pour les secrets; le flou ne constitue pas une suppression cryptographique de l’information.

Les captures natives ne fournissent aucune couche de texte source issue du DOM : l’API ne prouve pas sa correspondance avec les pixels. Les images importées et restaurées d’un projet ne restaurent pas de couche source fiable. Le texte des annotations utilisateur est rendu dans les pixels ; les titres, légendes et bandes de page peuvent rester recherchables hors mode « PDF image uniquement ». Ce mode, conservé dans les paramètres du projet, rasterise aussi les en-têtes et pieds de page. L’image reste présente ; protégez ses pixels confidentiels par un masque solide, le flou étant seulement visuel.

Le PDF direct utilise PDFKit et une police embarquée. L’OCR facultatif utilise un worker local et WebAssembly, autorisé par `wasm-unsafe-eval`, sur les pixels finaux après masques solides et rognage. Les mots reconnus sont extractibles du PDF, mais ne sont pas enregistrés dans le projet ni la bibliothèque. Vérifiez aussi titres, noms de fichiers et URL avant partage.
