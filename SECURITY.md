# Sécurité

[Français](SECURITY.md) · [English](SECURITY.en.md) · [Español](SECURITY.es.md) · [Deutsch](SECURITY.de.md)

## Versions prises en charge

La branche prise en charge est `1.5.x`. Utilisez la version 1.5.4 ou une mise à jour ultérieure de cette branche.

## Signaler une vulnérabilité

N’ouvrez pas d’issue publique pour une vulnérabilité exploitable. Utilisez le [signalement privé GitHub](https://github.com/ScioNos/Scionos-Capture/security/advisories/new) ou contactez directement `info@eyelo.ch` en fournissant la version, l’impact, les étapes de reproduction et une preuve non destructive si possible.

Un accusé de réception est visé sous 3 jours ouvrés et une première évaluation sous 7 jours ouvrés. Les délais de correction dépendent de la gravité; la publication coordonnée intervient après disponibilité d’un correctif.

## Modèle de sécurité

Les captures, y compris les tuiles d’une zone défilante, restent dans l’origine locale de l’extension. Aucun script distant n’est exécuté et la zone défilante n’ajoute aucune permission. Les captures orphelines expirent après quinze minutes et sont purgées au prochain réveil si le navigateur était suspendu. Le masquage solide doit être utilisé pour les secrets; le flou ne constitue pas une suppression cryptographique de l’information.

Les captures natives ne fournissent aucune couche de texte source issue du DOM : l’API ne prouve pas sa correspondance avec les pixels. Les images importées et restaurées d’un projet ne restaurent pas de couche source fiable. Le texte des annotations utilisateur est rendu dans les pixels ; les titres, légendes et bandes de page restent recherchables hors mode « PDF image uniquement ». Ce mode, conservé dans les paramètres du projet, rasterise aussi les en-têtes et pieds de page. L’image reste présente ; protégez ses pixels confidentiels par un masque solide, le flou étant seulement visuel.
