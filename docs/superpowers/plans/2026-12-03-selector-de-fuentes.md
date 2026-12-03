# Fuente por producto y selector de fuentes: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Elegir la fuente de un producto desde `MokProvider` y probarla con un `FontPicker` en la documentación.

**Architecture:** Una fuente es un objeto `MokFont` que `PaletteProvider` convierte en las cinco variables `--font-*`, igual que hace con la paleta. Los archivos de cada fuente se publican como CSS opcional. El sitio de documentación aplica la misma conversión a su raíz.

**Tech Stack:** React 19, TypeScript, Vite, Fontsource variable, Playwright con Edge. No hay corredor de pruebas unitarias: las pruebas son scripts de Playwright contra builds reales.

**Spec:** `docs/superpowers/specs/2026-12-03-selector-de-fuentes-design.md`

## Global Constraints

- Fuentes: Inter, Figtree, Hanken Grotesk, Geist, DM Sans, Public Sans. Paquetes `@fontsource-variable/*` 5.3.0, OFL 1.1, como `devDependencies`.
- Sin `font` no se escribe ninguna variable ni atributo nuevo. Las capturas de `tests/visual/baselines` no cambian y **no** se regeneran.
- Cargar fuentes es opcional: `styles.css` sigue sin `@font-face`; cada app descarga solo lo que importa. Nada de CDN.
- `fonts.css` sigue siendo Inter.
- No tocar la fuente monoespaciada ni hacer limpieza visual de componentes.
- Textos de interfaz y documentación en español.
- CSS nuevo con tokens (sin colores ni medidas sueltas) y una regla por línea, legible.
- Trabajar en la rama `feat/font-picker`, no en `main`. El primer commit incluye el spec y este plan.

## Review Focus

1. Un `<div className="mk">` anidado dentro de un producto con fuente no debe volver a Inter (los tokens se redeclaran en `.mk`). Prueba en tarea 1.
2. `font` sin su CSS importado debe caer en sans-serif, no en la serif del navegador. Prueba en tarea 1.
3. `style` del consumidor con `--font-body` debe ganar sobre `font`, como ya ocurre con la paleta. Prueba en tarea 1.
4. Dos `FontPicker` en la misma página no deben compartir selección; un `value` desconocido no marca nada ni rompe. Prueba en tarea 2.
5. Una fuente más ancha que Inter no debe desbordar en móvil (390 px). Prueba en tarea 3.

---

### Task 1: `font` en los proveedores y archivos de fuente

**Files:**
- Create: `src/fonts.ts`, `tests/fixtures/consumer/fonts.html`, `tests/fixtures/consumer/src/fonts.tsx`, `scripts/test-fonts.mjs`
- Modify: `src/PaletteProvider.tsx`, `src/MokProvider.tsx`, `src/index.ts`, `src/styles.css`, `scripts/build-fonts.mjs`, `package.json` (exports, devDependencies, `test:consumer`), `package-lock.json`, `tests/fixtures/consumer/vite.config.ts`, `THIRD_PARTY_NOTICES.md`, `src/api-reference.generated.json`

**Interfaces:**
- Produces:
  - `interface MokFont { name: string; family: string }`. `family` es el valor CSS completo de `font-family`.
  - `mokFonts` con claves `inter`, `figtree`, `hankenGrotesk`, `geist`, `dmSans`, `publicSans`. `name` es el de Global Constraints; `family` es `'"<name> Variable", sans-serif'`.
  - `fontVariables(font?: MokFont): CSSProperties`: `{}` sin fuente; si la hay, `--font-primary`, `--font-secondary`, `--font-display`, `--font-heading`, `--font-body` iguales a `font.family`. Se importa desde `./fonts`; **no** se exporta en `index.ts`.
  - `PaletteProviderProps.font?: MokFont` (`MokProviderProps` lo hereda por su `Omit` y lo pasa en `rootProps`).
  - `@mokanadev/design-system/fonts/<archivo>.css` con archivo en `inter`, `figtree`, `hanken-grotesk`, `geist`, `dm-sans`, `public-sans`.

- [ ] **Step 1: Crear la rama y confirmar spec y plan**

```bash
git switch -c feat/font-picker
git add docs/superpowers
git commit -m "docs: add font selector spec and plan"
```

- [ ] **Step 2: Escribir la página consumidora y la prueba que falla**

`src/fonts.tsx` importa `styles.css` y **solo** `fonts/geist.css`, y monta cuatro `MokProvider` con `storageKey={null}` y `enableToasts={false}`, cada uno identificado por `id`:

| id | Configuración | Contenido |
| --- | --- | --- |
| `geist` | `font={mokFonts.geist}` | `h1`, `Button`, un `Modal` que se abre con el botón "Abrir diálogo", un `<div className="mk" id="nested">` con un párrafo |
| `plain` | sin `font` | `Button` |
| `custom` | `font={{name:'Propia',family:'"No Cargada", sans-serif'}}` | `Button` |
| `override` | `font={mokFonts.geist}`, `style={{'--font-body':'monospace'}}` | `<p>` |

Añadir `fonts` a las entradas de `tests/fixtures/consumer/vite.config.ts`. `scripts/test-fonts.mjs` sigue la estructura de `scripts/test-palettes.mjs` (puerto 3054) y comprueba sobre `/fonts.html`:

```js
const family = selector => page.locator(selector).first().evaluate(node => getComputedStyle(node).fontFamily);
for (const selector of ['#geist h1', '#geist button', '#nested p']) assert.match(await family(selector), /^"?Geist Variable"?, sans-serif$/, selector);
assert.match(await family('#plain button'), /Inter Variable/);
assert.equal(await page.locator('#plain').getAttribute('data-mk-font'), null);
assert.equal(await page.locator('#plain').evaluate(node => node.getAttribute('style')?.includes('--font') ?? false), false);
assert.match(await family('#custom button'), /No Cargada.*sans-serif$/);
assert.equal(await family('#override p'), 'monospace');
await page.getByRole('button', {name: 'Abrir diálogo'}).click();
assert.match(await family('#geist dialog h2'), /Geist Variable/);
await page.evaluate(() => document.fonts.ready);
assert.ok(fontRequests.length > 0);
for (const url of fontRequests) assert.match(url, /geist-/); // solo la fuente importada
```

Además, para cada uno de los seis archivos: `dist/fonts/<archivo>.css` del paquete instalado contiene `@font-face`, no contiene `data:`, cada `url(./…)` existe y existe su licencia `<archivo>-OFL.txt`.

Añadir `&& node scripts/test-fonts.mjs` al final de `test:consumer`.

- [ ] **Step 3: Verificar que falla**

Run: `npm run test:consumer`
Expected: FAIL al construir el consumidor (`mokFonts` no se exporta, `fonts/geist.css` no existe).

- [ ] **Step 4: Implementar**

- Instalar: `npm install -D @fontsource-variable/figtree@5.3.0 @fontsource-variable/hanken-grotesk@5.3.0 @fontsource-variable/geist@5.3.0 @fontsource-variable/dm-sans@5.3.0 @fontsource-variable/public-sans@5.3.0`
- `src/fonts.ts` según Interfaces; exportar en `index.ts` con `export {mokFonts,type MokFont} from './fonts';`.
- `PaletteProvider`: orden del estilo `{...colors,...fontVariables(font),...style}`; con `font`, añadir `data-mk-font={font.name}` al `div`.
- `styles.css`, para el caso 1 de Review Focus:

```css
.mk[data-mk-font] .mk{--font-primary:inherit;--font-secondary:inherit;--font-display:inherit;--font-heading:inherit;--font-body:inherit}
```

- `build-fonts.mjs`: recorrer los seis paquetes y escribir `dist/fonts/<archivo>.css` (URLs `./<woff2>`) y `dist/fonts/<archivo>-OFL.txt`. Conservar `dist/fonts.css` y `dist/fonts/OFL.txt` como hoy.
- `package.json`: export `"./fonts/*.css": "./dist/fonts/*.css"`.
- `THIRD_PARTY_NOTICES.md`: una entrada por fuente nueva, con el formato de la de Inter.
- `npm run docs:api`

- [ ] **Step 5: Verificar que pasa**

Run: `npm run test:consumer` y `npm run docs:check` y `npm run typecheck`
Expected: PASS los tres.

- [ ] **Step 6: Commit** — `feat: add product font option and optional font files`

---

### Task 2: Componente `FontPicker`

**Files:**
- Create: `src/FontPicker.tsx`, `src/font-picker.css`
- Modify: `src/index.ts`, `tests/fixtures/consumer/src/fonts.tsx`, `scripts/test-fonts.mjs`, `src/api-reference.generated.json`

**Interfaces:**
- Consumes: `MokFont`, `mokFonts` (tarea 1).
- Produces:

```ts
export interface FontPickerProps extends Omit<ComponentPropsWithRef<'fieldset'>,'onChange'|'defaultValue'> {
  label?: string;                 // 'Fuente'
  fonts?: MokFont[];              // Object.values(mokFonts)
  value?: string;                 // MokFont.name
  defaultValue?: string;          // mokFonts.inter.name
  onValueChange?: (name: string, font: MokFont) => void;
}
export function FontPicker(props: FontPickerProps): JSX.Element
```

- [ ] **Step 1: Escribir la prueba que falla**

En `fonts.tsx`, dos `FontPicker` dentro de `#geist`: `label="Primera"` sin control, con un `<output aria-label="Elegida">` que escribe `name|family` desde `onValueChange`; y `label="Segunda" value="No existe"`. En `test-fonts.mjs`:

```js
const first = page.getByRole('group', {name: 'Primera'});
const second = page.getByRole('group', {name: 'Segunda'});
await expect(first.getByRole('radio')).toHaveCount(6);
await expect(first.getByRole('radio', {name: 'Inter', exact: true})).toBeChecked();
await expect(second.getByRole('radio', {checked: true})).toHaveCount(0);
await first.getByRole('radio', {name: 'Inter', exact: true}).focus();
await page.keyboard.press('ArrowRight');
await expect(first.getByRole('radio', {name: 'Figtree', exact: true})).toBeChecked();
await expect(page.getByLabel('Elegida')).toHaveText('Figtree|"Figtree Variable", sans-serif');
await expect(second.getByRole('radio', {checked: true})).toHaveCount(0);
```

Ejecutar axe (como en `test-consumer.mjs`) y esperar cero infracciones. Cargar el selector hace que se pidan solo archivos de Geist, así que la aserción de descargas de la tarea 1 sigue válida.

- [ ] **Step 2: Verificar que falla**

Run: `npm run test:consumer`
Expected: FAIL, `FontPicker` no se exporta.

- [ ] **Step 3: Implementar**

`fieldset` con `legend` y un radio nativo por fuente, con `name` de `useId`. Seguir el patrón de `src/Choicebox.tsx` (input transparente sobre la tarjeta). Tarjeta: "Ag" con `style={{fontFamily:font.family}}` y `aria-hidden`, debajo el nombre en `--secondary`; el nombre accesible del radio es solo el nombre de la fuente. Rejilla `auto-fill` con mínimo de unos 104 px; seleccionada con borde `--foreground`; foco visible con `--focus`. Exportar en `index.ts` y `npm run docs:api`.

- [ ] **Step 4: Verificar que pasa**

Run: `npm run test:consumer && npm run docs:check && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit** — `feat: add FontPicker component`

---

### Task 3: Página de documentación y guía

**Files:**
- Create: `src/FontPickerPage.tsx`, `src/site-font.ts`, `src/site-fonts.css`, `scripts/check-font-picker.mjs`
- Modify: `src/website.tsx`, `src/Catalog.tsx`, `src/catalog-navigation.ts`, `docs/integration.md`, `MOK_DESIGN.md` (§13)

**Interfaces:**
- Consumes: `FontPicker`, `mokFonts`, `MokFont`, `fontVariables`.
- Produces: ruta `/components/font-picker` ("Font Picker", después de "Filter Params"); `SiteFontContext` con valor `{font?: MokFont; setFont(font?: MokFont): void}`.

- [ ] **Step 1: Escribir la comprobación que falla**

`scripts/check-font-picker.mjs`, con la estructura de `scripts/check-separator.mjs` (puerto 3055; `run-checks.mjs` la recoge sola):

```js
await page.goto('http://localhost:3055/components/font-picker');
for (const name of ['Figtree', 'Hanken Grotesk', 'Geist', 'DM Sans', 'Public Sans', 'Inter']) {
  await page.getByRole('radio', {name, exact: true}).check();
  assert.match(await page.locator('#main-content h1').evaluate(node => getComputedStyle(node).fontFamily), new RegExp(name + ' Variable'));
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(family => document.fonts.check(`16px "${family}"`), `${name} Variable`), true);
  for (const width of [390, 1280]) {
    await page.setViewportSize({width, height: 900});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, `${name} desborda a ${width}px`);
  }
}
```

Además: tras elegir Geist, el texto de la página incluye `font={mokFonts.geist}` y `@mokanadev/design-system/fonts/geist.css`; navegar por el menú a Button conserva Geist en su `h1`; al recargar vuelve a Inter; `errors` queda vacío.

- [ ] **Step 2: Verificar que falla**

Run: `npm run build && node scripts/check-font-picker.mjs`
Expected: FAIL, no existe el radio "Figtree".

- [ ] **Step 3: Implementar**

- `site-fonts.css`: `@import` de los cinco paquetes nuevos; importarlo en `website.tsx` (Inter ya entra por `fonts.css`).
- `Website` guarda la fuente en estado (sin persistencia), la provee por `SiteFontContext` y la aplica a la raíz `.mk-website` con `style={fontVariables(font)}` y `data-mk-font={font?.name}`.
- `FontPickerPage`: patrón de `SeparatorPage` (`article.mk-docs-component-page`), con el selector controlado, un `CodeBlock` con el import del CSS y `<MokProvider font={mokFonts.<clave>}>` de la fuente elegida, una nota de que la elección es solo de vista previa, y cómo pasar una fuente propia.
- Registrar la ruta en `Catalog.tsx` y `catalog-navigation.ts`.
- `docs/integration.md`: sección "Fuente del producto" (uso, tabla archivo/clave, fuente propia, que un proveedor anidado sin `font` dentro de otro vuelve a Inter). `MOK_DESIGN.md` §13: una frase, la fuente se fija por producto con `font`, no con CSS local.

- [ ] **Step 4: Verificar que pasa**

Run: `npm run build && node scripts/check-font-picker.mjs`
Expected: PASS.

- [ ] **Step 5: Verificación completa**

Run: `npm run verify` (tarda varios minutos; ejecutar en segundo plano)
Expected: código 0, sin cambios en `tests/visual/baselines`.

- [ ] **Step 6: Commit** — `docs: add font picker page and integration notes`
