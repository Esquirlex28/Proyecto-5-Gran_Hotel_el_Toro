USE GranHotelElToro;

-- En el  MySQL Workbench trae activado el "safe update mode", que bloquea UPDATE y DELETE
-- cuyo WHERE no usa la llave primaria. Se desactiva solo mientras corre este el archiivo, para que los epan cuando estudien esta parte de la base datos cipotes.
SET SQL_SAFE_UPDATES = 0;

-- Cada bloque de UPDATE o DELETE está dentro de una transacción que termina en ROLLBACK
-- para poder ejecutarlo varias veces sin perder los datos de prueba
-- para que un cambio quede guardado, se cambia ROLLBACK por COMMIT

-- Parte 1: Actualizaciones (UPDATE)
-- Gobernanta: una habitación Sucia pasa a Disponible después de limpiarla el ID del estado se busca con una subconsulta para no depender del número de ID.
START TRANSACTION;
SELECT Numero_Habitacion, Nombre_Estado FROM v_estado_habitaciones WHERE Numero_Habitacion = 603;

UPDATE Habitaciones
SET ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Disponible')
WHERE Numero_Habitacion = 603;

SELECT Numero_Habitacion, Nombre_Estado FROM v_estado_habitaciones WHERE Numero_Habitacion = 603;
ROLLBACK;


-- Check-in: la reservación pasa a En curso (2), se registra la estancia y la habitación queda Ocupada. Son tres cambios que van juntos.
START TRANSACTION;
SET @codigo = (SELECT Codigo_Reservacion FROM Reservaciones WHERE Estado = 1 ORDER BY Fecha_Entrada_Esperada LIMIT 1);
SET @id_reservacion = (SELECT ID_Reservacion FROM Reservaciones WHERE Codigo_Reservacion = @codigo);
SET @id_habitacion = (SELECT ID_Habitacion FROM Detalle_Reservacion WHERE ID_Reservacion = @id_reservacion LIMIT 1);
SET @id_recepcionista = (SELECT u.ID_Empleado FROM Usuarios_Empleado u WHERE u.Usuario = 'kordonez');

UPDATE Reservaciones SET Estado = 2 WHERE ID_Reservacion = @id_reservacion;

INSERT INTO Estancias (ID_Huesped, ID_Reservacion, Fecha_Entrada, Fecha_Salida, ID_Empleado, ID_Habitacion)
SELECT ID_Huesped, ID_Reservacion, NOW(), NULL, @id_recepcionista, @id_habitacion
FROM Reservaciones WHERE ID_Reservacion = @id_reservacion;

UPDATE Habitaciones
SET ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Ocupada')
WHERE ID_Habitacion = @id_habitacion;

SELECT Codigo_Reservacion, Huesped, Numero_Habitacion, Estado_Reservacion FROM v_reservaciones_detalle WHERE Codigo_Reservacion = @codigo;
SELECT Numero_Habitacion, Nombre_Estado, Huesped_Actual FROM v_estado_habitaciones WHERE ID_Habitacion = @id_habitacion;
ROLLBACK;


-- Check-out: se registra la salida, la reservación queda Finalizada '3' y la habitación pasa a Sucia
START TRANSACTION;
SET @habitacion = 102;
SET @id_estancia = (SELECT es.ID_Estancia FROM Estancias es
                    INNER JOIN Habitaciones h ON h.ID_Habitacion = es.ID_Habitacion
                    WHERE h.Numero_Habitacion = @habitacion AND es.Fecha_Salida IS NULL);

UPDATE Estancias SET Fecha_Salida = NOW() WHERE ID_Estancia = @id_estancia;

-- Los consumos pendientes de la estancia pasan a Facturado '2'
UPDATE Consumos_Huesped SET Estado = 2 WHERE ID_Estancia = @id_estancia AND Estado = 1;

UPDATE Reservaciones
SET Estado = 3
WHERE ID_Reservacion = (SELECT ID_Reservacion FROM Estancias WHERE ID_Estancia = @id_estancia);

UPDATE Habitaciones
SET ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Sucia')
WHERE Numero_Habitacion = @habitacion;

SELECT Numero_Habitacion, Nombre_Estado, Huesped_Actual FROM v_estado_habitaciones WHERE Numero_Habitacion = @habitacion;
ROLLBACK;


-- Cancelar una reservación confirmada: solo si todavía no ha hecho check-in (Estado = 1)
START TRANSACTION;
SET @codigo = (SELECT Codigo_Reservacion FROM Reservaciones WHERE Estado = 1 ORDER BY Fecha_Entrada_Esperada DESC LIMIT 1);

UPDATE Reservaciones SET Estado = 4 WHERE Codigo_Reservacion = @codigo AND Estado = 1;
UPDATE Reservacion_Servicios
SET Estado = 3
WHERE ID_Reservacion = (SELECT ID_Reservacion FROM Reservaciones WHERE Codigo_Reservacion = @codigo);

SELECT Codigo_Reservacion, Huesped, Estado_Reservacion FROM v_reservaciones_detalle WHERE Codigo_Reservacion = @codigo;
ROLLBACK;


-- Ajuste de tarifas: subir 10% la tarifa base y la de temporada alta de las suites
START TRANSACTION;
SELECT Nombre_Tipo, Tarifa_Base, Tarifa_Temporada_Alta FROM Tipos_Habitacion WHERE Nombre_Tipo LIKE 'Suite%';

UPDATE Tipos_Habitacion
SET Tarifa_Base = ROUND(Tarifa_Base * 1.10, 2),
    Tarifa_Temporada_Alta = ROUND(Tarifa_Temporada_Alta * 1.10, 2)
WHERE Nombre_Tipo LIKE 'Suite%';

SELECT Nombre_Tipo, Tarifa_Base, Tarifa_Temporada_Alta FROM Tipos_Habitacion WHERE Nombre_Tipo LIKE 'Suite%';
ROLLBACK;


-- Editar datos de contacto de un huésped (búsqueda por DNI o pasaporte)
START TRANSACTION;
UPDATE Huespedes
SET Telefono = '+504 9555-0101', Correo = 'juan.perez.nuevo@correo.com'
WHERE DNI = '0801198512345' OR Pasaporte = '0801198512345';

SELECT Primer_Nombre, Primer_Apellido, Telefono, Correo FROM Huespedes WHERE DNI = '0801198512345';
ROLLBACK;


-- Dar de baja a un empleado y desactivar su usuario, para que ya no pueda iniciar sesión
START TRANSACTION;
UPDATE Empleados
SET Estado = 0
WHERE ID_Empleado = (SELECT ID_Empleado FROM Usuarios_Empleado WHERE Usuario = 'mcaceres');

UPDATE Usuarios_Empleado SET Estado = 0 WHERE Usuario = 'mcaceres';

SELECT u.Usuario, u.Estado AS Estado_Usuario, e.Estado AS Estado_Empleado
FROM Usuarios_Empleado u INNER JOIN Empleados e ON e.ID_Empleado = u.ID_Empleado
WHERE u.Usuario = 'mcaceres';
ROLLBACK;


-- Subir el salario de los empleados que ganan menos que el salario base de su cargo (UPDATE con JOIN)
START TRANSACTION;
UPDATE Empleados e
    INNER JOIN Cargos_Empleado c ON c.ID_Cargo = e.ID_Cargo
SET e.Salario = c.Salario_Base
WHERE e.Salario < c.Salario_Base;

SELECT ROW_COUNT() AS Empleados_Ajustados;
ROLLBACK;


-- Desactivar una categoría de servicios: sus servicios dejan de salir en la carga de consumos
START TRANSACTION;
UPDATE Categorias_Servicios SET Estado = 0 WHERE Nombre_Categoria = 'Minibar';

SELECT c.Nombre_Categoria, c.Estado, COUNT(s.ID_Servicio_Adicional) AS Servicios
FROM Categorias_Servicios c LEFT JOIN Servicios_Adicionales s ON s.ID_Categoria = c.ID_Categoria_Servicio
GROUP BY c.ID_Categoria_Servicio, c.Nombre_Categoria, c.Estado;
ROLLBACK;

-- Parte 2: SubConsultas
-- Huéspedes cuyo total facturado es mayor que el promedio de todas las facturas (subconsulta con AVG en el WHERE)
SELECT CONCAT(hu.Primer_Nombre, ' ', hu.Primer_Apellido) AS Huesped, f.Numero_Factura, f.Total
FROM Facturas_Fiscales f
    INNER JOIN Estancias es ON es.ID_Estancia = f.ID_Estancia
    INNER JOIN Huespedes hu ON hu.ID_Huesped = es.ID_Huesped
WHERE f.Total > (SELECT AVG(Total) FROM Facturas_Fiscales)
ORDER BY f.Total DESC;

-- Habitaciones que nunca han sido reservadas (NOT EXISTS)
SELECT h.Numero_Habitacion, t.Nombre_Tipo
FROM Habitaciones h
    INNER JOIN Tipos_Habitacion t ON t.ID_Tipo_Habitacion = h.ID_Tipo_Habitacion
WHERE NOT EXISTS (SELECT 1 FROM Detalle_Reservacion d WHERE d.ID_Habitacion = h.ID_Habitacion)
ORDER BY h.Numero_Habitacion;

-- Servicios más caros que el promedio de su propia categoría (subconsulta correlacionada)
SELECT c.Nombre_Categoria, s.Nombre_servicio, s.Precio_Unitario
FROM Servicios_Adicionales s
    INNER JOIN Categorias_Servicios c ON c.ID_Categoria_Servicio = s.ID_Categoria
WHERE s.Precio_Unitario > (SELECT AVG(s2.Precio_Unitario)
                           FROM Servicios_Adicionales s2
                           WHERE s2.ID_Categoria = s.ID_Categoria)
ORDER BY c.Nombre_Categoria, s.Precio_Unitario DESC;

-- Tipo de habitación con la tarifa más alta (subconsulta con MAX)
SELECT Nombre_Tipo, Capacidad_Maxima, Tarifa_Base
FROM Tipos_Habitacion
WHERE Tarifa_Base = (SELECT MAX(Tarifa_Base) FROM Tipos_Habitacion);

-- Huéspedes que están hospedados ahora mismo (IN)
SELECT Primer_Nombre, Primer_Apellido, COALESCE(DNI, Pasaporte) AS Documento
FROM Huespedes
WHERE ID_Huesped IN (SELECT ID_Huesped FROM Estancias WHERE Fecha_Salida IS NULL);

-- Empleados activos que no han registrado ningún consumo ni check-in (NOT IN)
SELECT e.Primer_Nombre, e.Primer_Apellido, c.Nombre_Cargo
FROM Empleados e
    INNER JOIN Cargos_Empleado c ON c.ID_Cargo = e.ID_Cargo
WHERE e.Estado = 1
  AND e.ID_Empleado NOT IN (SELECT ID_Empleado FROM Consumos_Huesped)
  AND e.ID_Empleado NOT IN (SELECT ID_Empleado FROM Estancias)
ORDER BY c.Nombre_Cargo;

-- Gasto en consumos de cada estancia comparado con el promedio general (subconsulta en el SELECT y tabla derivada en el FROM)
SELECT x.ID_Estancia, x.Numero_Habitacion, x.Total_Consumos,
       (SELECT ROUND(AVG(Total_Consumo), 2) FROM Consumos_Huesped) AS Promedio_Por_Consumo
FROM (
    SELECT es.ID_Estancia, h.Numero_Habitacion, SUM(c.Total_Consumo) AS Total_Consumos
    FROM Estancias es
        INNER JOIN Habitaciones h ON h.ID_Habitacion = es.ID_Habitacion
        INNER JOIN Consumos_Huesped c ON c.ID_Estancia = es.ID_Estancia
    GROUP BY es.ID_Estancia, h.Numero_Habitacion
) x
ORDER BY x.Total_Consumos DESC;

-- Siguiente número de factura y cuántos números quedan en el rango SAR activo
SELECT Codigo_CAI,
       CONCAT(Prefijo, LPAD(Correlativo_Actual + 1, 8, '0')) AS Siguiente_Numero_Factura,
       Rango_Final - Correlativo_Actual AS Numeros_Disponibles,
       (SELECT COUNT(*) FROM Facturas_Fiscales f WHERE f.ID_Correlativo_SAR = c.ID_Correlativo_SAR) AS Facturas_Emitidas
FROM Correlativos_SAR c
WHERE Estado = 1;

-- Categorías de servicio que nunca se han consumido
SELECT Nombre_Categoria
FROM Categorias_Servicios c
WHERE NOT EXISTS (SELECT 1
                  FROM Consumos_Huesped co
                      INNER JOIN Servicios_Adicionales s ON s.ID_Servicio_Adicional = co.ID_Servicio_Adicional
                  WHERE s.ID_Categoria = c.ID_Categoria_Servicio);



-- Parte 3: Eliminaciones (DELETE)
-- Las llaves foráneas no tienen ON DELETE CASCADE, así que primero se borran las filas hijas y después la fila padre.

-- Eliminar las reservaciones canceladas (Estado = 4), con sus servicios y su detalle
START TRANSACTION;
SELECT COUNT(*) AS Canceladas_Antes FROM Reservaciones WHERE Estado = 4;

DELETE FROM Reservacion_Servicios
WHERE ID_Reservacion IN (SELECT ID_Reservacion FROM Reservaciones WHERE Estado = 4);

DELETE FROM Detalle_Reservacion
WHERE ID_Reservacion IN (SELECT ID_Reservacion FROM Reservaciones WHERE Estado = 4);

DELETE FROM Reservaciones WHERE Estado = 4;

SELECT COUNT(*) AS Canceladas_Despues FROM Reservaciones WHERE Estado = 4;
ROLLBACK;


-- Quitar un consumo cargado por error, solo si todavía no se ha facturado
START TRANSACTION;
SET @id_consumo = (SELECT MAX(ID_Consumo) FROM Consumos_Huesped WHERE Estado = 1);

DELETE FROM Consumos_Huesped
WHERE ID_Consumo = @id_consumo AND Estado = 1;

SELECT ROW_COUNT() AS Consumos_Eliminados;
ROLLBACK;


-- Quitar un acompañante registrado por error en una estancia en curso
START TRANSACTION;
SET @id_acompanante = (SELECT MAX(a.ID_Acompañante) FROM Acompañantes a
                       INNER JOIN Estancias es ON es.ID_Estancia = a.ID_Estancia
                       WHERE es.Fecha_Salida IS NULL);

DELETE FROM Acompañantes WHERE ID_Acompañante = @id_acompanante;

SELECT ROW_COUNT() AS Acompanantes_Eliminados;
ROLLBACK;


-- Quitar una comodidad de un tipo de habitación
START TRANSACTION;
DELETE FROM Tipo_Habitacion_Comodidades
WHERE ID_Tipo_Habitacion = (SELECT ID_Tipo_Habitacion FROM Tipos_Habitacion WHERE Nombre_Tipo = 'Doble Deluxe')
  AND ID_Comodidad = (SELECT ID_Comodidad FROM Catalogo_Comodidades WHERE Nombre_Comodidad = 'Balcón privado');

SELECT Numero_Habitacion, Comodidades FROM v_catalogo_habitaciones WHERE Numero_Habitacion = 204;
ROLLBACK;


-- Eliminar las cuentas web de clientes desactivadas que nunca han reservado
START TRANSACTION;
DELETE FROM Usuarios_Huesped
WHERE Estado = 0
  AND ID_Huesped NOT IN (SELECT ID_Huesped FROM Reservaciones);

SELECT ROW_COUNT() AS Cuentas_Eliminadas;
ROLLBACK;


--  Integridad referencial: una habitación con historial NO se puede borrar.
--  esta instrucción debe fallar, porque la 204 tiene reservaciones, estancias y facturas. Así se protege el historial y las facturas.
--  está comentada para que el archivo corra bien; quiten el -- para revisar hay.
-- DELETE FROM Habitaciones WHERE Numero_Habitacion = 204;


SET SQL_SAFE_UPDATES = 1;
