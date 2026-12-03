# Sistema de Cine

Trabajo práctico de **Programación IV (UTN, 2026 C2)**: aplicación web para un cine. Los clientes compran entradas eligiendo butacas en tiempo real, suman candy y combos, pagan con cupones, crédito o puntos, y reciben un PDF con QR. Los empleados validan ese QR, los administradores gestionan todo el cine y un gestor reparte los permisos del administrador.

- **App desplegada:** https://cinetito.vercel.app/
- **Repositorio:** https://github.com/Alexander7170/Alexander-Tito-tp1-progra4-2026-c2
- **Requerimientos, decisiones y estado de cada funcionalidad:** [src/requerimientos.md](src/requerimientos.md)

## Tecnologías

| | |
|---|---|
| Front | Angular 22 (componentes standalone, signals, control flow `@if`/`@for`, rutas lazy), Angular Material, SCSS |
| Backend | Supabase: Auth, Postgres con políticas RLS, funciones y triggers, `pg_cron`, Storage y Edge Functions |
| PWA | `@angular/service-worker`: instalable y con notificaciones push (Web Push con claves VAPID) |
| Librerías | `jspdf` (PDF de la compra e informes), `qrcode` y `html5-qrcode` (generar y escanear QR), `xlsx` (Excel), `chart.js` (estadísticas) |
| Tests | Vitest |

## Instalación y uso

Requisitos: Node.js 24 o superior y npm 11.

```bash
npm install
npm start          # http://localhost:4200
```

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo (usa `environment.development.ts`) |
| `npm run build` | Build de producción en `dist/` (con service worker) |
| `npm test` | Tests con Vitest |
| `npx tsc -p tsconfig.app.json --noEmit` | Chequeo de tipos rápido |

La URL de Supabase, la clave pública y la clave VAPID pública están en `src/environments/`.

El service worker y las notificaciones push **solo funcionan en el build de producción**. Para probarlos en local:

```bash
npm run build
npx serve -s dist/sistema-de-cine/browser -l 8080
```

## Roles

| Rol | Entra a | Qué hace |
|---|---|---|
| Anónimo | `/cliente/home` | Ve la cartelera, reseñas y combos, y compra entradas sin registrarse. |
| Cliente | `/cliente/home` | Además: cupones, puntos, crédito, cancelar compras, reseñas, "Mis películas", alertas de estreno y propuestas de películas. |
| Empleado | `/empleado/home` | Valida compras escaneando el QR o escribiendo el código. |
| Administrador | `/administrador/home` | Entra solo a las **zonas** que le da su rol: películas, funciones, formatos y precios, candy, combos, log, informes y estadísticas. |
| Gestor | `/gestor/usuarios` | Crea roles (un nombre más un conjunto de zonas) y se los asigna a los administradores. |

Los usuarios de staff se cargan desde Supabase. El login tiene accesos rápidos a usuarios de prueba de cada rol.

## Arquitectura

### Supabase como backend

No hay un servidor propio: Supabase cumple ese rol.

- **Políticas RLS:** deciden qué puede leer y escribir cada rol (con la función `rol_actual()`).
- **Triggers y funciones:** guardan las reglas de negocio que no se pueden saltear desde la consola del navegador. Por ejemplo, el trigger `validar_cambio_estado_compra` controla qué cambios de estado de una compra se permiten, y la RPC `cancelar_funcion` hace la cancelación de una función de forma atómica.
- **Errores:** la base lanza errores con códigos propios (`CP001`…`CP004`, `CF001`, `CF002`). El front los traduce a clases de error propias para mostrar un mensaje según el caso.
- **`pg_cron`:** limpia las reservas de butacas vencidas y dispara los avisos de películas que salen a la venta.
- **Edge Functions:** mandan las notificaciones push con la clave VAPID privada, que nunca llega al front.

La carpeta [`supabase/`](supabase/) tiene una copia de los SQL y de las Edge Functions. Lo que corre es lo que está desplegado en el proyecto de Supabase.

### Estructura de carpetas

```
src/
├── app/
│   ├── core/                  # Infraestructura de toda la app
│   │   ├── supabase/          #   Cliente de Supabase, AuthService, StorageService
│   │   ├── guards/            #   esRolUsuario, tieneZona, mayorEdad, sinPropuestaPendiente
│   │   └── errores-propios/   #   Clases de error propias + enum con los códigos de la base
│   ├── features/              # Acceso a datos: una carpeta por tabla de Supabase
│   │   ├── butacas/           #   butaca, butaca-tipo
│   │   ├── flujo-compra/      #   compra, entrada, estadia-compra, detalle-compra-combos,
│   │   │                      #   sector-candy/ (detalle-compra-candy, canje-candy)
│   │   ├── gestion-cupones/   #   cupon, cupones-de-clientes
│   │   ├── gestion-usuarios/  #   usuario, cliente
│   │   ├── pelicula/          #   pelicula, pelicula-formato, -genero, -idioma,
│   │   │                      #   propuesta-pelicula, suscripcion-pelicula
│   │   ├── roles-usuarios/    #   roles del gestor y sus zonas
│   │   └── combos, formato, funcion, funcion-butaca, gestion-log,
│   │       producto-candy, resenia, sala, suscripcion-push
│   ├── pages/                 # Pantallas, agrupadas por rol
│   │   ├── home.ts            #   Shell de la app: nav según el rol + <router-outlet>
│   │   ├── cliente/           #   home, cartelera, próximamente, precompra, mis compras, perfil…
│   │   ├── compra/            #   Flujo de compra: butacas → candy → pago (fuera del shell)
│   │   ├── administrador/     #   Una carpeta por zona
│   │   ├── empleado/          #   Validación de compras
│   │   ├── gestor/            #   Roles y asignación a usuarios
│   │   └── login-modal/, registro/, error/
│   ├── shared/                # Piezas reutilizables que no son de una sola tabla
│   │   ├── components/        #   cargando, spinner, modales, tarjeta-pelicula
│   │   ├── services/          #   Manejador global de errores, modales, snackbar, sessionStorage
│   │   ├── helpers/           #   Totales y puntos de una compra, fechas, PDF, Excel, QR
│   │   ├── pipes/, directives/, enums/, validaciones/
│   └── app.routes.ts
├── environments/
├── mat-angular-styles/        # Overrides de Angular Material (un parcial por componente)
├── requerimientos.md
└── styles.scss                # Variables de color y clases globales (prefijo tito-)
supabase/
├── functions/                 # Edge Functions (push)
└── sql/                       # Funciones, cron y tablas creadas por SQL
```

Cada carpeta de `features/` sigue el mismo esquema:

| Archivo | Contenido |
|---|---|
| `<x>.tabla.ts` | La fila tal como está en la base (las FK como valores). |
| `<x>.model.ts` | El objeto que usa la app: extiende la tabla y suma las relaciones ya resueltas. |
| `dto/` | Un archivo por DTO: los de creación o modificación salen de la tabla y los de consultas salen del modelo. |
| `<x>.service.ts` | Las consultas a esa tabla. |

Las páginas no consultan Supabase directamente: usan los servicios de `features/`. Un componente que usa una sola página vive dentro de la carpeta de esa página.

### Ruteo y permisos

- Todas las rutas son lazy (`loadComponent` / `loadChildren`) y cada rol tiene su archivo de rutas.
- `esRolUsuarioGuard` deja pasar según `data.rolesPermitidos`. El anónimo comparte las páginas de `cliente/`, que se adaptan a si hay sesión o no.
- `tieneZonaGuard` controla, en cada ruta del administrador, que su rol incluya esa zona (`data.zona`). El nav del administrador también muestra solo las zonas de su rol.
- `mayorEdadGuard` (en `compra/:id`) compara la clasificación de la película con la edad del cliente.
- `ManejadorDeErrores` es el `ErrorHandler` global: cualquier error no controlado termina ahí, así que las páginas solo atrapan los errores propios que tienen un mensaje específico.

### Estilos

`styles.scss` tiene solo lo que comparten varios componentes: variables de color, la fuente y las clases globales con prefijo `tito-` (botones, tarjetas, tablas). Lo que usa un solo componente vive en su `.scss`. Los estilos de Angular Material se cambian en `mat-angular-styles/` con los mixins de tokens, no con `::ng-deep`.

## Decisiones técnicas principales

El detalle de cada decisión está en [src/requerimientos.md](src/requerimientos.md). Las más importantes:

- **Butacas en tiempo real:** al entrar a comprar, el sistema reserva las butacas por 5 minutos (una "estadía" de compra) y las demás personas las ven ocupadas. Las reservas vencidas las libera un cron.
- **Asignación automática de sala:** al crear una o muchas funciones (por rango de fechas y días de la semana), el sistema busca una sala libre respetando la duración de la película más 30 minutos.
- **Precio por formato:** cada formato (2D, 3D, 4D, 5D) tiene su precio y sus puntos. No lo pide el enunciado, pero así funciona un cine real.
- **Puntos:** 1 punto por peso pagado, que se acredita cuando el empleado valida la compra. Las entradas y el candy se pueden canjear con puntos; las butacas VIP y los combos no.
- **Crédito:** cuando una compra se cancela, lo pagado con plata vuelve como crédito y lo pagado con puntos vuelve como puntos. El crédito se usa solo en la siguiente compra.
- **Combos:** se cargan desde Supabase; el administrador solo cambia el precio. Se aplican en el pago sobre las butacas y el candy ya elegidos.
- **Roles configurables:** un gestor arma roles con zonas fijas (un enum, porque cada zona es una pantalla que existe en el código) y se los asigna a los administradores. Quien reparte permisos no los usa, así que nadie puede darse permisos a sí mismo.
- **Cancelación de funciones:** la RPC `cancelar_funcion` acredita a todos o a nadie (una sola transacción). El push se manda después de la transacción, porque una notificación no se puede deshacer. La función no se borra: queda marcada como cancelada.
- **Notificaciones push reales (Web Push):** sirven para las alertas de estreno y para avisar de las funciones canceladas. Están disponibles solo para clientes registrados, porque el anónimo no tiene un id que dure en el tiempo.
- **Lista de espera:** no se implementó por tiempo. El motivo y el diseño previsto están en `requerimientos.md`.

## Autor

Alexander Tito
