
Butacas: son 20 filas. De la A a la T y 4 columnas por el lado izquierdo, 20 en el centro y 4 columnas por el lado derecho.
La fija J y K son para dispacitados, las columnas son 2 para el izquierdo, 10 al centro y 2 columnas al lado derecho
Las ultimas 3 filas, las R, S, T filas son para VIP.
Las butacas VIP tiene un recargo extra, no son canjeables por puntos, no vienen incluido en ningun combo, no vienen incluido en la preventa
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

### *Suscripcion a peliculas proximas* Estado: POR HACER
Como cliente registrado quiero suscribirme a peliculas que estan en proximamente y recibir notificacion cuando este disponible para comprar entradas.
Una vez que la pelicula se extrena, los usuarios ya no quedaran suscribidos automaticamente

Definir antes de programar:
- ¿Que es la notificacion? Dentro de la app (tabla notificaciones + aviso al entrar o realtime) o mail.
  Sin backend propio, el mail es complicado; dentro de la app es lo mas simple.
- ¿Cuando se dispara? Cuando se crea la primera funcion de una pelicula en Proximamente (ver punto 3 de mas abajo).
- ¿Quien crea la notificacion? El admin al crear la funcion (desde el front), para cada suscripto.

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

Flujo:
-1. Cliente registrado presiona el boton de suscripcion
-2. Sistema avisa que se a suscrito.
-3. Sistema envia notificacion cuando una pelicula esta en estado "proximamente" y tenga su primera funcion sacada.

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

### *Generar PDF de la compra* ESTADO: COMPLETADO
El sistema genera el PDF de la entrada y los clientes pueden descargarla localmente.

### *Validar compra* ESTADO: COMPLETADO
Los empleados pueden validar una compra ingresando el codigo de la compra o escaneando el QR de la compra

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
Cuentan las compras ABONADAS y VALIDADAS (no canceladas ni expiradas).
Muestra "Plata ingresada" = Total facturado - Pagado con credito. El credito es plata que entro otro dia
(con una compra que despues se cancelo), por eso no es plata nueva. Los puntos no aparecen en el informe.
"Entradas vendidas" cuenta todas, tambien las canjeadas con puntos.

### *Exportar informe a PDF* ESTADO: COMPLETADO
El admin podra exportar el informe de facturacion a PDF

### *Exportar informe a Excel* ESTADO: COMPLETADO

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

### *Crear combos*  ESTADO: POR HACER
El admin puede crear combos, un conjunto de entradas,con mismo formato, y productos del candy, asignadas a un precio. 
Los combos se abonan con dinero o credito, no con puntos, y es reembolsable (en forma de credito).
Todas las entradas del combo son para un mismo formato de pelicula y teniendo en cuenta que la butaca es estandar (recargo extra si elige butaca VIP).
Aparecen en pantalla principal

### *Ver combos como admin* ESTADO: POR HACER

### *Ver combos en seccion de compra* ESTADO: POR HACER

### *Ver combos que incluyan entradas en Home del cliente* ESTADO: POR HACER

### *Aplicar combo* ESTADO: POR HACER

### *Desactivar/Activar combos*  ESTADO: POR HACER
El admin puede desactivar o activar el combo. Los clientes escuchan en tiempo real los cambios del combo
para vez si pueden aplicarlo o no.

### Preguntas a definir ANTES de programar combos
- ¿Como se guarda? Tabla combos (nombre, precio, formato, activo) + detalle con cantidad de entradas y productos del candy.
- ¿Donde lo elige el cliente? ¿En el paso de entradas (reemplaza elegir entradas a mano) o se suma aparte?
- ¿Se puede comprar un combo + entradas sueltas en la misma compra? ¿Varios combos?
- ¿Como queda guardado en la compra? (ej: compras.id_combo, o las entradas y el candy con el precio del combo repartido)
- Si el combo tiene entradas, ¿el candy del combo se agrega solo al carrito?
- Cancelar: se devuelve el precio del combo como credito. ¿Y si tiene cupon?
- ¿El combo da puntos al validar? (se paga con plata o credito, asi que deberia)
- "Ver combos en Home del cliente": solo los que tienen entradas. ¿Para que pelicula/funcion, si el combo es por formato?


## Funcionalidades a debatir

### *Generar salas*

Arreglos:
- Poner titulo en administrador/pelicula
- Poner componente "Cargando" en administrador/formatos
- concatenar evento realtime en peliculas, cuando se inserta una nueva pelicula


### Otros arregles necesarios
- Eliminar el estado de una compra expirada, una compra se expira cuando esta abonada pero no validada y la funcion ya paso. 
- Al validar una compra como empleado aparece un mensaje rojo del input. Es molestoso, eliminar ese msj de error del input
- Mejorar el scss y la estructura de la creacion de funciones avanzada
- Mejorar el nav del empleado, su cerrar sesion es medio al pedo.
- Mejorar el loading de login
- Mejorar los chips de "Sin reseña" que aparecen en los card de peliculas, algunas aparecen en la primer fila, otras en la segunda...
- Poner promedio en las top 3 peliculas mas vendidas.
- Cambiar logo de "Salir " en el flujo de compra que sale de la compra, ese logo de puerta esta muy feo, un logo como el de flecha es mucho mejor <--

- Bug, cuando estoy en sector compra y voy hacia atras, si llego a la eleccion de entradas, los productos candy no se limpian, deben limpiarse.


## AL RETOMAR (orden sugerido)

1. Revisar en Supabase (cosas que quedaron pendientes de confirmar):
   - Politica "cliente cancela su compra" en compras (UPDATE de ABONADA a CANCELADA, solo la propia).
   - Constraints puntos >= 0 y credito >= 0 en clientes.
   - La politica UPDATE de clientes: hoy el cliente puede actualizar su propia fila, o sea que podria
     cambiarse puntos/credito desde la consola. Ver si se puede restringir.
   - updateEstadoCompra: agregar .select("id") y tirar error si no actualizo ninguna fila
     (RLS bloquea en silencio, ya paso con cancelar compra).
2. Arreglos que afectan datos: bug del candy al volver a entradas, y compras EXPIRADAS.
3. Rediseño de cupones_de_clientes (opcional): una fila por cupon con su propio id, sin columna cantidad.
   Dar un cupon = insert, usarlo = delete. Quita las filas en 0 y la lectura previa para sumar 1.
4. Arreglos chicos de la lista de arriba.
5. Combos (responder primero las preguntas de la seccion COMBOS).
6. Suscripcion / notificacion (definir primero que es la notificacion).
7. Mejorar SCSS.



