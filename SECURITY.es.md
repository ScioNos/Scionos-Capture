# Seguridad

[Français](SECURITY.md) · [English](SECURITY.en.md) · [Español](SECURITY.es.md) · [Deutsch](SECURITY.de.md)

## Versiones compatibles

La versión 1.6.0 (`1.6.x`) está en preparación. Para las instalaciones existentes, utiliza la última actualización de Chrome Web Store.

La [release de GitHub v1.5.4](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4) está publicada desde el 14 de diciembre de 2026. La [ficha pública de Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) mostraba la versión 1.5.4, actualizada el 15 de diciembre de 2026, en la comprobación del 23 de diciembre de 2026.

No abras una issue pública para una vulnerabilidad explotable. Usa el [informe privado de GitHub](https://github.com/ScioNos/Scionos-Capture/security/advisories/new) o contacta con `info@eyelo.ch` e incluye versión, impacto, pasos y una prueba no destructiva cuando sea posible.

El objetivo es responder en 3 días laborables y dar una evaluación inicial en 7. La divulgación coordinada ocurre después de disponer de una corrección.

Las capturas, incluidos los mosaicos de un área desplazable, permanecen en el origen local. No se ejecutan scripts remotos y el nuevo modo no añade permisos. Las huérfanas caducan tras quince minutos. Usa máscara sólida para secretos; el desenfoque no es una eliminación criptográfica.

Las capturas nativas no aportan una capa de texto fuente derivada del DOM: la API no demuestra su correspondencia con los píxeles. Las imágenes importadas y los proyectos reabiertos no restauran una capa fuente fiable. El texto de las anotaciones del usuario se representa en los píxeles; los títulos, leyendas y bandas de página pueden seguir siendo buscables fuera del modo «PDF solo imagen». Esta opción se guarda en los ajustes del proyecto y también rasteriza encabezados y pies de página. La imagen permanece; protege los píxeles confidenciales con una máscara sólida, ya que el desenfoque es solo visual.

La descarga directa usa PDFKit y una fuente incluida. El OCR opcional utiliza un worker local y WebAssembly, permitido por `wasm-unsafe-eval`, para procesar los píxeles finales tras aplicar las máscaras opacas y los recortes. Se pueden extraer las palabras reconocidas del PDF, pero no se guardan en el proyecto ni en la biblioteca. Revisa también los títulos, los nombres de archivo y las URL antes de compartir.
