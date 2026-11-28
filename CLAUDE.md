# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Cinema management system (UTN – Programación IV coursework). Angular 22 standalone app + Supabase (auth, `usuarios` table, storage). Code, identifiers, comments and UI text are in **Spanish** — keep new code consistent with that.

Business requirements live in [primer-analisis.md](primer-analisis.md) (seats layout A–T with VIP/disability rows, functions & templates with 30-min gap rule, points, coupons, presale, combos, etc.). Check it before implementing any domain feature.

## Commands

```bash
npm start                      # ng serve (development config → environment.development.ts)
npm run build                  # production build (service worker enabled, style budget 4kB warn / 8kB error per component)
npm test                       # ng test → Vitest via @angular/build:unit-test
npx ng test --include src/app/pages/perfil/perfil.spec.ts   # single spec file (a directory path also works)
npx ng test --filter "^Perfil"                               # filter by suite/test name regex
npx tsc -p tsconfig.app.json --noEmit                        # fast type-check without building
```

Formatting: Prettier (`printWidth: 100`, single quotes, Angular parser for HTML). No linter configured.

## Architecture

**Angular 22 conventions used here** (differ from older Angular docs):
- Services are decorated with `@Service()` (not `@Injectable`) and use `inject()` instead of constructor injection.
- Components are standalone; file names have no `.component` suffix (`home.ts`, `home.html`, `home.scss`).
- All page routes are lazy (`loadComponent`) in [src/app/app.routes.ts](src/app/app.routes.ts).

**Supabase access** goes through [SupabaseService](src/app/services/supabase/supabase.service.ts), which exposes `auth`, `storage` and table getters (e.g. `tablaUsuarios`). Other services inject it rather than creating clients. Credentials are in `src/environments/`.

**Roles & routing** — the core cross-file flow:
- `RolUsuarioEnum`: `ANONIMO`, `CLIENTE`, `ADMINISTRADOR`, `EMPLEADO`, `DUENIO` (dueño not wired yet).
- `AuthService.rolDelUsuario()` returns `ANONIMO` when there is no Supabase session, otherwise reads `rol` from the `usuarios` table via `UsuarioService`.
- `NavegacionService.navegarAHome(rol)` maps each role to its home (`administrador/home`, `empleado/home`, `cliente/home`). **Anonymous users share `cliente/home`** — there is no separate anonymous page; the cliente home is expected to adapt to whether the user is logged in.
- Guards (functional, read config from route `data`):
  - `esRolUsuarioGuard` — `data.rolesPermitidos: RolUsuarioEnum[]`; allows if the current role is in the array, otherwise redirects to that role's home.
  - `estaLogueadoGuard` — `data.rolNoPermitido`; used on `/perfil` to block `ANONIMO`.
- Login/register/logout in `AuthService` end by calling `navegarAHome` with the fresh role.

**Folder layout** under `src/app/`:
- `pages/<rol>/home/` per role, plus `pages/login`, `pages/perfil`, `pages/sala`, `pages/error`. Components used by a single page live inside that page (e.g. `pages/login/components/`).
- `components/buttons/` holds reusable buttons, re-exported through the barrel `components/buttons/index.ts` — add new buttons there. Navigation buttons are named `btn-nav-*` (selector `app-btn-nav-*`, class `BtnNav*`). Inside `buttons/`, import siblings by direct path, not via the barrel, to avoid circular imports.
- `dominio/<tabla>/` — one folder per Supabase table, holding:
  - `<x>.tabla.ts` → `XTabla`: the row exactly as stored (FKs as plain values).
  - `<x>.model.ts` → `XModel`: the object used across the app (`extends XTabla`; meant to hold resolved relations, e.g. `tipo: TipoButacaModel` instead of the FK enum — changing it requires updating the `select` that returns it).
  - `dto/<nombre>.dto.ts` → one file per DTO. `Creacion`/`Update` DTOs derive from `XTabla`; query-result DTOs (`Visualizacion`, `ConPrecio`, …) from models.
  - `<x>.service.ts` and enums used only by that table.
- `services/` — services not tied to a table: `supabase/` (client, auth, storage), `mat-angular/` (modal, snack-bar), `varios-servicios/` (navegación, manejador de errores), `compras/compra-en-curso.service.ts`.
- `enums/` — only enums shared by several tables (`idioma`) or unused. `pipes/`, `directives/`, `validaciones/`, `guards/`, `storage/` (localStorage helpers), `utils/`, `erroresPropios/` stay global.

**Styling**: global design tokens are CSS variables in `:root` in [src/styles.scss](src/styles.scss) (`--color-azul-marino`, `--color-celeste`, …). Shared button styles are global classes there (prefixed with `tito-`: `.tito-btn`, `.tito-btn-nav` which `@extend`s `.tito-btn`, `.tito-card`, …); components override them locally in their own `.scss` (component styles are encapsulated).
