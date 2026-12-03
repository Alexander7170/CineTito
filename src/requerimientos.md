
Butacas: son 20 filas. De la A a la T y 4 columnas por el lado izquierdo, 20 en el centro y 4 columnas por el lado derecho.
La fija J y K son para dispacitados, las columnas son 2 para el izquierdo, 10 al centro y 2 columnas al lado derecho
Las ultimas 3 filas, las R, S, T filas son para VIP.
Las butacas VIP tiene un recargo extra, no son canjeables por puntos, no vienen incluido en la preventa.
Si una butaca VIP entra en un combo, el combo cubre el precio base y la VIP paga solo su recargo aparte.
El admin gestiona el precio de las butacas VIP.
Cada tipo de butaca debe estar marcada de forma diferente. 

# Decisiones Importante: 

Peliculas
En la creacion de una pelicula nueva:
    - Si esta 'en cartelera' la fecha de estreno se fija con la fecha de hoy.
    - Si esta 'Proximamente' la fecha de estreno la setea el Admin.
    - Si esta 'Oculta' la fecha de estreno se fija con la fecha de hoy pero no se muestra ni en cartelera ni en el formulario de creacion de funciones
    - Solo aca se decide si la peli esta en proximamente o no lo esta

Una vez intanciada, si se quiere modificar el estado de la peli

    - Si esta 'en cartelera' o 'Proximamente', muestra el boton de 'Ocultar'
    - Si esta 'Oculta', aparece 'Habilitar' que permite automaticamente cambiar la pelicula a 'en cartelera' o 'proximamnete' dependiendo de la fecha de estreno
    - La fecha de estreno de la pelicula NO SE PUEDE POSPONER

Solo se permite modificar el nombre, sinopsis, portada, genero y clasificacion porque son los datos que no rompen nada con otras entidades o con logica de negocio.

Precios por formato
Los mails no piden que el precio cambie segun el formato (2D, 3D, 4D, 5D). Es decision propia: cada formato tiene su precio
y sus puntos (valores-formatos), porque en la vida real un 3D o 4D cuesta mas. Justificarlo en la defensa y en el README.

Supabase como backend
No hay backend propio: Supabase (tablas + politicas RLS + funciones/triggers + pg_cron + Edge Functions) cumple ese rol.
Las reglas de negocio que no se pueden saltear desde el front (por ejemplo, desde la consola del navegador) van en la base.
Los triggers lanzan errores con codigos propios (CP001, CP002...) y el front los traduce a errores propios
(ErroresCodigosEnum + core/errores-propios/errores-de-compra) para mostrar un mensaje segun el caso.


# LISTA DE FUNCIONALIDADES

### *Registrarse* Estado: EN REVISION
Como cliente quiero poder registrarme para obtener los beneficios y guardar mis compras

Nota:
- Falta validar la fecha nacimiento antes del dia actual
- Falta agregar un boton que permita visualizar la constraseña

### *Iniciar sesion* Estado: COMPLETADO
Como usuario registrado quiero poder iniciar sesion para entrar al sistema con 
mi respectivo rol y usarlo.


### *Cerrar sesion*: Estado: COMPLETADO
Como usuario registrado quiero poder cerrar sesion

# Modulo peliculas

### *Crear Peliculas* Estado: COMPLETADO
Como administrador quiero crear una pelicula para usarla en funciones.

### *Modificar pelicula*: ESTADO: COMPLETADO
Solo se puede modificar el nombre, la sinopsis, portada y clasificacion y el genero


### *Ver peliculas en cartelera* Estado: COMPLETADO
Como cliente quiero ver todas las peliculas disponibles en cartelera

Alternativo:
Ninguna pelicula en catalogo. Se muestra un mensaje en su lugar.

### *Ver peliculas para el admin* Estado: COMPLETADO
Como administrador quiero ver todas las peliculas cargadas.

### *ACTIVAR/DESCATIVAR pelicula* Estado:COMPLETADO
Como administrador quiero Modificar el estado de una pelicula a en cartelera
Como administrador quiero Modificar el la fecha de estreno de una pelicula proximamente

Regla de alex: Las peliculas que fueron cambiadas de cartelera a oculto y tenian funciones, las funciones seguiran ocupando lugar, solo que no seran comprables sus entradas. Los que ya compraron entradas a esa funcion, en su sector de "Mis peliculas" van a poder ver esa pelicula. 
Los que estaban comprando, si no pagaron, se les sacara de la pagina. a su home y el mensaje

### *Buscador* ESTADO: COMPLETADO
El listado de peliculas tiene incorporado un buscador que filtre por nombre

### *Filtraciones por genero* ESTADO: COMPLETADO
Los usuarios pueden filtrar peliculas por genero.

### *Proximas peliculas* ESTADO: COMPLETADO
Como administrador quiero definir una pelicula como "proximamente" para que aparesca en el sector de "Proximamente" visible para los usuarios
Como cliente quiero visualizar las peliculas proximamente a estrenarse con su fecha de estreno

Flujo: 
-1. Administrador elige que la pelicula estara en estado "proximamente"
-2. Admministrador elige una fecha para decidir cuando esa pelicula pasara a cartelera
-3. Sistema verifica formato fecha correcta
-4. Sistema verifica fecha no pasada.
-5. Administrador guarda cambios.
-6. Cliente registrado entra a sector de "Proximamente"
-7. Cliente registado visualiza todos las peliculas proximamente a estrenarse, con su fecha de estreno.

### *Suscripcion a peliculas proximas* Estado: COMPLETADO
Como cliente registrado quiero suscribirme a peliculas que estan en proximamente y recibir notificacion cuando este disponible para comprar entradas.
Una vez que se avisa, los usuarios ya no quedan suscritos (la suscripcion se borra).

Decisiones:
- Es una notificacion PUSH real (Web Push): llega aunque la app este cerrada (el navegador tiene que estar abierto).
  Suma al punto de PWA de la consigna. Funciona en PC y Android desde el navegador; en iPhone solo con la app instalada.
- Solo clientes registrados. El anonimo no tiene un id que dure en el tiempo (la estadia dura 5 minutos y se borra)
  y sin anonymous sign-in no hay forma segura de guardarle algo propio. Si toca el boton: "Las notificaciones solo
  estan disponibles para usuarios registrados".
- Cuando se avisa: cuando se pueden comprar entradas. Con preventa (algun formato con precio_preventa) en
  fecha_estreno - 7 dias; sin preventa en fecha_estreno. Solo peliculas activas. No depende de que tenga funciones.
- La fecha de aviso no se guarda: se calcula cada vez en la funcion SQL peliculas_a_notificar().
- Las notificaciones son de la SESION, no solo del dispositivo: al cerrar sesion se desregistra el dispositivo
  (se borra su fila y se hace unsubscribe del navegador); al iniciar sesion (o abrir la app logueado) se vuelve a
  registrar a nombre de quien entro, si el navegador ya tiene el permiso. Dos pestanias = una sesion = un aviso.
  Si el cliente no tiene ninguna sesion abierta cuando se avisa, ese aviso no le llega.
- Un aviso por pelicula y por dispositivo: suscrito a 2 peliculas que abren la venta juntas -> 2 notificaciones.

Como esta hecho:
- Boton en Proximamente: "Recibir notificacion" / "No recibir notificacion" (+ etiqueta "Te avisamos cuando salga
  a la venta"). Al suscribirse pide el permiso del navegador (SwPush.requestSubscription con la clave VAPID publica)
  y guarda el dispositivo; si no hay permiso o no hay service worker, no guarda la pelicula.
- Tablas: suscripcion_peliculas (id_pelicula, id_cliente, fecha_suscripcion) = que peliculas quiere cada cliente;
  suscripciones_push (id, id_cliente, endpoint unico, p256dh, auth) = sus dispositivos. Separadas para no repetir
  los datos del dispositivo por cada pelicula y soportar varios dispositivos por cliente.
- Claves VAPID: la publica en environment.ts (campo VAPID), la privada solo en los Secrets de Supabase
  (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT). La privada firma cada push.
- Funcion SQL peliculas_a_notificar(): devuelve las peliculas activas con suscriptores y la venta abierta.
- Edge Function avisar-peliculas-a-la-venta (Verify JWT apagado): recibe { idsPeliculas } y no valida si estan a la
  venta (eso lo decide quien la llama). Manda el push a cada dispositivo de cada suscriptor de esas peliculas
  (libreria web-push), borra los dispositivos vencidos (404/410) y borra las suscripciones avisadas.
  Al tocar la notificacion se abre /cliente/pelicula/:id (lo resuelve el service worker de Angular).
- Cron avisar-peliculas-a-la-venta cada 10 minutos (pg_cron + pg_net): ejecuta lanzar_avisos_de_venta(), que solo
  llama a la Edge Function si peliculas_a_notificar() devuelve algo, y le pasa esos ids.
- Boton "Enviar avisos de venta" en administrador/peliculas (temporal, para la demo): llama a la Edge Function con
  una pelicula fija, este o no a la venta, para mostrar que la notificacion llega.
- El codigo de la Edge Function y los SQL estan en la carpeta supabase/ del repo (copia; lo que corre es lo del Dashboard).
- El service worker solo corre en el build de produccion: para probar en local, npm run build +
  npx serve -s dist/sistema-de-cine/browser -l 8080.

Limitacion conocida: si la sesion termina sin "Cerrar sesion" (vence o se borran los datos del navegador), la fila
del dispositivo queda a nombre del cliente anterior y no se reasigna al siguiente (RLS no deja tocar filas ajenas).
Se resolveria con una funcion SQL security definer que reasigne el dispositivo.

### *Las peliculas deben mostrar su puntuacion* ESTADO: COMPLETADO
Todas las peliculas que tengan reseñas muestran la puntuacion promedio, sino un msj simple de sin reseñas

# Modulo funciones

Regla de negocio: No puede haber funciones antes de que pase media hora de que terminó la función anterior en esa sala.

### *Ver funciones de peli como Admin* ESTADO:COMPLETADO
Los administradores pueden ver todas las funciones de una pelicula y a partir de alli. Poder crear una funcion con esa peli

### *Crear una Funcion* ESTADO: COMPLETADO
Como administrador quiero crear una funcion para una pelicula, en un horario, en una fecha, en un formato, en un idioma.

Flujo: 
-1. Administrador elige una pelicula de la lista de peliculas
-2. Administrador elige un formato de la lista de formatos disponibles de esa pelicula
-3. Administrador elige un idioma de la lista de idiomas dispobles de esa pelicula
-4. Administrador elige una fecha
-5. Administrador elige el horario de inicio de la funcion.
-6. Sistema busca una sala disponible por el inicio de la funcion y la duracion de la pelicula.
-7. Sistema crea la funcion.

Flujo alternativo: 

No hay sala disponible: Mostrar mensaje si la sala no esta disponible EN ESE horario

### *Crear muchas funciones* ESTADO: COMPLETADO

El administrador podra crear muchas funciones a travez de automatizaciones.
Flujo: 
-1. Administrador elige una pelicula de la lista de peliculas
-2. Administrador elige un formato de la lista de formatos disponibles de esa pelicula
-3. Administrador elige un idioma de la lista de idiomas dispobles de esa pelicula
-4. Administrador elige un rango de fechas
-5. Administrador elige un mismo horarios para todas las funciones que se generen
-6. Administrador elige dias de la semana en la que se generara funciones.
-7. Sistema busca una sala disponible por el inicio de la funcion y la duracion de la pelicula.
-8. Sistema crea las funciones.

### *Ver funciones de pelicula como cliente* ESTADO: COMPLETADO

# Modulo formatos

### *Visualizar formatos* ESTADO: COMPLETADO
Los administradores pueden visualizar todos los formatos con su respectivo precio y puntos

### *Modificar formatos* ESTADO: COMPLETADO
Los administradores pueden modificar el precio y los puntos de un formato.

# Modulo butacas

### *Butacas tiempo real* ESTADO: COMPLETADO
Los usuario podran visualizar un mapa de la estructura de las butacas.
Las butacas se distinguiran por el tipo de butaca, si es VIP, discapacitados o normal
Las butacas se distinguiran por su estado, si esta ocupado, reservado o disponible
El sistema le reserva automaticamente butacas al cliente, la cantidad de butacas por el numero de entradas compradas. Preferentemente eligira butacas unidas
El cliente puede cambiar a otras butacas y verificar disponibilidad antes de reservarlas.
Si la butaca no esta disponible, entonces la pantalla se actualiza (se actualiza el estado de las butacas), muestra mensaje al usuario indicando que las butacas no estan disponibles y 
el sistema vuelve a redirigir a las mismas butacas elegidas previavente por el sistema.
Si la butaca esta disponible, entonces el cliente reserva esas butacas, y las que estaban previamente reservadas por el sistema, estaran de nuevo disponible
Una vez que hizo la compa 
Visualizar, al momento de seleccionar la butaca, las butacas disponibles y ocupadas y con discapacidad(resaltadas visualmente).

### *Limpiar estadias vencidas* ESTADO: COMPLETADO
Un job de pg_cron (eliminar-estadias-vencidas) corre cada minuto y ejecuta
delete from estadia_compra where vigencia < now().
La FK funcion_butacas.id_estadia_compra es ON DELETE SET NULL: al borrar la estadia, la base libera sola sus butacas.
Ese update dispara Realtime, asi que el mapa de butacas de todos se actualiza sin recargar.
Cubre el caso de quien cierra la pestaña de golpe (la app no llega a borrar su reserva): la butaca queda libre como
mucho un minuto despues de vencer. Indice en funcion_butacas(id_estadia_compra) para que liberar sea directo.
Corre dentro de Supabase, no depende de que haya usuarios en la app.
Antes corria una vez por noche y una butaca abandonada quedaba bloqueada hasta la madrugada.

# Modulo Candy
Los usuarios pueden comprar productos del sector candy adheridas a una compra, esto quiere decir,
que los productos del candy se verifica junto con el codigo QR.
Los usuarios pueden elige la forma de abono al final de la compra, y alli puede elegir si la compra del candy lo paga con puntos o con otra forma de pago.
Los administradores gestionan todo lo relacionado con lo candy.

### *Crear un producto candy* ESTADO:COMPLETADO

### *Visualizar tabla producto candy* ESTADO: COMPLETADO

### *Modificar producto candy* ESTADO: COMPLETADO

### *Desactivar/activar producto candy* ESTADO: COMPLETADO

### *Visualizar productos disponibles* ESTADO: COMPLETADO

### *Agregar al carrito productos candy* ESTADO: COMPLETADO

## Flujo de compra base

### *Crear una compra* ESTADO: COMPLETADO
Los clientes pueden crear una compra luego de que hayan eligido las butacas de una funcion.
Opcionalmente pueden elegir productos del sector candy y luego generar la compra.
Regla: La compra es solo un "click" a un boton, no mas que eso.

### *Visualizar compra creada* Estado: COMPLETADO
Los clientes pueden visualizar su compra, mostrando el codigo, con su representacion en QR y los datos de la entrada
y de los productos del sector candy si es que pidio.

Como se guarda el candy (detalle_compras_candy):
- cantidad: lo que se entrega (lo pagado aparte + lo que vino en combos). No incluye lo canjeado con puntos (eso va a canjes_candy).
- precio_unitario: lo que valia cada unidad al momento de la compra.
- importe: la plata que entro por esa fila. No siempre es precio_unitario x cantidad (lo que vino en combo ya esta cobrado en el combo).
  Todas las cuentas de plata (total de la compra, informes, PDF) usan importe.

### *Generar PDF de la compra* ESTADO: COMPLETADO
El sistema genera el PDF de la entrada y los clientes pueden descargarla localmente.
Muestra entradas, candy, canjes y combos.

### *Validar compra* ESTADO: COMPLETADO
Los empleados pueden validar una compra ingresando el codigo de la compra o escaneando el QR de la compra

Reglas (las controla el trigger compras_cambio_estado en Supabase, funcion validar_cambio_estado_compra):
- Solo se puede cambiar el estado de una compra ABONADA.
- Ya validada -> error CP001. Cancelada -> error CP002.
- Solo se puede validar dentro de las 2 horas previas al inicio de la funcion (ni antes, ni despues de que empezo) -> error CP003.
El front (updateEstadoCompra) traduce el codigo a CompraValidadaError, CompraCanceladaError o CompraFueraDeHorarioPermitidoError
y la pantalla del empleado muestra un mensaje segun el error.
La pantalla del empleado muestra tambien los combos de la compra. El candy a entregar ya incluye el candy de los combos.

### *Resticcion de edad* ESTADO: COMPLETADO
Al mometo de ingresar a ver las butacas de una funcion, se restringuira a los que no cumplen la edad minima.
Si lo cumplen, se mostrara, junto con la compra un aviso de la clasificacion de la pelicula
Si son anonimos se dara el aviso como toast, diciendo la clasificacion de la peli si es +13 o +18

# Modulo puntos

### *Abonar con puntos* ESTADO: COMPLETADO
Los clientes pueden abonar un producto del candy o una entrada por puntos si es que les alcanza.

### *enviar puntos a cliente* ESTADO: COMPLETADO
Los empleados al momento de validar la entrada, se enviara los puntos ganados al cliente si esta registrado.
1 punto equivale a 1 peso abonado con tajeta o con credito.
Esto se hace para evitar puntos negativos por culpa de la cancelacion de la entrada 
Los puntos no son transmisibles a otros usuarios.

### *Ver mis puntos* ESTADO: COMPLETADO
Los clientes pueden ver sus propios puntos en "Mi perfil" y al momento de la compra

### *Historial de canjes de puntos* ESTADO: COMPLETADO
Los clientes pueden ver su historial de canjes que hicieron con sus puntos.
Detalla en que gastaron sus puntos.

# Modulo Cupones

### *Asignar cupones primera compra* ESTADO: COMPLETADO
Los clientes reciben automaticamente un cupon de "Primera compra" solo al registrarse la primera vez.
El cupon se efectua siempre en la primera compra, lo apliques o no. (¿Obligar al usuario a aplicarlo ?)

### *Aplicar un cupon* ESTADO: COMPLEATADO
Los usuarios pueden aplicar cupones a una compra, la cual hara un respectivo descuento.
No acumulables. Aplican al final de la compra. No se aplican a lo canjeado con puntos.
El descuento se calcula sobre todo lo que se paga con plata (tarjeta + credito). Primero se descuenta el cupon y despues el credito paga lo que queda.
No reembolsables: al cancelar se devuelve lo que se pago, ya con el descuento restado.

### *Modificar descuentos cupones* ESTADO: COMPLETADO
Los administradores pueden modificar el nivel de descuento de los cupones

### *Generar cupones mayor edad* ESTADO: COMPLETADO
Los administradores pueden generar nuevos cupones a todos las personas mayores de 50 años.
Estos cupones son acumulativos, un cliente pueden tener varios cupones de mayor edad a la vez.

# Modulo Butaca VIP

### *Modificar Recargo butaca VIP* ESTADO: COMPLETADO

### *Recargar entradas por Butaca VIP* ESTADO: COMPLETADO

## Modulo reseñas

### *crear Reseñas* ESTADO: COMPLETADO
El usuario puede dejar reseñas. Una calificacion de entrellas a cada pelicula pelicula vista y un 
comentario corto.

REGLA DE NEGOCIO DE ALEX (VALIDADA POR PROFE): Solo puede dejar reseñas si vio la pelicula
REGLA DE NEGOCIO DE ALEX: Por usuario una sola reseña para esa pelicula.

### *ver reseñas de peliculas* ESTADO: COMPLETADO
El usuario puede ver reseñas ANTES de sacar la entradas

### *puntuacion promedio de peliculas* ESTADO:COMPLETADO
Por cada pelicula se visualizara su puntuacion. La puntuacion representa el promedio de las reseñas.

REGLA DE NEGOCIO DE ALEX: Si el promedio no se puede sacar, entonces no se mostrara ninguna puntuacion pero si un mensaje de SIN PROMEDIO.

# Modulo registros

### *Historial de compras* ESTADO: COMPLETADO
Los clientes podran visualizar el historial de las peliculas que compraron y que fueron validadas.
De cada pelicula, podran ver el poster, la calificacion propia y el comentario

### *Log admin* ESTADO: COMPLETADO
El administrador puede ver quien creo una funcion, quien la valido, quien modifico, los cambios de administradores o de empleados, el log .
El log se debe ver la fecha y hora, el cambio, el empleado involucrado, detalles del cambio.

### *Generar informe* ESTADO: COMPLETADO
El admin genera un informe por dia. Ese informe lo visualiza inmediatamente, no persiste en base de datos.
Un informe contiene la facturacion de ese dia y la cantidad de entradas vendidas.
Supongo que tambien muestra la facturacion del candy aparte.
Se toman las compras creadas ese dia.
- "Total facturado": solo compras ABONADAS y VALIDADAS (las ventas que siguen en pie).
  Desglose: Entradas + Candy + Combos - Descuentos (cupones).
- "Compras canceladas (quedo como credito)": total de las compras CANCELADAS de ese dia. No se facturan,
  pero su plata entro ese dia y se quedo en el cine como credito del cliente.
- "Pagado con credito": credito usado en todas las compras del dia (tambien las canceladas). No es plata nueva,
  ya habia entrado otro dia.
- "Plata ingresada" = Total facturado + Compras canceladas - Pagado con credito.
  Ejemplo: lunes compra A $5000 con tarjeta, martes la cancela, miercoles compra B $5000 con ese credito.
  Lunes: plata ingresada $5000. Miercoles: $0. En total entraron $5000, que es lo real.
Los puntos no aparecen en el informe.
"Entradas vendidas" cuenta todas las de compras vigentes, tambien las canjeadas con puntos y las de combos.
El credito no cambia el monto de cada entrada: se guarda una sola vez en compras.credito_usado.

### *Exportar informe a PDF* ESTADO: COMPLETADO
El admin podra exportar el informe de facturacion a PDF. Incluye Combos y Compras canceladas en el desglose.

### *Exportar informe a Excel* ESTADO: COMPLETADO
Mismas filas que el PDF.

# Modulo visualizaciones peliculas

### *Visualizar peliculas mas vistas* ESTADO: COMPLETADO
Los usuario podran visualizar en pagina principal las 3 peliculas mas vistas.

REGLA DE NEGOCIOS DE ALEX:
    1. Una pelicula se considerarar vista cuando se haya comprado la entrada y efectivamente se haya validado el codigo QR.
    2. Si no hay 3 peliculas mas vistas, Se elegira aleatoriamente.

### *Grafico estadistico* ESTADO: COMPLETADO
El admin VISUALIZA en graficos pelis mas vistas: por semana y por mes.
El admin tien que saber el producto de candy con mas ventas, por semana y por mes y visualizarlo en graficos

### *Visualizar producto candy mas vendidad* ESTADO: COMPLETADO


# Modulo preventa

### *Preventa* ESTADO: COMPLETADO

Las funciones verifican si la misma pelicula tiene precio especial de preventa, si no es asi, entonces toman en cuenta el precio del formato de la pelicula.
El admin configura preventa pelicula por pelicula.Yo lo voy a hacer peli con formato por peli con formato
La preventa esta disponibles 7 dias antes de fecha de estreno de pelicula.


# Modulo Cancelacion entradas y credito

### *cancelar entrada* ESTADO: COMPLETADO
Una entrada puede ser cancelada 2 horas antes de inicio de funcion
Tambien lo controla el trigger de compras en Supabase: cancelar con menos de 2 horas -> error CP004.

Reglas en concecuencia a la cancelacion de la entrada:

- Si pagaste un monto con credito, te devuelven el credito.
- Si pagaste un monto con efectivo y cancelaste la compra, te devuelven en forma de credito el monto en efectivo
- Recibes puntos si abonaste con tarjeta
- Una compra validada no puede ser cancelada.
- Recibes puntos al momento en que la compra es validada.
- Recibes puntos por la parte abonada en credito
- Al cancelar la compra, te devuleven los puntos gastados, en forma de puntos
- Los puntos obtenidos nunca son arrebatados.

Como esta hecho: el cliente cancela desde "Mis compras". Un modal le muestra la pelicula, la fecha, y cuantos puntos
y credito se le devuelven. Solo se puede cancelar una compra ABONADA. cancelarCompra recibe el id y busca la compra
fresca en la base (por si se cambio en otra pestaña). Necesita la politica RLS "cliente cancela su compra" en compras.

### *Usar credito* ESTADO:COMPLETADO
- El sistema verifica si el usuario tiene credito, si tiene entonces usara automaticamente el credito
- El credito solo se puede utilizar en el cine
- Los usuarios pueden ver cuanto credito tienen

Como esta hecho: el credito es plata real que el cliente ya pago antes y el cine le debe (viene de compras canceladas).
- Se usa todo el que alcance, despues del descuento del cupon. Se guarda en compras.credito_usado.
- Da puntos al validar, igual que la tarjeta (esa plata nunca dio puntos, porque la compra cancelada no se valido).
- Se informa con un snackbar al pagar y en "Ver compra" (pagado con credito / pagado con tarjeta).


## Modulo combos

Un combo es un conjunto de entradas (todas del mismo formato) y productos del candy, a un precio fijo.
Los combos se abonan con dinero o credito, no con puntos, y son reembolsables (en forma de credito).
Si una entrada del combo cae en una butaca VIP, paga solo el recargo VIP aparte.

DECISION: el mail (03/03) solo pide "un precio fijo que yo pueda configurar desde el panel de admin".
Los combos se cargan desde Supabase y el admin solo modifica el precio. No hay crear, borrar ni activar/desactivar
desde la app (por eso la tabla combos no tiene estado).

Tablas:
- combos: id, nombre, precio, formato, cantidad_entradas.
- combos_productos: el combo + id_producto + cantidad (que productos del candy incluye cada combo).
- detalle_compras_combos: que combos se usaron en cada compra (combo, cantidad, precio_unitario al momento de la compra).
  Se guarda el precio porque el admin puede cambiarlo despues y la compra vieja no tiene que cambiar.

### *Crear combos* ESTADO: NO APLICA
Se cargan directamente en Supabase (ver DECISION).

### *Ver combos como admin* ESTADO: COMPLETADO
Tabla en administrador/combos con nombre, entradas, productos (imagen, cantidad, nombre) y precio.

### *Modificar precio de combo* ESTADO: COMPLETADO
Boton "Editar" en la tabla -> administrador/combos/modificacion/:id. Solo se edita el precio.
Queda registrado en el log (MODIFICAR_PRECIO_COMBO).

### *Ver combos en Home del cliente* ESTADO: COMPLETADO
Debajo de las peliculas mas vistas. Cada combo muestra nombre, cantidad de entradas y formato,
los productos con imagen, cantidad y nombre, y el precio grande.

### *Ver combos en seccion de compra* ESTADO: COMPLETADO
En la pagina de pago. Solo aparecen los combos del mismo formato que la funcion.

### *Aplicar combo* ESTADO: COMPLETADO
El cliente no elige el combo antes: elige butacas y candy como siempre, y en el pago aplica el combo con + / -.
- Solo se puede sumar un combo si alcanzan las butacas libres (ni canjeadas ni ya usadas en otro combo)
  y el candy libre de cada producto del combo. Se puede aplicar varias veces el mismo combo y varios combos distintos.
- Las butacas del combo quedan con monto_abonado 0 (o el recargo si es VIP). El candy del combo sigue en
  detalle_compras_candy (cuenta en cantidad, no en importe). La plata del combo va en detalle_compras_combos.
- Lo que esta dentro de un combo no se puede canjear con puntos.
- El cupon tambien descuenta sobre los combos. El credito tambien paga combos.
- Cancelar devuelve el precio del combo como credito (getTotalCompra incluye los combos, ya con el descuento restado).
- Da puntos al validar, igual que el resto de lo pagado con plata o credito.
- Ver compra, el PDF de la compra y la pantalla del empleado muestran los combos usados.

# RECUPERATORIO (mail del 10/03, "Por el retraso del proyecto...")

## Modulo propuestas de peliculas

Los clientes proponen peliculas que no esten en la cartelera (titulo, descripcion y por que la quieren ver en el cine).
El admin ve las propuestas y las acepta o rechaza. Al aceptar, lo lleva a crear pelicula con los datos ya cargados.

Decisiones:
- Solo clientes registrados. Un anonimo no tiene id, asi que no se podria controlar "una propuesta a la vez".
  Si un anonimo toca el boton: "Las propuestas solo estan disponibles para usuarios registrados".
- "Una propuesta a la vez" = un cliente puede tener muchas propuestas, pero solo una PENDIENTE al mismo tiempo.
  Cuando el admin la resuelve, puede mandar otra.
- La propuesta queda ACEPTADA recien cuando la pelicula se crea, no al tocar "Aceptar". Si el admin sale del
  formulario sin crearla, la propuesta sigue pendiente (nunca queda una aceptada sin pelicula).
- Sin realtime: el admin ve las propuestas nuevas al entrar o recargar la pagina.
- El cliente ve el historial de sus propuestas con su estado (no lo pide el mail, pero si no, nunca se entera de
  que paso con su propuesta).

Tabla propuestas_peliculas: id (PK, no cambia nunca), id_cliente, titulo, descripcion, motivo,
estado (PENDIENTE / ACEPTADA / RECHAZADA), created_at.
- Indice unico parcial una_propuesta_pendiente_por_cliente: unique (id_cliente) where estado = 'PENDIENTE'.
  No es la clave primaria: es una regla de negocio. Si se viola, Postgres devuelve 23505 y el front lo traduce a
  PropuestaPendienteError (ErroresCodigosEnum.PROPUESTA_REPETIDA_PENDIENTE).
- Politicas: el cliente ve e inserta solo las suyas (y solo como PENDIENTE). El admin ve todas y solo puede pasar
  una PENDIENTE a ACEPTADA o RECHAZADA. Grant de update solo sobre la columna estado.
- SQL en supabase/sql/propuestas-peliculas.sql.

Doble proteccion: el front no deja llegar al formulario si ya hay una pendiente (consulta + guard) y la base lo
asegura con el indice (por si se saltea el front o hay dos pestanias).

### *Proponer pelicula* ESTADO: COMPLETADO
Al final de la cartelera: si el cliente no tiene propuesta pendiente, "¿No encontras la pelicula que queres ver?"
+ boton "Proponer pelicula"; si tiene una, se muestra "Tu propuesta: X" en revision + "Ver mis propuestas".
Pagina cliente/proponer-pelicula: titulo, descripcion y motivo (obligatorios), Enviar y Volver.
Guards: esRolUsuarioGuard (solo CLIENTE) + sinPropuestaPendienteGuard (si tiene una pendiente lo manda a
Mis propuestas con un mensaje).

### *Mis propuestas* ESTADO: COMPLETADO
Pagina cliente/mis-propuestas (en el menu del cliente): todas sus propuestas, la mas nueva primero, con titulo,
fecha, descripcion, motivo y estado (pipe estadoPropuesta: En revision / Aceptada / Rechazada).

### *Ver y resolver propuestas como admin* ESTADO: COMPLETADO
Pagina administrador/propuestas (en el menu del admin): tabla con las PENDIENTES (la mas vieja primero) con fecha,
cliente (nombre, apellido, mail), titulo, descripcion y motivo.
- Aceptar: va a administrador/peliculas/creacion?propuesta=<id>. Nombre y sinopsis se precargan con el titulo y la
  descripcion; el resto lo completa el admin. Al crear la pelicula, la propuesta pasa a ACEPTADA.
- Rechazar: pide confirmacion y la pasa a RECHAZADA.
- Las dos acciones quedan en el log (ACEPTAR_PROPUESTA, RECHAZAR_PROPUESTA).

## Modulo roles configurables

Crear roles que den acceso a ciertas partes del administrador (ej: un rol que solo vea reportes) y asignarlos a usuarios.
El ejemplo del mail ("un rol que solo acceda a reportes") es lo que el sistema tiene que PERMITIR hacer: los roles no
vienen cargados, los crea el gestor desde la app.

Decisiones:
- Nuevo tipo de usuario GESTOR (valor nuevo en rol_usuario y en RolUsuarioEnum), aparte de ADMINISTRADOR y EMPLEADO.
  El gestor solo crea roles y los asigna; no entra al administrador. El que reparte permisos no los usa y el que los
  usa no los reparte, asi que nadie puede darse permisos a si mismo.
- Los usuarios (administradores y gestores) los carga el dueño a mano en Supabase. La app no crea usuarios de staff.
- Zonas = las partes del administrador. Son un enum FIJO (zonas en Supabase, ZonasEnum en el front) porque cada zona es
  una pagina que existe en el codigo: el gestor no puede inventar una zona nueva. Una zona = un link del nav:
  ZONA_PELICULAS, ZONA_FUNCIONES, ZONA_FORMATOS, ZONA_CANDY, ZONA_PANEL_LOG, ZONA_INFORMES, ZONA_COMBOS, ZONA_ESTADISTICAS.
  Excepcion: Propuestas va dentro de ZONA_PELICULAS, porque aceptar una propuesta es crear una pelicula (mismo permiso).
  Informes y Estadisticas van separadas: juntarlas es trabajo del gestor al armar un rol, no del enum.
  La lista de espera y la cancelacion de funciones (cuando se hagan) entrarian en ZONA_FUNCIONES; no se agregan zonas
  por adelantado (en un enum de Postgres agregar es facil y sacar es dificil).
- Roles = filas de una tabla (los crea el gestor). Un rol tiene nombre y al menos una zona.
- Un administrador tiene un solo rol (o ninguno). Sin rol no entra a ninguna zona: es el estado inicial de todo admin.
- El home del admin (/administrador/home) es una bienvenida sin guard: "Hola X, tu rol es Y" + una tarjeta por zona,
  o "todavia no tenes un rol asignado". Estadisticas paso a /administrador/estadisticas (antes era el home): si no,
  un admin sin esa zona entraba en loop (el guard lo mandaba al home y el home lo rebotaba).
- DUENIO y ANONIMO quedan en el tipo rol_usuario de Supabase sin uso (sacar un valor de un enum de Postgres obliga a
  recrear el tipo y las politicas que lo usan). ANONIMO se usa solo en el front ("no hay sesion"), nunca se guarda.

Tablas:
- roles_generadas_por_gestor: id, nombre (unique). Nombre repetido -> 23505 -> RolNombreRepetidoError
  (ErroresCodigosEnum.ROL_NOMBRE_REPETIDO).
- roles_con_zonas: PK (id_rol, zona). id_rol -> roles_generadas_por_gestor (on delete cascade). Una fila por zona del rol.
  Se eligio tabla en vez de un array zonas[] (mas normalizado). Consecuencia: crear un rol son 2 inserts (rol + zonas)
  y no es atomico; "al menos una zona" lo controla el formulario.
- usuarios.rol_admin_id: uuid null -> roles_generadas_por_gestor. Columna (no tabla aparte) para que la estructura
  asegure "un solo rol por usuario". null = sin rol.

Politicas (todas nuevas, no se modifico ninguna existente):
- roles_generadas_por_gestor y roles_con_zonas: el gestor puede todo; el admin solo lee (el guard y el nav leen sus zonas).
- usuarios: "gestor ve administradores" (select de filas con rol ADMINISTRADOR) y "gestor asigna rol a administradores"
  (update solo de filas ADMINISTRADOR, y siguen siendolo despues).
- usuarios: "solo gestor modifica usuarios" es RESTRICTIVE (se cumple con AND sobre las demas). Sin ella, la politica
  vieja "admin gestiona usuarios" dejaba que un admin se cambiara su propio rol_admin_id desde la consola.
- revoke update on usuarios + grant update (rol_admin_id): desde la app solo se puede cambiar esa columna.

Como esta hecho:
- UsuarioModel trae rol_admin: RolConZonasModel | null (id, nombre, zonasQueCubre). UsuarioService lo resuelve en una sola
  consulta: select("*, rol_admin:rol_admin_id(id, nombre, roles_con_zonas(zona))") + mapearAModel.
  registrarUsuario recibe UsuarioTabla (para insertar se manda la fila como es en la base).
- tieneZonaGuard (core/guards): cada ruta padre del admin tiene data.zona; si la zona no esta en el rol del usuario
  logueado -> snackbar "Tu rol no tiene acceso a esa zona" y vuelve a /administrador/home. Consulta la base en cada
  entrada, asi que un cambio de rol vale desde la proxima navegacion.
- Nav: cada link del admin se muestra solo si el rol tiene esa zona (tieneZona en el shell). Se actualiza al recargar
  o al volver a iniciar sesion; el guard igual frena aunque el nav este viejo.
- Log: CREAR_ROL y ASIGNAR_ROL.
- Accesos rapidos del login: Gestor (maria@tito.com) y administradores Juan, Ana y Pedro (juan/ana/pedro@tito.com),
  todos con Cine123!.

Limitacion conocida: las zonas se controlan en el front (guard + nav). Las politicas de escritura de cada tabla siguen
siendo rol_actual() = 'ADMINISTRADOR', asi que desde la consola un admin con rol "Reportes" todavia podria escribir en
peliculas. Llevarlo a la base seria una funcion tiene_zona('ZONA_X') en cada politica de escritura.

### *Gestor: crear roles* ESTADO: COMPLETADO
Pagina gestor/roles: tabla de roles con sus zonas + boton "Crear rol" -> gestor/roles/creacion (nombre + un checkbox
por zona, al menos una). No se pueden modificar ni borrar roles desde la app.

### *Gestor: asignar roles* ESTADO: COMPLETADO
Pagina gestor/usuarios (home del gestor): tabla de administradores con nombre, mail, rol y zonas. Boton "Asignar rol"
-> modal con un select (los roles + "Sin rol"). Cancelar, Escape o click afuera no cambian nada.

### *Admin: acceso segun rol* ESTADO: COMPLETADO
Home de bienvenida, guard por zona y nav filtrado (ver "Como esta hecho").

## Modulo lista de espera ESTADO: NO SE HACE
Funcion agotada -> los registrados se anotan en una lista de espera. Si alguien cancela y se liberan butacas, se
avisa por push al primero de la lista, que tiene 15 minutos para comprar antes de pasar al siguiente.
El usuario ve en su perfil en que listas esta y en que posicion. El admin ve cuanta gente espera por funcion.

DECISION: no se llego a hacer por tiempo. Se priorizo la cancelacion de funciones porque es acotada (una sola accion
atomica que reusa credito, push y la logica de cancelacion) y porque la lista de espera la necesita antes (si el cine
cancela una funcion, su lista de espera tambien se tiene que limpiar).
Por que es la mas compleja: es una maquina de estados con tiempo (anotado -> en turno -> compro / vencio -> siguiente)
que corre sola: hace falta un trigger que detecte la cancelacion, reservarle la butaca al primero para que nadie se la
gane en esos 15 minutos (choca con el sistema de estadias de 5 minutos), un cron que venza turnos y avise al
siguiente, y casos borde (se liberan varias butacas, la funcion empieza con alguien en turno, alguien sale de la lista).
Si se hiciera, la parte del admin entraria en ZONA_FUNCIONES.

## Modulo cancelacion de funciones por el cine

El admin cancela una funcion completa: todas las compras pasan a credito (monto total, candy incluido), se liberan
las butacas y cada comprador recibe una notificacion. Se le ofrece reubicarse en otra funcion de la misma pelicula
con su credito. Tiene que ser ATOMICO (o se acredita a todos o a nadie).

Decisiones:
- "Atomico" se refiere a la parte de plata: marcar la funcion, acreditar a cada cliente, cancelar sus compras y
  liberar las reservas pasa todo junto o nada. La reubicacion NO es automatica: es una oferta que cada cliente acepta
  cuando quiere (no se sabe que horario le sirve, puede no haber lugar para todos, el precio puede ser otro).
  Reubicarse = comprar otra funcion normalmente; el credito se usa solo al pagar (modulo "Usar credito").
- La notificacion se manda DESPUES de la transaccion, nunca adentro: un push no se puede deshacer. Si la cancelacion
  falla no se avisa a nadie; si falla el push la plata igual quedo acreditada y el cliente lo ve en Mis compras.
- La funcion no se borra: queda marcada (funciones.cancelada = true). Las entradas no se borran porque son el
  historial de la compra (Mis compras, PDF, monto acreditado).
- "Liberar butacas" = limpiar las reservas en curso (estadias de quien estaba eligiendo butacas). Si esa persona
  intenta pagar, el flujo ya tira EstadiaVencidaError. Las entradas vendidas quedan como historial de una funcion que
  ya no se vende.
- Se puede cancelar hasta que la funcion termina (inicio + duracion). Despues -> CF002.
- Compras ABONADAS: credito = total de la compra (mismo calculo que getTotalCompra: entradas + candy + combos - cupon)
  y se devuelven los puntos canjeados (mismo calculo que getPuntosCompra). Igual que cuando cancela el cliente.
- Compras VALIDADAS: tambien reciben el credito completo (el mail dice "todas las entradas vendidas"). Como al validar
  ganaron 1 punto por peso (= el total de la compra, ver empleado/home), esos puntos se descuentan porque la compra se
  devolvio; nunca bajan de 0 (regla de no tener puntos negativos). Si ya los habia gastado, el cine absorbe esa parte
  porque la falla fue del cine. La plata nunca se descuenta: el cliente siempre recupera el 100%.
- Compras de anonimos: se cancelan igual (la entrada deja de valer y se libera la reserva) pero no se acredita nada
  porque no tienen cuenta ("credito en la cuenta de cada usuario"). Se reembolsan en boleteria: al escanear su codigo
  el sistema responde "La compra esta cancelada" (CP002). Misma decision que propuestas y notificaciones: el anonimo
  no tiene un id que dure en el tiempo.
- La sala de una funcion cancelada queda libre para crear otra en ese horario (getAll filtra las canceladas).

Como esta hecho:
- RPC cancelar_funcion(p_id_funcion) (funcion plpgsql, security invoker: RLS se sigue aplicando). Corre en una sola
  transaccion: cualquier error deshace todo.
  1. Permiso en la base: ADMINISTRADOR con ZONA_FUNCIONES en su rol (primera accion donde las zonas tambien se
     controlan en Supabase, no solo en el guard). Hace falta porque cualquiera puede llamar una funcion de public.
  2. select ... for update de la funcion: si dos admins cancelan a la vez, el segundo espera y recibe CF001.
  3. CF001 ya cancelada / CF002 ya termino -> FuncionYaCanceladaError / FuncionYaTerminoError.
  4. set_config('cine.cancelando_funcion', 'true', true): marca local a la transaccion para que el trigger de compras
     (validar_cambio_estado_compra) deje pasar CP001 (validada) y CP004 (menos de 2 horas). Al terminar la RPC la
     marca desaparece. Un cliente no puede activarla: Supabase solo expone funciones de public y set_config no esta.
  5. Por cada compra ABONADA o VALIDADA: la pasa a CANCELADA y acredita credito/puntos segun las reglas de arriba.
  6. Marca la funcion cancelada, libera las reservas en curso (funcion_butacas.id_estadia_compra = null y borra esas
     estadias) y devuelve los ids de los clientes afectados (sin repetir) para el push.
- Front: FuncionService.eliminarFuncion llama al rpc. En administrador/funciones el boton "Cancelar funcion" pide
  confirmacion, muestra la cantidad de clientes acreditados y deja log (CANCELAR_FUNCION).
- Las consultas de funciones en venta (cliente), la tabla del admin y la asignacion de salas filtran cancelada = false.
  getPorID no filtra: Mis compras y el guard de edad tienen que poder leer la funcion de una compra cancelada.
- Notificacion: Edge Function avisar-funcion-cancelada (copia en supabase/functions). Recibe { idFuncion, idsClientes },
  verifica que la funcion este cancelada, se queda solo con los clientes que tienen compras en esa funcion y arma el
  texto desde la base (nadie puede mandar avisos falsos). Al tocar el push abre Mis compras. Verify JWT activado.
- Mis compras: arriba de las pendientes, las compras canceladas por el cine (CANCELADA + funcion.cancelada) con
  "Te acreditamos $X" y el boton "Elegir otra funcion" (va a la pelicula). Se muestran hasta 7 dias despues de la funcion.

Limitaciones conocidas:
- El push solo le llega a quien tiene un dispositivo registrado y el navegador abierto (igual que el aviso de venta).
  Por eso tambien esta el aviso en Mis compras.
- En Informes, las compras canceladas de anonimos suman en "Compras canceladas (quedo como credito)" aunque se
  devuelven en boleteria.
- Cuando el CLIENTE cancela su compra la butaca no se libera (la entrada sigue existiendo y una butaca esta ocupada si
  tiene entrada). Viene de antes de este modulo.

### *Cancelar funcion (admin)* ESTADO: COMPLETADO
### *Aviso al cliente (push + Mis compras) y reubicacion* ESTADO: COMPLETADO

## AL RETOMAR (orden sugerido)

1. Revisar en Supabase (cosas que quedaron pendientes de confirmar):
   - Politica "cliente cancela su compra" en compras (UPDATE de ABONADA a CANCELADA, solo la propia).
   - Constraints puntos >= 0 y credito >= 0 en clientes.
   - La politica UPDATE de clientes: hoy el cliente puede actualizar su propia fila, o sea que podria
     cambiarse puntos/credito desde la consola. Ver si se puede restringir.
   - updateEstadoCompra: agregar .select("id") y tirar error si no actualizo ninguna fila
     (RLS bloquea en silencio, ya paso con cancelar compra).
2. Arreglos que afectan datos: bug del candy al volver a entradas, y compras EXPIRADAS.
6. Suscripcion / notificacion: HECHO (diciembre). Funciona el boton del admin y el cron cada 10 minutos.
7. Recuperatorio: propuestas de peliculas, roles configurables y cancelacion de funciones HECHO. La lista de espera
   no se hace (ver su modulo).
   Pendiente guardar en supabase/sql los SQL de roles y de cancelar_funcion (+ el cambio del trigger) y, opcional,
   tiene_zona() en las politicas de escritura.



