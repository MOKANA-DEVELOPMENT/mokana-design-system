# Migrar a 0.7

0.7 cambia el aspecto de botones y campos. No requiere cambios de código para compilar, pero conviene revisar las pantallas al actualizar.

## Cambios visibles

### Forma de los botones

`Button`, `ButtonLink` y `CustomButton` usan `shape="rounded"` por defecto. Para conservar la cápsula:

```tsx
<Button shape="pill">Continuar</Button>
```

### Alturas

Campos y botones comparten altura. Los valores móviles aplican por debajo de 768 px.

| Tamaño | Botones antes | Campos antes | Ahora (ambos) |
| --- | --- | --- | --- |
| `sm`, escritorio / móvil | 32 / 36 | 36 | 32 / 36 |
| `md`, escritorio / móvil | 36 / 40 | 44 | 40 / 44 |
| `lg`, escritorio / móvil | 40 / 44 | 48 | 48 / 48 |

Además, los campos medianos usan texto de 14 px y relleno lateral de 12 px, y el icono de error mide 14 px.

### Si tu app ajusta tamaños con CSS propio

Reemplaza esos ajustes por las variables, importadas después de `styles.css`:

```css
.mk {
  --control-height-sm: 28px;
  --control-height: 34px;
  --control-height-lg: 40px;
}
```

Un ajuste que solo cambie `min-height` de los campos puede dejarlos a una altura distinta de la de los botones.

## Novedades

- `font` en `MokProvider` y `PaletteProvider`, `mokFonts`, CSS opcional en `fonts/` y `FontPicker`.
- `TableFrame` y `TableEmpty` para tablas de trabajo.
- `Select labelPlacement="inside"` para filtros.

Si tu app mantiene un marco de tabla propio, puedes reemplazarlo por `TableFrame`. Los detalles están en la [guía de integración](integration.md).

## Documentación

El ejemplo de revisión de facturas (`/examples/invoice-review`) se retiró del sitio. No formaba parte del paquete.
