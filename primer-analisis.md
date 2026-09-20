## Requerimientos Cine

### Reglas de negocio Obligatorio

* El tiempo entre cada funcion en una sala debe ser de minimo 30 minutos

# Requesitos funcionales


## Sprint 1


*CRUD Sala*
    - CRUD BASICO(Crear, modificar, getAll, getByID)
    - desactivar sala --> alternativa de eliminar sala
    - crear butacas --> Metodo harcodeado privado, butacas siempre fijas e iguales entre todas
*Peliculas*
    - CRUD BASICO(Crear, modificar, desactivar, getAll, getByID)

*Funcion*
    - CRUD BASICO(Crear, modificar, desactivar, getAll, getByID)

*Butaca*
    - Crear butaca --> Metodo privado lo usa solo la Sala
    - getByID
    
*ButacaFuncion*
    - CRUD BASICO(Crear, modificar, desactivar, getAll, getByID)

*ProductosCandy*
    - CRUD BASICO(crear, modificar, eliminar, getAll, getByID)
    - Admin crea una nueva categoria de producto --> Si ya existe no se puede
    - Admin elimina la categoria de producto --> Si esta referenciado no se puede

*DetalleCompraCandy*
    - Cliente agrega un producto


*empleados*
    - CRUD BASICO(Crear, modificar, desactivar, getAll, getByID)
    - Valida codigo QR de compra
    - 

*Entradas*
    - crear Entrada --> con la butaca de la funcion y el precio final
    - eliminar entrada --> Si la compra se cancela, la entrada se elimina
Sistema genera una entrada por cada butaca seleccionada en una funcion.

*Butaca funcion*

    -

*Reseña*
    - CRUD BASICO(crear, modificar, eliminar, getAll, getByID)
    - get all reseñas de x cliente
    - get all reseñas de x pelicula
    - get promedio de calificacion de x pelicula
    - Regla de negocio: Solo puede crear reseñas si vio la pelicula

*Funcionalidad candy*
Un sistema de compra de productos del sector candy: pochoclos, bebidas y otras categorias.
Estos productos se tienen que poder comprar junto con las entradas, con el mismo codigo QR


*CRUD Administradores*
El dueño gestiona administrador. Crea o elimina.

*Resgistrarse como cliente*
El cliente puede registrarse. Datos minimos: nombre, apellido, fecha nacimiento, mail, contraseña. 

*Emitir entrada*
Cliente emite una entrada

*Generar codigo QR*
El cliente genera un codigo QR luego de comprar la entrada.

*Generar PDF de entrada*
Luego de emitir entrada, los clientes generan un PDF con los datos de la entrada


*Funcionalidad administracion de roles*
Un rol de administrador que controle: Salas, Funciones, Distribuccion de butacas, productos...
Un rol de empleado que valide las entradas, escaneado el codigo QRs o solicitando el codigo de la entrada. *Consultar sobre si Candy bar necesita codigo qr propio*


*Funcionalidad funciones programadas*
Administrador puede programar funciones que automaticamente se asignen a una sala, en una hora especifica, en dias especificos de la semana, hasta cierto dia. 
Validar que no se colapsen funciones

*Funcionalidad butacas*
20 filas numeradas, de la A a la T y en columnas son 4 20 4. La fila J y K son para discapacitados y van en columnas 2 10 2 (Se reconfiguran).
Las ultimas 3 filas, la R S T son para VIP, el precio lo determina el admin desde el panel.
Cada tipo de butaca debe estar marcada de forma diferente. 

*Funcionalidad Butacas tiempo real*
Visualizar, al momento de seleccionar la butaca, las butacas disponibles y ocupadas y con discapacidad(resaltadas visualmente).

## Sprint 2

*Funcionalidad proximamente*
Los usuarios sabran que peliculas se estrenaran, ellos pueden recibir una notificacion en cuanto las entradas a la pelicula este disponible.

*Funcionalidad Preventa*
7 dias antes de el estreno de una pelicula, se habilita la preventa. La preventa tiene precios especiales, configurable por X y es por pelicula.
Esta preventa terminara el dia de estreno de esa pelicula, los precios vuelven a la normalidad.

*Funcionalidad Filtrar peliculas por ventas*
tener y mostrar las 3 peliculas mas vendidas en pagina principal

*Funcionalidad buscador peliculas*
Un buscador que filtre peliculas por su nombre, tambien poder filtrar por su genero

*Funcionalidad Resticcion de edad*
Verificar que el cliente que compre la entrada cumpla con el minimo de edad de la peli que ve y avisar siempre el limite de edad al momento de comprar la peli.

*Funcionalidad Mis peliculas*
Pantalla donde los clientes visualizan el historial de peliculas compradas y vistas. Podran ver de cada pelicula, el poster, la calificacion propia y el comentario.

*Funcionalidad sistema cupones*
Un sistema de cupones que afecten a los clientes que hacen su primero compra  tambien cupones para los mayores de 50 años.
Los cupones son configurables, en cuanto a su porcentaje de descuento.

*Funcionalidad Combos Especiales*
El admin puede crear y configurar combos especiales, como entrada + pochocolos + bebidas y aparecen en destacados en pagina de compra.

*Funcionalidad cancelar entrada*
Una compra puede ser cancelada hasta 2 horas antes de la funcion. El dinero no se devuelve, sino que se usa como "credito" para futuras compras.
El credito debe aparecer en su perfil, se puede usar con otros metodos de pago. 

*Funcionalidad Fidelizacion*
Los clientes registrados acumularan puntos canjeables por entradas y productos del candy bar.
Cada peso gastado equivale a 1 punto, el dueño puede configurar el valor en puntos a las entradas y a los productos del candy bar.
El cliente puede ver los puntos acumulados y el historial de canjes pero no puede transmitir puntos a otros.


## Sprint 3  

*Funcionalidad informes*
El admin  puede crear informes por dia, indicando cuanto facturaron y cuantas entradas se vendiaron ese dia

*Funcionalidad log admin*
Agregar un log en panel de admin. Que todo quede registrado con fecha y hora, quien creo un precio, quien creo una funcion, quien valido un QR  o quien modifico un precio o una funcion etc

*Funcionalidad grafico estadistico*
El admin tiene que poder ver un grafico de las peliculas mas vistas, por semana y por mes, y cual es el producto del candy bar que mas se vende

*Funcionalidad facturar reporte*
El admin podra exportar el reporte de facturacion a PDF y a Excel.