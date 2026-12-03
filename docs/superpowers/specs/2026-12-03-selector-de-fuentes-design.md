# Fuente por producto y selector de fuentes

Fecha: 2026-12-03. Estado: pendiente de aprobación.

## Intención

La fuente de cada producto se elige una vez, al crearlo. Antes de elegir, MOK debe permitir probar cómo se ve el sistema con otras fuentes.

## Objetivos

- Configurar la fuente de un producto desde `MokProvider`.
- Tener un selector de tarjetas "Ag" como componente del DS, con su página de documentación.
- Ofrecer Inter, Figtree, Hanken Grotesk, Geist, DM Sans y Public Sans (todas OFL 1.1).

## Fuera de alcance

- Que la persona usuaria de un producto cambie o guarde la fuente.
- Cargar fuentes desde un CDN.
- La limpieza visual de componentes: es el siguiente trabajo.
- La fuente monoespaciada.

**Sería un fallo** que una app existente cambie de aspecto sin pedirlo, o que descargue fuentes que no usa.

## Enfoques

| Enfoque | A favor | En contra |
| --- | --- | --- |
| **A. Fuente como la paleta (elegido)** | Una forma tipada, parecida a la de colores; selector en vivo | Más trabajo; el paquete pesa algo más |
| B. Solo importar un CSS | Muy simple | Fuente fija para toda la página; el selector necesita otro mecanismo |
| C. Cada producto instala su fuente | El paquete no crece | Más pasos por producto; un nombre mal escrito falla en silencio |

Elegiste A.

## Diseño

**API pública**

```tsx
import {MokProvider, mokFonts} from '@mokanadev/design-system';
import '@mokanadev/design-system/styles.css';
import '@mokanadev/design-system/fonts/geist.css';

<MokProvider font={mokFonts.geist}>…</MokProvider>
```

- `MokProvider` y `PaletteProvider` reciben `font?`.
- `font` sustituye `--font-primary`, `--font-secondary`, `--font-display`, `--font-heading` y `--font-body` dentro de ese árbol, diálogos incluidos.
- Sin `font` no se escribe ninguna variable: todo queda como hoy, incluidas las personalizaciones que ya tenga una app.

**Archivos de fuente**

- Un CSS opcional por fuente en `fonts/<nombre>.css`, con sus WOFF2 y su licencia.
- `fonts.css` sigue existiendo y sigue siendo Inter.

**`FontPicker`**

- Grupo de opciones accesible (teclado y lector de pantalla), con una tarjeta por fuente: "Ag" y el nombre.
- Controlado o no controlado, como el resto del DS.
- Cada "Ag" se dibuja en su fuente; quien use el componente importa los CSS de las fuentes que muestre.

**Página de documentación**

- Muestra el selector y el código para copiar en el producto.
- Al elegir, cambia la fuente de todo el sitio de documentación, para recorrer los componentes con ella. No se conserva al recargar.

## Comprobaciones

- Las capturas visuales actuales no cambian.
- La app consumidora de prueba, usando el paquete instalado, confirma que `font` cambia la fuente de un componente y de un diálogo, y que solo se descarga la fuente importada.
- El selector pasa la revisión de accesibilidad en claro y oscuro, y no desborda en móvil.
- `npm run verify` termina bien.

## Decisiones mías (revísalas)

- El selector cambia todo el sitio, no solo un recuadro de vista previa.
- El logotipo en texto (`Brand`) también toma la fuente elegida.
- `font` acepta además una fuente propia con la misma forma que las de `mokFonts`.

## Queda para la implementación

Nombres internos, estructura de archivos, estilos del selector y su lugar en la navegación.
