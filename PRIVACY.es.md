# Política de privacidad de Scionos Capture

[Français](PRIVACY.md) · [English](PRIVACY.en.md) · [Español](PRIVACY.es.md) · [Deutsch](PRIVACY.de.md)

**Versión 1.5.4 · 14 de diciembre de 2026**

**Scionos Capture procesa tus datos en tu dispositivo.** La extensión no envía capturas, proyectos, URL ni datos de navegación a eyelo SA, a ScioNos ni a terceros. Funciona sin cuenta, publicidad, telemetría ni bibliotecas externas cargadas a distancia.

## Datos que utiliza la extensión

Tú inicias cada captura de la pestaña activa y puedes cancelar la cuenta atrás. La extensión utiliza los píxeles visibles y la disposición de la página para delimitar la selección y unir las vistas sucesivas al desplazarse. Registra el título y la URL de la página al iniciar la captura, así como la fecha y la hora.

Ni el proyecto ni el PDF incluyen una capa de texto procedente de la estructura de la página capturada (DOM). La extensión no utiliza el reconocimiento óptico de caracteres (OCR), tampoco en las imágenes importadas ni en los proyectos que vuelves a abrir. El texto visible en la imagen sigue siendo legible.

El editor procesa las imágenes que importas o pegas, los proyectos que abres y los elementos de tu documento, como las anotaciones, los títulos, las leyendas, los pasos, las fuentes y las fechas. Solo copia una imagen en el portapapeles cuando se lo pides.

El diagnóstico local está desactivado de forma predeterminada. Si lo activas expresamente, conserva en memoria datos técnicos como las etapas de procesamiento, los tiempos, las dimensiones y el volumen de datos. No registra el contenido de las páginas, las imágenes ni las URL y no envía informes.

## Almacenamiento y periodo de conservación

El navegador guarda las capturas temporales y la biblioteca en su base de datos local (IndexedDB).

- La extensión elimina los **fragmentos de la captura** tras unirlos o después de 15 minutos de inactividad.
- **La captura y sus metadatos** siguen disponibles mientras haya una pestaña del editor asociada a ella, incluso si recargas la pestaña o pasan más de 15 minutos. La extensión los elimina cuando cierras la última pestaña asociada. Una captura sin editor se puede eliminar a partir de los 15 minutos de su creación.
- Tú decides qué **proyectos guardas en la biblioteca**, con sus imágenes, anotaciones, ajustes, metadatos y miniaturas. De forma predeterminada no caducan (0 días). Puedes elegir 7, 30 o 90 días. El nuevo plazo se aplica a los próximos guardados o actualizaciones y no cambia las fechas de caducidad existentes. La extensión elimina automáticamente los proyectos caducados. La cuota predeterminada es de 256 MiB y puedes ajustarla entre 64 y 1.024 MiB.
- Las **preferencias de la biblioteca** se guardan en IndexedDB. El idioma y el retardo de captura (0, 3, 5 o 10 segundos) se guardan en `chrome.storage.local`. La asociación entre la pestaña del editor y la captura solo dura hasta que termina la sesión del navegador (`chrome.storage.session`).

Si el navegador está suspendido, la limpieza puede retrasarse hasta que se reactive. La extensión vuelve a comprobar las pestañas abiertas y las fechas de caducidad al reanudarse o reiniciarse.

## Proyectos y exportaciones

En el panel **Documento**, la opción **Fuentes y enlaces guardados** se aplica a los proyectos y las exportaciones. La URL de la captura temporal no cambia. El proyecto guarda esta elección y los ajustes del PDF.

- `sanitized` (opción predeterminada) elimina los parámetros de consulta y el fragmento de la URL.
- `none` excluye las fuentes y los enlaces.
- `full` conserva los parámetros de consulta y el fragmento.

La extensión solo conserva las URL HTTP(S) y siempre elimina los nombres de usuario y las contraseñas que contienen. Las exportaciones directas desde la biblioteca siempre usan `sanitized`. Cambiar la opción no recupera los datos eliminados de un proyecto guardado ni modifica las copias anteriores.

Aplica o cancela los cambios pendientes antes de guardar o exportar.

**Para ocultar información confidencial, utiliza una máscara sólida.** El desenfoque es un efecto visual. Al guardar en la biblioteca o en un archivo `.scionos`, las máscaras sólidas y los recortes son definitivos en la copia guardada. Una máscara elimina las anotaciones anteriores que cubre, aunque sea parcialmente. El recorte integra las anotaciones anteriores en la imagen. Las demás anotaciones pueden seguir siendo editables.

En un PDF estándar, el texto de las anotaciones forma parte de la imagen. Los títulos, las leyendas, los encabezados y los pies de página pueden seguir admitiendo búsquedas. La opción **PDF solo imagen** convierte también estos elementos en píxeles y no añade ninguna capa de texto ni enlaces asociados. Este modo no oculta la información visible.

Antes de compartir un proyecto, una exportación (PNG, JPEG, WebP, HTML, Markdown/ZIP o PDF) o una copia impresa, revisa las imágenes, las rutas de las URL, los títulos, las leyendas y las fechas. Incluso sin enlaces, pueden revelar datos personales.

## Eliminación y copias de seguridad

Puedes eliminar proyectos individuales o vaciar la biblioteca. Para borrar los datos de la extensión, utiliza el gestor de extensiones del navegador o desinstala Scionos Capture.

Si quieres conservar una copia de seguridad, exporta el proyecto como archivo `.scionos` y comprueba que la descarga haya finalizado. Ni la limpieza ni la desinstalación borran los archivos guardados por separado. Tú decides dónde conservarlos, con quién compartirlos y cuándo eliminar cada copia.

## Responsable y contacto

**eyelo SA** (IDE CHE-108.174.302), cantón de Vaud, Suiza, publica Scionos Capture bajo la marca [ScioNos](https://scionos.ch).

Para consultas de privacidad, escribe a [info@eyelo.ch](mailto:info@eyelo.ch). Para notificar una vulnerabilidad, sigue exclusivamente el [procedimiento de notificación](SECURITY.es.md).
