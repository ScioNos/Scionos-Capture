# Contribuer à Scionos Capture

[Français](CONTRIBUTING.md) · [English](CONTRIBUTING.en.md) · [Español](CONTRIBUTING.es.md) · [Deutsch](CONTRIBUTING.de.md)

Merci de contribuer. Ne joignez jamais de capture contenant des données personnelles, identifiants ou secrets.

1. Créez une branche `fix/...`, `feat/...` ou `docs/...`.
2. Installez Node.js 24.24+ et exécutez `npm ci`.
3. Pas de dépendance npm à charger à l’exécution. Documentez la provenance, les licences et les empreintes des composants embarqués et justifiez les dépendances de développement.
4. Exécutez `npm run verify` avant la pull request.
5. Rechargez l’extension et testez manuellement Chrome et Edge.

Vérifiez les cinq modes de capture, notamment les deux points, le défilement, les tranches partielles et les champs géométriques de la zone défilante. Couvrez aussi les pages hautes et larges, le DPR, le changement d’onglet, Annuler/Refaire, rognage, masquage, copie, PNG/PDF, zoom, clavier et les quatre langues.

Toute nouvelle chaîne doit être ajoutée aux quatre fichiers `_locales/*/messages.json`. Toute permission de manifeste doit être minimale, expliquée dans le README et couverte par la validation du paquet.

Les dépendances de développement et de test requièrent Node.js `^22.24.0 || >=24.24.0` ; Node.js 24.24+ est recommandé. PDF.js 6.5.438 sert uniquement aux tests d’extraction PDF. La CI vérifie Node.js 22.24.0, 24.24.0 et 26.15.1. Sous Node.js 24.24.0, `npm audit --audit-level=high` bloque la CI en cas d’avis de sécurité de gravité élevée ou critique, y compris pour les dépendances de développement.

Pour régénérer les verrous, utilisez Node.js 24.24.0 avec npm 11.21.3. La [reconstruction OCR](scripts/ocr-src/BUILD.md) est indépendante de l’installation principale. Réévaluez le support de Node.js 22 avant sa fin de vie prévue en avril 2027.

Préparation locale de la version : `npm run version:sync -- 1.6.0 --unreleased` ; sous PowerShell : `npm.cmd run version:sync -- 1.6.0 --unreleased`. Cette commande modifie aussi les fichiers de version du paquet ; ne l’exécutez que dans le cadre de leur mise à jour coordonnée.

Appliquez ou annulez les modifications en attente avant tout export. Le flou reste un effet visuel ; utilisez un masque solide pour les secrets. Les captures de conteneurs translatés ou mis à l’échelle sont prises en charge. Les rotations, inclinaisons et perspectives non prises en charge provoquent une erreur explicite.

`npm run test:native` vérifie les cinq modes dans Chrome et Edge installés, avec de vraies captures et des profils temporaires. La permission `activeTab` est accordée par l’action de l’extension ; les profils personnels ne sont pas utilisés.

Avant publication, exécutez `npm run verify:release` sur un poste Windows équipé de Chrome, Edge et PowerShell 7. Ce contrôle complète la CI avec les captures et interruptions natives ainsi que les mesures de performance, de PDF et de mémoire. Consignez les versions des navigateurs et les résultats du livrable contrôlé.
