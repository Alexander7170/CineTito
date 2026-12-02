# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Cinema management system (UTN – Programación IV coursework). Angular 22 standalone app + Angular Material + Supabase (auth, tables, storage). Code, identifiers, comments and UI text are in **Spanish** — keep new code consistent with that.

Business requirements, decisions and feature status live in [src/requerimientos.md](src/requerimientos.md) (seats layout A–T with VIP/disability rows, functions with the 30-min gap rule, points, coupons, presale, combos, candy, etc.). Check it before implementing any domain feature.

## Commands

```bash
npm start                      # ng serve (development config → environment.development.ts)
npm run build                  # production build (service worker enabled, budgets below)
npm test                       # ng test → Vitest via @angular/build:unit-test
npx ng test --include src/app/pages/cliente/home/components/combos/combos.spec.ts   # single spec file (a directory path also works)
npx ng test --filter "^Combos"                                                       # filter by suite/test name regex
npx tsc -p tsconfig.app.json --noEmit                                                # fast type-check without building
```

Build budgets: initial bundle 500 kB warn / 1 MB error; **each component stylesheet 4 kB warn / 8 kB error**.

Formatting: Prettier (`printWidth: 100`, single quotes, Angular parser for HTML). No linter configured.

## Architecture

**Angular 22 conventions used here** (differ from older Angular docs):
- Services are decorated with `@Service()` (not `@Injectable`) and use `inject()` instead of constructor injection.
- Components are standalone; file names have no `.component` suffix (`home.ts`, `home.html`, `home.scss`). Templates use the built-in control flow (`@if`, `@for`).
- All page routes are lazy (`loadComponent` / `loadChildren`).

**Folder layout** under `src/app/`:
- `core/` — app-wide infrastructure:
  - `supabase/` — `SupabaseService` (creates the client, exposes it via the `Supabase` getter), `AuthService` (sign up / login / logout / current user id), `StorageService`.
  - `guards/` — functional guards (see Routing).
  - `errores-propios/` — custom error classes (`*.error.ts`).
- `features/` — one folder per Supabase table. Related tables are grouped in a parent folder, one subfolder per table:
  - `butacas/` → `butaca/`, `butaca-tipo/`
  - `flujo-compra/` → `compra/`, `entrada/`, `estadia-compra/`, `detalle-compra-candy/`, `canje-candy/`
  - `gestion-cupones/` → `cupon/`, `cupones-de-clientes/`
  - `gestion-usuarios/` → `usuario/`, `cliente/`
  - `pelicula/` → `pelicula/`, `pelicula-formato/`, `pelicula-genero/`, `pelicula-idioma/`
  - Single-table folders: `formato/`, `funcion/`, `funcion-butaca/`, `producto-candy/`, `resenia/`, `sala/`, `gestion-log/` (table `log`, files directly inside).
  - When moving a folder, relative imports change depth (e.g. a service in `flujo-compra/compra/` reaches `core/` with `../../../core/...`). Run `npx tsc -p tsconfig.app.json --noEmit` afterwards to catch broken paths.

  Each table folder holds:
  - `<x>.tabla.ts` → `XTabla`: the row exactly as stored (FKs as plain values).
  - `<x>.model.ts` → `XModel`: the object used across the app (`extends XTabla`; meant to hold resolved relations — changing it requires updating the `select` that returns it).
  - `dto/<nombre>.dto.ts` → one file per DTO. Creation/update DTOs derive from `XTabla`; query-result DTOs from models.
  - `<x>.service.ts` → queries that table: `private readonly table = inject(SupabaseService).Supabase.from('<tabla>')`.
  - Enums used only by that table (e.g. `rol-usuario.enum.ts`, `tipo-butaca.enum.ts`).
- `shared/` — reusable pieces not tied to one table:
  - `components/` — `cargando`, `spinner`, `tarjeta-pelicula`, `modal-confirmacion`, `modal-error`, `modal-informacion`.
  - `services/` — `manejador-de-errores` (global `ErrorHandler`), `modal.service`, `snack-bar.service`, and `storage-*` helpers (sessionStorage: carrito, entradas, estadía).
  - `helpers/` (e.g. `ruta-home.ts`, `fechas.ts`, Excel/PDF/QR exporters), `pipes/` (barrel `index.ts`), `directives/`, `enums/` (enums shared by several tables), `validaciones/`.
- `pages/` — screens, grouped by role:
  - `home.ts/html/scss` — **the app shell**: the top `<nav>` (role-dependent links, login/logout) + `<router-outlet>`. It is not a "home" screen.
  - `administrador/` (home, peliculas, funciones, valores-formatos, candy, panel-log, informes) with its own `administrador.routes.ts`. `empleados/` exists but is not routed yet.
  - `cliente/` (home, cartelera, proximamente, precompra, mis-compras, ver-compra, mis-peliculas, resenia, historial-canjes, mi-perfil, registro) with `cliente.routes.ts`. Login is a modal: `cliente/components/login-modal/`.
  - `empleado/home/`, `error/`.
  - `compra/` — the purchase flow (entradas → butacas → candy) with `compra.routes.ts`. It is **outside** the shell, so it has no top nav and uses its own layout.
  - Components used by a single page live inside that page's folder (`components/`).

**Roles & routing**:
- `RolUsuarioEnum`: `ANONIMO`, `CLIENTE`, `ADMINISTRADOR`, `EMPLEADO` (dueño not implemented).
- `UsuarioService.getRolUserLogueado()` returns `ANONIMO` when there is no session, otherwise the `rol` from the `usuarios` table.
- `getRutaHome(rol)` (`shared/helpers/ruta-home.ts`) maps a role to its home: `/administrador/home`, `/empleado/home`, otherwise `/cliente/home`. **Anonymous users share `cliente/home`**; cliente pages adapt to whether the user is logged in.
- Guards in `core/guards/`:
  - `esRolUsuarioGuard` — reads `data.rolesPermitidos: RolUsuarioEnum[]`; redirects to the user's home if the role is not allowed. `cliente/*` allows `CLIENTE` and `ANONIMO`.
  - `mayorEdadGuard` — on `compra/:id`; checks the movie's age rating against the client's birth date.
- Unknown routes redirect to `cliente/home`.

**Errors**: `ManejadorDeErrores` is the global `ErrorHandler` — any uncaught error is handled there, so pages don't need try/catch just for that.

## Styling

**Rule: global only if shared.** `src/styles.scss` contains only:
- base color variables (`--color-*`) and semantic tokens used by **several** components (`--pagina-*`, `--btn-primario-*`, `--btn-secundario-*`, `--btn-peligro-*`, `--card-*`, `--nav-bg`, `--alerta-error-*`);
- the reset and the font;
- global style classes prefixed with `tito-`, which define reusable looks: `.tito-btn`, `.tito-btn-primario`, `.tito-btn-secundario`, `.tito-btn-peligro`, `.tito-card`.

Anything used by **one** component lives in that component's `.scss`: CSS variables declared in `:host` at the top of the file, and classes **without** the `tito-` prefix (e.g. the nav buttons `.btn-nav` / `.activo` and the `--btn-nav-*` variables live in `pages/home.scss`). The `tito-` prefix must always mean "global". Before adding something to `styles.scss`, check that more than one component uses it.

Other styling notes:
- Component styles are encapsulated. A component `.scss` cannot `@extend` a global class (it compiles separately) — copy the properties instead.
- Use the color variables, not hard-coded hex values.
- Layouts use flexbox.
- **Angular Material overrides** live in `src/mat-angular-styles/`, one partial per Material component (`_tema`, `_form-field`, `_select`, `_checkbox`, `_snack-bar`, `_dialog`), loaded with `@use` at the top of `styles.scss` (`_tema` first, so the overrides win). They use the `mat.<componente>-overrides(...)` token mixins. Change Material looks there, not per component with `::ng-deep`.
  - All `mat-form-field`s use `appearance: 'outline'` and every `mat-select` panel gets the `tito-form-panel` class (both set in `app.config.ts`).
  - Snackbars use the panel classes `tito-snackbar-exito` / `tito-snackbar-error`.

## Visual-only changes (redesign work)

When the task is to change how the app looks:
- Edit only `.html` and `.scss` files (plus `styles.scss` / `mat-angular-styles/`). Do not change `.ts` files, services, routes, guards or Supabase queries; if a design needs new data or logic, describe what is missing instead of adding it.
- In templates, keep every binding and directive intact: `(click)`, `[routerLink]`, `routerLinkActive`, `formControlName`, `[formGroup]`, `@if` / `@for` conditions, pipes, and the component properties/methods they reference. Restructure the markup around them.
- Respect the 8 kB per-component stylesheet limit.
- The redesign is expected to change the palette: change the **values** of `--color-*` and the semantic tokens in `:root`, but keep their names (dozens of component stylesheets and `mat-angular-styles/` reference them). If a name must change, update every usage.
- **Tables**: the app has 5 tables (`administrador/` peliculas, candy, funciones, panel-log, valores-formatos). Their common look must become global classes in `styles.scss` instead of being repeated per component (not a Sass mixin — it would duplicate the CSS in every component and count against each 8 kB budget):
  - `.tito-tabla` on the `<table>`: full width, `border-collapse`, cell padding/alignment, sticky header with its colors, row border + hover, the `.cargando` row state, and the empty-table message.
  - `.tito-col-compacta` on the `<th>`/`<td>` of short columns: `width: 1%; white-space: nowrap;` (the column shrinks to its content and takes no extra space).
  - Each component keeps only what is specific to it: which columns are compact or fixed-width (e.g. Estado `130px` in peliculas), and special cells (poster image, estado pill, action buttons).
  - **`th` and `td` base styles are fixed (global); only column behavior varies.** In a component's `.scss`: `.col-x` only for column behavior (`width`, `min-width`, `text-align`, `white-space`), and `td.col-x` for the look of the cell content (`color`, `font-size`, `font-weight`, `line-height`). Never style the `th` from a component — a plain `.col-x` with appearance props would beat `.tito-tabla th` (Angular adds an attribute selector) and change the column header.
  - Goal for every table: it fits the screen width with **no horizontal scroll** (vertical scroll is fine), and the action buttons are never cut off. Don't put `min-width` on the `<table>`; don't rely on `max-width` on cells (browsers ignore it).
  - All 5 admin tables already use `.tito-tabla-contenedor` / `.tito-tabla-barra` / `.tito-tabla-scroll` / `.tito-tabla` / `.tito-col-compacta` (see the TABLAS section in `styles.scss`). Any new table must follow the same structure.
- **Granja theme — current state**: the whole app uses the "tema granja" (`--color-cielo`, `--color-pasto`, `--color-madera`, … and the `--fuente-titulos` / `--fuente-granja` fonts). Its values live directly in `:root` (`styles.scss`); the old dark palette and `_tema-granja.scss` were removed. The `fondo-campo.svg` background is `body::before`, the font is set globally on `*:not(mat-icon)`, and `mat-angular-styles/` (form-field, select, checkbox, dialog, snack-bar) have no conditional selectors. The shell still adds `.alto-pantalla` to `<app-home>` for admins, but only for layout (full-height so admin tables scroll inside).
  - Reference pages: tables → `administrador/candy`, `peliculas`, `funciones`, `panel-log`, `valores-formatos`; 2-step forms → `peliculas/creacion-pelicula`, `funciones/creacion-funcion`; summary page → `informes`; side column + sticky summary → `compra/butacas`, `compra/compra-candy`, `compra/pago`. Global theme classes: `.tito-card-granja`, `.tito-titulo-granja`, `.tito-btn-ancho`.
  - **Sass nesting trap**: never write `.estado-del-padre &` inside a nested block (e.g. `.mdc-text-field--focused & { … }` inside `mat-label { … }` inside another selector). The `&` is the **whole** parent selector, so the result looks for the outer element *inside* the field and never matches. Write the full selector instead and check the compiled CSS when in doubt.
- `public/fondo-campo.svg` (light countryside scene: sky, sun, hay texture) is the redesign background; `public/favicon.svg` is the app logo (also used in the nav's home button). Note: `src/index.html` still points the tab icon to `favicon.png`, which no longer exists.
