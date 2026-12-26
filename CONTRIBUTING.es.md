# Contribuir a Scionos Capture

[Français](CONTRIBUTING.md) · [English](CONTRIBUTING.en.md) · [Español](CONTRIBUTING.es.md) · [Deutsch](CONTRIBUTING.de.md)

No adjuntes capturas con datos personales, credenciales o secretos.

1. Crea una rama `fix/...`, `feat/...` o `docs/...`.
2. Usa Node.js 24.8+ y ejecuta `npm ci`.
3. No cargues dependencias npm en tiempo de ejecución. Documenta el origen, las licencias y las huellas de los componentes incluidos y justifica las dependencias de desarrollo.
4. Ejecuta `npm run verify` antes de la pull request.
5. Prueba manualmente Chrome y Edge.

Comprueba los cinco modos, incluidos los dos puntos, el desplazamiento, los fragmentos parciales y los campos geométricos del área desplazable. Cubre también páginas altas y anchas, DPR, cambio de pestaña, Deshacer/Rehacer, recorte, máscara, copia, PNG/PDF, zoom, teclado y cuatro idiomas. Añade cada nueva cadena a todos los `_locales/*/messages.json` y mantén los permisos mínimos, documentados y validados.

Las dependencias de desarrollo y pruebas requieren Node.js `^22.22.0 || >=24.8.0`; se recomienda Node.js 24.8+. PDF.js 6.5.438 se usa solo en las pruebas de extracción PDF. La CI verifica Node.js 22.22.0 y 24.8.0.

Preparación local de la versión: `npm run version:sync -- 1.6.0 --unreleased`; en PowerShell: `npm.cmd run version:sync -- 1.6.0 --unreleased`. Este comando también modifica los archivos de versión del paquete; ejecútalo solo dentro de su actualización coordinada.

Aplica o cancela los cambios pendientes antes de exportar. El desenfoque es un efecto visual; usa una máscara sólida para secretos. Se admiten contenedores trasladados y escalados. Las rotaciones, inclinaciones y perspectivas no compatibles producen un error explícito.

`npm run test:native` verifica los cinco modos en Chrome y Edge instalados, con capturas reales y perfiles temporales. La acción de la extensión concede `activeTab`; no se usan perfiles personales.

Para las próximas versiones, `npm run verify:release` ejecuta las verificaciones, pruebas nativas y mediciones de rendimiento generales y PDF. Registra los resultados del paquete comprobado.
