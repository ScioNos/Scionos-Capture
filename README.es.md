<p align="center">
  <img src="images/icon128.png" width="88" height="88" alt="Logo de Scionos Capture">
</p>

<h1 align="center">Scionos Capture</h1>

<p align="center"><strong>Captura una página. Compón un documento.<br>Mantén tus datos en tu dispositivo.</strong></p>

<p align="center">Anota, combina y comparte capturas de pantalla en Chrome.</p>

[Français](README.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Español](README.es.md)

[![Versión](https://img.shields.io/badge/version-1.6.0-blue)](RELEASE_NOTES.md) [![Verificación](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml/badge.svg)](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml) [![Licencia MIT](https://img.shields.io/badge/licence-MIT-green)](LICENSE) ![Chrome](https://img.shields.io/badge/Chrome-Manifest_V3-4285F4)

<!-- source-version --> **1.6.0 — en preparación, no publicada.**

**[Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe)** · **[Código fuente](https://github.com/ScioNos/Scionos-Capture)** · **[Obtener ayuda](https://github.com/ScioNos/Scionos-Capture/issues)**

![Editor de Scionos Capture 1.5.4: anotación de una imagen y vista previa de una composición horizontal](store-assets/screenshot-real-1-composition-v1.5.4.png)

*Las capturas de esta guía muestran la versión 1.5.4 con ejemplos locales.*

## De la página web al documento

Para informar de un problema, captura los pasos que lo provocan, numera las imágenes y expórtalas en un solo documento. Guarda el proyecto para poder añadir detalles más adelante.

| Capturar con precisión | Explicar y componer | Recuperar tu trabajo |
| --- | --- | --- |
| Captura una página completa, el área visible, una selección, un área desplazable o un elemento. | Añade texto, flechas y máscaras. Combina imágenes con títulos y leyendas. | Exporta un proyecto portátil o búscalo en la biblioteca local. |

**Sin cuenta, telemetría ni servidor de procesamiento.** Las imágenes y los metadatos permanecen en tu dispositivo. Tú decides qué guardas y compartes.

## Instalar desde Chrome Web Store

La extensión y sus actualizaciones se distribuyen oficialmente solo a través de [Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe). [GitHub](https://github.com/ScioNos/Scionos-Capture) aloja el código fuente y la documentación.

1. Abre la ficha en Chrome, comprueba la versión disponible y confirma que quieres añadir la extensión.
2. Fija Scionos Capture en la barra de herramientas y abre una página web normal.

**Compatibilidad.** La versión 1.6.0 requiere Chrome 145 o una versión posterior. Se recomienda mantener el navegador actualizado. Microsoft Edge sigue siendo una plataforma secundaria.

## De la captura al proyecto en tres pasos

### 1. Capturar el área adecuada

Elige uno de los cinco modos, ajusta la selección con tiradores o coordenadas y confirma. La selección de elementos permite pasar al elemento padre o hijo. Un retardo de **3, 5 o 10 segundos**, cancelable con **Escape**, te da tiempo para preparar un menú o un estado temporal.

Puedes definir un área desplazable con dos puntos o mediante el teclado. Mantiene el ancho visible elegido y ensambla verticalmente las partes compatibles.

<details>
<summary>Ver la selección y sus ajustes</summary>

![Selección ajustable: tiradores, coordenadas y confirmación antes de capturar](store-assets/screenshot-real-4-selection-v1.5.4.png)

</details>

### 2. Anotar y componer

Importa o pega varias imágenes, cambia su orden y elige una disposición vertical u horizontal. Añade títulos, leyendas y pasos numerados. Ajusta el espaciado, los márgenes y el fondo.

Dibuja, resalta o añade flechas, formas, texto y marcadores numerados. Amplía la imagen para ajustar una anotación y usa **Deshacer** y **Rehacer** para revisar los cambios.

| Resultado deseado | Opciones |
| --- | --- |
| Una imagen para compartir | Exporta en PNG, JPEG o WebP o copia la imagen al portapapeles. |
| Un documento para consultar | Informe HTML autónomo o Markdown con sus imágenes en un ZIP. |
| Un PDF o una copia impresa | Descarga directa del PDF o impresión desde el navegador sin OCR. |
| Un proyecto para retomar más tarde | Exporta un proyecto portátil `.scionos` v2. También puedes abrir proyectos v1 con las anotaciones integradas en las imágenes. |

Aplica o cancela los cambios pendientes antes de exportar. Mientras se genera el archivo, pulsa **Cancelar** o la tecla **Esc** para interrumpir la exportación.

#### ¿Qué PDF elegir?

En **Exportar → PDF**, configura el papel (A4 o Letter), la orientación, los márgenes, la escala y los encabezados y pies de página. **Descargar PDF** crea el archivo directamente en tu dispositivo sin abrir el diálogo de impresión.

- **PDF estándar**: el texto de las capturas y las anotaciones forma parte de la imagen. Los títulos, las leyendas, los encabezados y los pies de página pueden seguir admitiendo búsquedas. Las fuentes mostradas pueden incluir enlaces activos.
- **PDF con OCR**: marca **Reconocer texto localmente (OCR)** y elige un idioma (francés, inglés, alemán o español). La extensión puede añadir una capa de texto que admite búsquedas a partir de los píxeles finales de las imágenes, tras aplicar las máscaras sólidas y los recortes.
- **PDF solo imagen**: convierte también los títulos, las leyendas, los encabezados y los pies de página en píxeles, sin capa de texto ni enlaces activos. Esta opción desactiva el OCR y se guarda en el proyecto.

**Imprimir (sin OCR)** abre en su lugar el diálogo de impresión del navegador, aunque hayas marcado el OCR. El destino y el resultado dependen del navegador y de los ajustes de impresión.

Scionos Capture nunca toma una capa de texto de la página (DOM). El OCR está desmarcado cada vez que se abre el diálogo. El proyecto no guarda la activación del OCR, el idioma de reconocimiento ni los resultados. **Un PDF solo imagen no oculta nada**: cubre los datos confidenciales con una máscara sólida y revisa también los títulos y las fuentes.

<details>
<summary>Ver los ajustes de exportación y presentación</summary>

![Diálogo de exportación: presentación PDF, márgenes, orientación y paginación](store-assets/screenshot-real-3-export-v1.5.4.png)

</details>

### 3. Guardar y encontrar tus proyectos

La biblioteca conserva los proyectos **cuando los guardas explícitamente**, incluso después de cerrar el editor. Recorre las miniaturas, busca por título o fuente y vuelve a abrir, renombra, duplica, exporta o elimina un proyecto. Espere la confirmación antes de cerrar el editor. Forzar el cierre puede interrumpir el guardado.

Elige una duración de **0, 7, 30 o 90 días** y una cuota de **64 a 1.024 MiB** — **256 MiB** por defecto. **0 días** significa sin caducidad automática. Un archivo portátil permite conservar una copia separada de la biblioteca.

![Biblioteca local: proyectos guardados, acciones y ajustes de conservación](store-assets/screenshot-real-2-bibliotheque-v1.5.4.png)

## Privacidad y control de los datos

- **Procesamiento local.** La extensión no transmite tus capturas, URL ni datos de navegación a ScioNos ni a terceros. No se ejecuta código remoto.
- **Conservación.** El plazo que elijas se aplica a los proyectos guardados en la biblioteca. Tú gestionas las copias que exportes por separado.
- **Datos confidenciales.** El desenfoque es un efecto visual. Al guardar el proyecto, las máscaras sólidas y los recortes se vuelven irreversibles. La extensión elimina por precaución las anotaciones que tocan una zona enmascarada. Tras un recorte, integra en la imagen las anotaciones anteriores para mantener su aspecto y orden.
- **Fuentes.** En el panel **Documento**, `sanitized` elimina de forma predeterminada los parámetros de consulta y los fragmentos de las URL. Elige `none` para omitir las fuentes o `full` para conservarlas. Las credenciales incluidas en las URL HTTP(S) siempre se eliminan. Este ajuste se aplica a los proyectos y a las exportaciones. Las fuentes eliminadas al guardar no se pueden recuperar. Al exportar desde la biblioteca se usa siempre `sanitized`, incluso para proyectos antiguos.
- **Revisión antes de compartir.** Las rutas de las URL, imágenes, títulos, leyendas y fechas aún pueden ser sensibles. El diagnóstico es local y de activación voluntaria, sin telemetría.

Consulta la [política de privacidad](PRIVACY.es.md) y el [modelo de seguridad](SECURITY.es.md).

<details>
<summary>Entender los permisos y el almacenamiento temporal</summary>

| Permiso | Uso |
| --- | --- |
| `activeTab` y `scripting` | Capturar la pestaña elegida e inyectar las herramientas tras una acción explícita. |
| `storage` | Recordar idioma, retardo y asociaciones temporales. |
| `unlimitedStorage` | Guardar imágenes y proyectos de gran tamaño en el dispositivo. La biblioteca mantiene su propia cuota. |
| `alarms` | Limpiar los datos temporales caducados y los proyectos cuyo plazo de conservación haya terminado. |

Los fragmentos se guardan en una base de datos IndexedDB local y se eliminan tras el ensamblado o después de quince minutos de inactividad. La captura final sigue disponible mientras haya un editor asociado abierto, incluso después de recargarlo. Se elimina al cerrar el último editor. Si no se abre ningún editor, la limpieza puede realizarse quince minutos después de crear la captura. La suspensión del navegador puede retrasar la limpieza.

</details>

## Lo que conviene saber

- Las páginas internas del navegador y las tiendas de extensiones están protegidas contra la inyección.
- El contenido animado, virtualizado o sin fin puede quedar incompleto. Algunos elementos fijos o `sticky` pueden variar entre las partes.
- El selector no recorre el interior de los iframes ni los shadow roots cerrados.
- Las importaciones PNG, JPEG y WebP que superen **16 millones de píxeles** o **16.384 px por lado** se rechazan antes de decodificar, en vez de reducirse. El límite acumulado de composición sigue siendo de **32 millones de píxeles**. Las rotaciones, inclinaciones y transformaciones de perspectiva no compatibles se rechazan explícitamente.
- **PDF e impresión**: hasta 200 páginas, 32 millones de píxeles renderizados y 128 MiB de imágenes PNG en total. El PDF directo también está limitado a 128 MiB. Si hay caracteres no admitidos o el texto no cabe en el encabezado o el pie, acórtalo, prueba el modo solo imagen o imprime.
- **OCR**: hasta 6 millones de píxeles y 12 000 px por lado en cada porción de página, 10 000 palabras por página, 50 000 por documento y 4 MiB de datos estimados de palabras. Si falla, reduce la composición o vuelve a intentarlo sin OCR.
- El reconocimiento puede tardar, omitir o inventar palabras e incluso no detectar texto, sobre todo en fondos con textura. Comprueba el idioma y compara el texto con la imagen. El orden de lectura, la selección y la copia pueden variar según la maquetación y el lector de PDF.

## Desarrollar y contribuir

La interfaz y la ayuda están disponibles en **francés, inglés, alemán y español**. El proyecto utiliza Manifest V3. La extensión incluye PDFKit, la fuente Noto Sans, Tesseract (WebAssembly) y los cuatro modelos de idioma.

Licencias de los componentes incluidos: [PDFKit](vendor/THIRD-PARTY-NOTICES.txt) · [Noto Sans](vendor/NotoSans-LICENSE.txt) · [Tesseract.js / tessdata_fast](vendor/ocr/THIRD-PARTY-NOTICES.txt) · [WebAssembly](vendor/ocr/NATIVE-NOTICES.txt).

Para el desarrollo y las pruebas, usa **Node.js `^22.24.0 || >=24.24.0`**. Recomendamos **Node.js 24.24 o posterior**.

```bash
npm ci
npx playwright install chromium
npm run verify
```

`verify` comprueba sintaxis, lint, HTML, pruebas unitarias, traducciones, paquete y regresiones del navegador y de accesibilidad. `npm run test:native` prueba los cinco modos en Chrome y Edge instalados con capturas reales y perfiles temporales, sin usar perfiles personales. `npm run package` genera el archivo comprimido y su suma de comprobación en `dist/`.

`npm run test:performance:tiling` mide las aperturas de mapas de bits y la duración de la exportación directa a PDF con imágenes sintéticas, sin un corpus privado.

<!-- local-package --> Archivo local: `scionos-capture-v1.6.0.zip` · SHA-256: `scionos-capture-v1.6.0.zip.sha256`.

<details><summary>Historial de la versión 1.5.4</summary>

Release de GitHub publicada: `scionos-capture-v1.5.4.zip` · SHA-256: `9b55bdc64ff717afbe8992fc61a410786d56e3b53975b934875e1d19f632856d`. La versión 1.5.4 también está publicada en Chrome Web Store (ficha actualizada el 15 de diciembre de 2026).

</details>

[Contribuir](CONTRIBUTING.es.md) · [Cambios](CHANGELOG.es.md) · [Notas de versión](RELEASE_NOTES.md) · [Informar de un problema](https://github.com/ScioNos/Scionos-Capture/issues) · [Informar de una vulnerabilidad](SECURITY.es.md)

---

Desarrollado por **eyelo SA, Suiza**, bajo la marca **ScioNos**. [Sitio web](https://scionos.ch) · [Contacto](mailto:info@eyelo.ch) · [Licencia MIT](LICENSE)
