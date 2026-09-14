## Requerimientos Cine


Es un edificio solo.

Los clientes pueden sacar entradas 


# Entidades

### Usuarios
* Clientes: id, mail, nombre, apellido, fecha-nacimiento
* admin: El usuario que es el que agrega las funciones y modifica lo que se le antoje
* Empleado:  id, nombre, apellido, mail. Solo lo usa para validar las entradas, tanto para el cine como para el Candy
* Peliculas: id, nombre, imagen, sinopsis, duracion
* Empleado:
* Entrada: id, datosEntrada, qr
* Sala: filas y columnas de butacas
* Funcion: idPelicula, formato(2d, 3d, 4d, ¿5d?), idioma, horario
* Cupon:descuento
* Butaca: 

* Anonimo: 

### Sistema de reseñas

### Reglas de negocio Obligatorio

* El tiempo entre cada funcion en una sala debe ser de minimo 30 minutos
* Si se registra, obtiene un cupon de descuento que el admin puede configurar el porcentaje de descuento


### Conflicto a resolver

Dice que el admin quiere ver un log de todos los cambios que hacen sus empleados, cambio de funciones o algo asi, pero los empleados 
no tienen los permisos para hacer eso