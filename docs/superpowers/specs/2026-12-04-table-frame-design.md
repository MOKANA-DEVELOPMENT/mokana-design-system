# TableFrame y filtros con etiqueta dentro

Fecha: 2026-12-04. Aprobado sobre maqueta: publicar `TableFrame` y etiqueta dentro del filtro.

## Intención
Que las apps no tengan que construir su propio marco de tabla de trabajo (alguna mantiene su propia copia).

## Enfoques
- **A. Publicar `TableFrame` (elegido):** las apps dejan de mantener su copia.
- B. Solo estilos: cada app seguiría armando el marco.
- C. Propiedades en `AdminTable`: no sirve a quien usa `DataTable` u otra tabla.

## Diseño
- `TableFrame`: `title`, `count?` `{value, more?, label}`, `description?`, `actions?`, `toolbar?`, `hideTitle?`, `children`.
  La API parte de un marco ya usado en una app, para migrar con pocos cambios.
- `title` siempre nombra la región. Con `hideTitle` no hay cabecera y las acciones van a la barra.
- La tabla va de borde a borde; su `caption` queda solo para lectores de pantalla.
- `Select labelPlacement="inside"`: la etiqueta se ve dentro del control. Por defecto, sin cambios.
- `TableEmpty` (`title`, `description?`, `action?`) para el `empty` de las tablas.

## Fuera de alcance
Selección masiva, orden y búsqueda (los da la tabla), migrar las apps, densidad más compacta.

## Comprobaciones
Medidas en escritorio y móvil, nombres accesibles, axe en claro y oscuro, sin desbordes, `npm run verify`.
