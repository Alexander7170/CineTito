# Sistema de Cine

Trabajo práctico de **Programación IV (UTN)**: aplicación web para la gestión de un cine — cartelera, funciones, venta de entradas con selección de butacas, candy bar, puntos, cupones y administración por roles.

Los requerimientos funcionales y reglas de negocio completos están en [primer-analisis.md](primer-analisis.md).

## Tecnologías

- [Angular 22](https://angular.dev) (componentes standalone, rutas lazy, SCSS)
- [Supabase](https://supabase.com) — autenticación, base de datos y storage
- Vitest — tests unitarios
- Service Worker (PWA) habilitado en el build de producción

## Requisitos

- Node.js 24 o superior
- npm 11

## Instalación y uso

```bash
npm install
npm start          # levanta el servidor de desarrollo en http://localhost:4200
```

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo (usa `environment.development.ts`) |
| `npm run build` | Build de producción en `dist/` |
| `npm run watch` | Build de desarrollo en modo watch |
| `npm test` | Corre todos los tests con Vitest |
| `npx ng test --include <ruta/al/archivo.spec.ts>` | Corre un solo archivo de tests |

La configuración de Supabase (URL y clave) está en `src/environments/`.

## Roles de usuario

| Rol | Home | Descripción |
|---|---|---|
| Anónimo | `/cliente/home` | Usuario sin sesión. Puede ver cartelera, promociones, etc. Comparte el home con el cliente. |
| Cliente | `/cliente/home` | Usuario registrado: compra entradas, acumula puntos, usa cupones y crédito. |
| Empleado | `/empleado/home` | Valida compras (código o QR). |
| Administrador | `/administrador/home` | Gestiona películas, salas, funciones, candy, combos, empleados e informes. |
| Dueño | — | Gestiona administradores. *(Pendiente de implementar)* |

Las rutas están protegidas por guards según el rol (`src/app/guards/`). Secciones como **Mi perfil** requieren estar registrado.

## Estructura del proyecto

```
src/
├── app/
│   ├── pages/            # Páginas (una carpeta por rol + login, perfil, sala, error)
│   ├── components/
│   │   └── buttons/      # Botones reutilizables (exportados desde index.ts)
│   ├── services/         # Auth, navegación, Supabase, usuarios, storage
│   ├── guards/           # Control de acceso por rol
│   ├── models/           # Interfaces de los datos
│   ├── enums/            # Roles, tipos de butaca, formatos, etc.
│   └── app.routes.ts     # Definición de rutas
├── environments/         # Configuración de Supabase
└── styles.scss           # Estilos globales, variables de color y clases de botones
```

## Autor

Alexander Tito
