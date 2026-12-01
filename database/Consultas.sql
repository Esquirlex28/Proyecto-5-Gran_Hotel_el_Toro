USE GranHotelElToro;

-- Consultas para el backend.

-- LOGIN 
SELECT u.ID_Usuario_Empleado, u.ID_Empleado, u.Usuario, u.Contraseña_Hash,
       CONCAT(e.Primer_Nombre, ' ', e.Primer_Apellido) AS Nombre,
       c.Nombre_Cargo AS Rol
FROM Usuarios_Empleado AS u
INNER JOIN Empleados AS e ON e.ID_Empleado = u.ID_Empleado
INNER JOIN Cargos_Empleado AS c ON c.ID_Cargo = e.ID_Cargo
WHERE u.Usuario = ? AND u.Estado = 1;

-- Cliente
SELECT u.ID_Usuario_Huesped, u.ID_Huesped, u.Usuario, u.Contraseña_Hash,
       CONCAT(h.Primer_Nombre, ' ', h.Primer_Apellido) AS Nombre
FROM Usuarios_Huesped AS u
INNER JOIN Huespedes AS h ON h.ID_Huesped = u.ID_Huesped
WHERE u.Usuario = ? AND u.Estado = 1;

-- Todas las habitaciones
SELECT * FROM v_catalogo_habitaciones ORDER BY Numero_Habitacion;

-- Todos los clientes
SELECT h.ID_Huesped, h.DNI, h.Pasaporte,
       CONCAT(h.Primer_Nombre, ' ', h.Primer_Apellido) AS Nombre,
       h.Telefono, h.Correo, p.Nombre_Pais
FROM Huespedes AS h
INNER JOIN Paises AS p ON p.ID_Pais = h.ID_Pais
ORDER BY h.Primer_Apellido;

-- Cambiar el estado de una habitacion 
UPDATE Habitaciones
SET ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = ?)
WHERE ID_Habitacion = ?;

-- RACK DE HABITACIONES 
SELECT * FROM v_estado_habitaciones ORDER BY ID_Piso, Numero_Habitacion;

-- Habitaciones libres entre dos fechas.
SELECT h.ID_Habitacion, h.Numero_Habitacion, t.Nombre_Tipo, t.Capacidad_Maxima, t.Tarifa_Base
FROM Habitaciones AS h
INNER JOIN Tipos_Habitacion AS t ON t.ID_Tipo_Habitacion = h.ID_Tipo_Habitacion
INNER JOIN Estados_Habitacion AS e ON e.ID_Estado_Habitacion = h.ID_Estado_Habitacion
WHERE e.Nombre_Estado <> 'Mantenimiento'
  AND t.Capacidad_Maxima >= ?
  AND h.ID_Habitacion NOT IN (
        SELECT d.ID_Habitacion
        FROM Detalle_Reservacion AS d
        INNER JOIN Reservaciones AS r ON r.ID_Reservacion = d.ID_Reservacion
        WHERE r.Estado IN (1, 2)
          AND r.Fecha_Entrada_Esperada < ?
          AND r.Fecha_Salida_Esperada > ?
  );

-- Cotizacion: noches por tarifa
SELECT t.Tarifa_Base,
       DATEDIFF(?, ?) AS Noches,
       DATEDIFF(?, ?) * t.Tarifa_Base AS Total_Hospedaje
FROM Habitaciones AS h
INNER JOIN Tipos_Habitacion AS t ON t.ID_Tipo_Habitacion = h.ID_Tipo_Habitacion
WHERE h.ID_Habitacion = ?;

-- Guardar la reservacion
INSERT INTO Reservaciones (Codigo_Reservacion, ID_Huesped, Fecha_Entrada_Esperada, Fecha_Salida_Esperada, Estado)
VALUES (?, ?, ?, ?, 1);

INSERT INTO Detalle_Reservacion (ID_Habitacion, ID_Reservacion)
VALUES (?, LAST_INSERT_ID());

-- Reservaciones de un cliente o llegadas de hoy
SELECT * FROM v_reservaciones_detalle WHERE ID_Huesped = ?;
SELECT * FROM v_reservaciones_detalle WHERE Fecha_Entrada_Esperada = CURDATE() AND Estado = 1;

-- Cancelar
UPDATE Reservaciones SET Estado = 4 WHERE ID_Reservacion = ? AND Estado = 1;

-- Ver si el huesped ya esta registrado
SELECT ID_Huesped, Primer_Nombre, Primer_Apellido, Telefono, Correo
FROM Huespedes
WHERE DNI = ? OR Pasaporte = ?;

-- Registrar la estancia
INSERT INTO Estancias (ID_Huesped, ID_Reservacion, Fecha_Entrada, ID_Empleado, ID_Habitacion)
VALUES (?, ?, NOW(), ?, ?);

-- Acompañantes (uno por cada acompañante)
INSERT INTO Acompañantes (ID_Estancia, DNI, Pasaporte, Primer_Nombre, Primer_Apellido, FechaNacimiento, Sexo)
VALUES (?, ?, ?, ?, ?, ?, ?);

-- La habitacion pasa a Ocupada y la reservacion a En curso
UPDATE Habitaciones
SET ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Ocupada')
WHERE ID_Habitacion = ?;

UPDATE Reservaciones SET Estado = 2 WHERE ID_Reservacion = ?;

-- Servicios disponibles
SELECT s.ID_Servicio_Adicional, s.Nombre_servicio, s.Precio_Unitario, c.Nombre_Categoria
FROM Servicios_Adicionales AS s
INNER JOIN Categorias_Servicios AS c ON c.ID_Categoria_Servicio = s.ID_Categoria
WHERE c.Estado = 1
ORDER BY c.Nombre_Categoria;

-- Habitaciones ocupadas (para elegir a cual cargar)
SELECT ID_Estancia, Numero_Habitacion, Huesped_Actual
FROM v_estado_habitaciones
WHERE Nombre_Estado = 'Ocupada';

-- Cargar un consumo a la habitacion
INSERT INTO Consumos_Huesped (ID_Estancia, ID_Servicio_Adicional, ID_Empleado, Cantidad_Consumo, Precio_Unitario, Total_Consumo)
VALUES (?, ?, ?, ?, ?, ?);

-- Consumos de una estancia
SELECT c.Fecha_Consumo, s.Nombre_servicio, c.Cantidad_Consumo, c.Precio_Unitario, c.Total_Consumo
FROM Consumos_Huesped AS c
INNER JOIN Servicios_Adicionales AS s ON s.ID_Servicio_Adicional = c.ID_Servicio_Adicional
WHERE c.ID_Estancia = ?
ORDER BY c.Fecha_Consumo;

-- Estado de cuenta en vivo de una habitacion ocupada
SELECT * FROM v_estado_cuenta WHERE Numero_Habitacion = ?;

-- Consumos que todavia no se han facturado
SELECT c.ID_Consumo, s.Nombre_servicio, c.Cantidad_Consumo, c.Precio_Unitario, c.Total_Consumo
FROM Consumos_Huesped AS c
INNER JOIN Servicios_Adicionales AS s ON s.ID_Servicio_Adicional = c.ID_Servicio_Adicional
WHERE c.ID_Estancia = ?
  AND c.ID_Consumo NOT IN (SELECT ID_Consumo FROM Detalles_Factura WHERE ID_Consumo IS NOT NULL);

-- Ultimo numero de factura emitido 
SELECT Numero_Factura FROM Facturas_Fiscales ORDER BY ID_Factura DESC LIMIT 1;

-- Cerrar la estancia
UPDATE Estancias SET Fecha_Salida = NOW() WHERE ID_Estancia = ?;

-- Factura. Total = Subtotal - Descuentos + ISV + Impuesto_Turismo
INSERT INTO Facturas_Fiscales (ID_Estancia, CAI, Numero_Factura, RTN, Subtotal, Descuentos, ISV, Impuesto_Turismo, Total)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);

-- Linea de alojamiento
INSERT INTO Detalles_Factura (ID_Factura, ID_Estancia, Tipo_Concepto, Descripcion, Cantidad, Precio_Unitario, Subtotal, Descuentos, ISV, Impuesto_Turismo, Total)
VALUES (?, ?, 'ALOJAMIENTO', ?, ?, ?, ?, ?, ?, ?, ?);

-- Linea de un consumo 
INSERT INTO Detalles_Factura (ID_Factura, ID_Consumo, Tipo_Concepto, Descripcion, Cantidad, Precio_Unitario, Subtotal, ISV, Total)
VALUES (?, ?, 'CONSUMO', ?, ?, ?, ?, ?, ?);

-- Pago
INSERT INTO Pagos_Factura (ID_Factura, ID_Huesped, Monto_Total) VALUES (?, ?, ?);

INSERT INTO Detalles_Pago_Factura (ID_Pago_Factura, ID_Metodo_Pago, Monto_Pagado, Monto_Recibido, Cambio_Devuelto, Numero_Referencia)
VALUES (?, ?, ?, ?, ?, ?);

-- La reservacion termina y la habitacion queda Sucia
UPDATE Reservaciones SET Estado = 3 WHERE ID_Reservacion = ?;

UPDATE Habitaciones
SET ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Sucia')
WHERE ID_Habitacion = ?;

-- Facturas ya emitidas
SELECT * FROM v_facturas_emitidas ORDER BY Fecha_Emision DESC;
SELECT * FROM v_factura_detalle WHERE ID_Factura = ?;

-- Revisar que la factura quede pagada completa
SELECT f.Total, SUM(p.Monto_Total) AS Pagado, f.Total - SUM(p.Monto_Total) AS Saldo
FROM Facturas_Fiscales AS f
INNER JOIN Pagos_Factura AS p ON p.ID_Factura = f.ID_Factura
WHERE f.ID_Factura = ?
GROUP BY f.ID_Factura, f.Total;

-- Habitaciones sucias
SELECT ID_Habitacion, Numero_Habitacion, Nombre_Piso, Nombre_Tipo
FROM v_estado_habitaciones
WHERE Nombre_Estado = 'Sucia'
ORDER BY ID_Piso, Numero_Habitacion;

-- Marcar como limpia
UPDATE Habitaciones
SET ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Disponible')
WHERE ID_Habitacion = ?;

-- Para probar en Workbench se definen el año y el mes:
SET @anio = 2026;
SET @mes = 11;

-- Porcentaje de ocupacion del mes por tipo de habitacion
SELECT t.Nombre_Tipo,
       COUNT(DISTINCT h.ID_Habitacion) AS Habitaciones,
       COALESCE(SUM(DATEDIFF(e.Fecha_Salida, e.Fecha_Entrada)), 0) AS Noches_Ocupadas,
       ROUND(COALESCE(SUM(DATEDIFF(e.Fecha_Salida, e.Fecha_Entrada)), 0)
             / (COUNT(DISTINCT h.ID_Habitacion) * DAY(LAST_DAY(CONCAT(@anio, '-', @mes, '-01'))))
             * 100, 2) AS Porcentaje_Ocupacion
FROM Tipos_Habitacion AS t
INNER JOIN Habitaciones AS h ON h.ID_Tipo_Habitacion = t.ID_Tipo_Habitacion
LEFT JOIN Estancias AS e ON e.ID_Habitacion = h.ID_Habitacion
                     AND YEAR(e.Fecha_Entrada) = @anio
                     AND MONTH(e.Fecha_Entrada) = @mes
                     AND e.Fecha_Salida IS NOT NULL
GROUP BY t.ID_Tipo_Habitacion, t.Nombre_Tipo;

-- Ingresos de hospedaje contra servicios, por mes
SELECT * FROM v_ingresos_mensuales ORDER BY Mes;

-- Ingreso promedio por habitacion disponible del mes
SELECT ROUND(SUM(d.Subtotal - d.Descuentos) /
       ((SELECT COUNT(*) FROM Habitaciones) * DAY(LAST_DAY(CONCAT(@anio, '-', @mes, '-01')))), 2) AS Ingreso_Promedio_Habitacion
FROM Facturas_Fiscales AS f
INNER JOIN Detalles_Factura AS d ON d.ID_Factura = f.ID_Factura
WHERE d.Tipo_Concepto = 'ALOJAMIENTO'
  AND YEAR(f.Fecha_Emision) = @anio
  AND MONTH(f.Fecha_Emision) = @mes;

-- Resumen del dia
SELECT
  (SELECT COUNT(*) FROM Estancias WHERE Fecha_Salida IS NULL) AS Huespedes_en_hotel,
  (SELECT COUNT(*) FROM Reservaciones WHERE Fecha_Entrada_Esperada = CURDATE() AND Estado = 1) AS Llegadas_hoy,
  (SELECT COUNT(*) FROM v_estado_habitaciones WHERE Nombre_Estado = 'Sucia') AS Habitaciones_sucias;
  
  SELECT ID_Piso, Codigo_Piso, Nombre_Piso FROM Pisos ORDER BY Codigo_Piso;
SELECT ID_Tipo_Habitacion, Nombre_Tipo, Capacidad_Maxima, Tarifa_Base FROM Tipos_Habitacion;
SELECT ID_Estado_Habitacion, Nombre_Estado FROM Estados_Habitacion;
SELECT ID_Pais, Nombre_Pais, Nacionalidad FROM Paises WHERE Estado = 1 ORDER BY Nombre_Pais;
SELECT ID_Metodo_Pago, Nombre_Metodo FROM Metodos_Pago WHERE Estado = 1;
SELECT ID_Cargo, Nombre_Cargo FROM Cargos_Empleado;
SELECT ID_Categoria_Servicio, Nombre_Categoria FROM Categorias_Servicios WHERE Estado = 1;
SELECT ID_Comodidad, Nombre_Comodidad FROM Catalogo_Comodidades WHERE Estado = 1;

-- Nuevo tipo y editar tipo
INSERT INTO Tipos_Habitacion (Nombre_Tipo, Capacidad_Maxima, Tarifa_Base) VALUES (?, ?, ?);

UPDATE Tipos_Habitacion
SET Nombre_Tipo = ?, Capacidad_Maxima = ?, Tarifa_Base = ?
WHERE ID_Tipo_Habitacion = ?;

-- Desactivar un usuario (Estado 0) en vez de borrarlo
UPDATE Usuarios_Empleado SET Estado = 0 WHERE ID_Usuario_Empleado = ?;
UPDATE Usuarios_Huesped SET Estado = 0 WHERE ID_Usuario_Huesped = ?;

-- Proximas llegadas (7 dias)
SELECT * FROM v_reservaciones_detalle
WHERE Estado = 1
  AND Fecha_Entrada_Esperada BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
ORDER BY Fecha_Entrada_Esperada;

-- Servicios pedidos junto con la reservacion
INSERT INTO Reservacion_Servicios (ID_Reservacion, ID_Servicio_Adicional, Fecha_Servicio, Cantidad, Precio_Unitario, Total_Servicio, Estado)
VALUES (?, ?, ?, ?, ?, ?, 1);   -- Estado: 1 Pendiente, 2 Realizado, 3 Cancelado

SELECT rs.Fecha_Servicio, s.Nombre_servicio, rs.Cantidad, rs.Precio_Unitario, rs.Total_Servicio, rs.Estado
FROM Reservacion_Servicios rs
INNER JOIN Servicios_Adicionales s ON s.ID_Servicio_Adicional = rs.ID_Servicio_Adicional
WHERE rs.ID_Reservacion = ?;

-- Ampliar la estadia: primero ver si hay choque con otra reservacion en la misma habitacion
SELECT COUNT(*) AS Choques
FROM Detalle_Reservacion d
INNER JOIN Reservaciones r ON r.ID_Reservacion = d.ID_Reservacion
WHERE d.ID_Habitacion IN (SELECT ID_Habitacion FROM Detalle_Reservacion WHERE ID_Reservacion = ?)
  AND r.ID_Reservacion <> ?
  AND r.Estado IN (1, 2)
  AND r.Fecha_Entrada_Esperada < ?    -- nueva fecha de salida
  AND r.Fecha_Salida_Esperada > ?;    -- fecha de entrada de la reservacion

-- Si Choques es 0, se cambia la fecha de salida
UPDATE Reservaciones SET Fecha_Salida_Esperada = ? WHERE ID_Reservacion = ? AND Estado IN (1, 2);

-- Reservaciones que no se presentaron (siguen confirmadas y la fecha ya paso)
SELECT * FROM v_reservaciones_detalle WHERE Estado = 1 AND Fecha_Entrada_Esperada < CURDATE();

-- Cancelar esas reservaciones
UPDATE Reservaciones SET Estado = 4 WHERE Estado = 1 AND Fecha_Entrada_Esperada < CURDATE();

-- Poner en Reservada las habitaciones que reciben a alguien hoy
UPDATE Habitaciones h
INNER JOIN Detalle_Reservacion d ON d.ID_Habitacion = h.ID_Habitacion
INNER JOIN Reservaciones r ON r.ID_Reservacion = d.ID_Reservacion
SET h.ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Reservada')
WHERE r.Estado = 1
  AND r.Fecha_Entrada_Esperada = CURDATE()
  AND h.ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Disponible');
  
  -- Revisar que no se pase de la capacidad (titular + acompañantes contra capacidad del tipo)
SELECT t.Capacidad_Maxima, 1 + COUNT(a.ID_Acompañante) AS Personas
FROM Estancias e
INNER JOIN Habitaciones h ON h.ID_Habitacion = e.ID_Habitacion
INNER JOIN Tipos_Habitacion t ON t.ID_Tipo_Habitacion = h.ID_Tipo_Habitacion
LEFT JOIN Acompañantes a ON a.ID_Estancia = e.ID_Estancia
WHERE e.ID_Estancia = ?
GROUP BY e.ID_Estancia, t.Capacidad_Maxima;

-- Acompañantes de una estancia
SELECT ID_Acompañante, DNI, Pasaporte, CONCAT(Primer_Nombre, ' ', Primer_Apellido) AS Nombre, FechaNacimiento
FROM Acompañantes
WHERE ID_Estancia = ?;

-- Cambiar al huesped de habitacion: la estancia se mueve, la vieja queda Sucia y la nueva Ocupada
UPDATE Estancias SET ID_Habitacion = ? WHERE ID_Estancia = ?;

UPDATE Habitaciones
SET ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Sucia')
WHERE ID_Habitacion = ?;      -- habitacion anterior

UPDATE Habitaciones
SET ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Ocupada')
WHERE ID_Habitacion = ?;      -- habitacion nueva

-- Entradas y salidas de hoy
SELECT h.Numero_Habitacion, CONCAT(hu.Primer_Nombre, ' ', hu.Primer_Apellido) AS Huesped, e.Fecha_Entrada
FROM Estancias e
INNER JOIN Habitaciones h ON h.ID_Habitacion = e.ID_Habitacion
INNER JOIN Huespedes hu ON hu.ID_Huesped = e.ID_Huesped
WHERE DATE(e.Fecha_Entrada) = CURDATE();

SELECT h.Numero_Habitacion, CONCAT(hu.Primer_Nombre, ' ', hu.Primer_Apellido) AS Huesped, e.Fecha_Salida
FROM Estancias e
INNER JOIN Habitaciones h ON h.ID_Habitacion = e.ID_Habitacion
INNER JOIN Huespedes hu ON hu.ID_Huesped = e.ID_Huesped
WHERE DATE(e.Fecha_Salida) = CURDATE();

-- Facturas de un huesped
SELECT * FROM v_facturas_emitidas WHERE ID_Huesped = ? ORDER BY Fecha_Emision DESC;

-- Facturas entre dos fechas
SELECT * FROM v_facturas_emitidas
WHERE DATE(Fecha_Emision) BETWEEN ? AND ?
ORDER BY Fecha_Emision;

-- Cierre de caja del dia: cuanto se cobro por cada metodo de pago
SELECT m.Nombre_Metodo, COUNT(*) AS Pagos, SUM(dp.Monto_Pagado) AS Total
FROM Pagos_Factura p
INNER JOIN Detalles_Pago_Factura dp ON dp.ID_Pago_Factura = p.ID_Pago_Factura
INNER JOIN Metodos_Pago m ON m.ID_Metodo_Pago = dp.ID_Metodo_Pago
WHERE DATE(p.Fecha_Pago) = CURDATE()
GROUP BY m.ID_Metodo_Pago, m.Nombre_Metodo;

-- Registrar la tarjeta antes de cobrar con ella (solo ultimos 4 digitos y token de la pasarela)
INSERT INTO Tarjetas_Pago (Tipo_Tarjeta, Marca, Ultimos_Cuatro_Digitos, Nombre_Titular, Mes_Expiracion,
                           Año_Expiracion, Banco_Emisor, Token_Pasarela)
VALUES (?, ?, ?, ?, ?, ?, ?, ?);   -- Tipo_Tarjeta: 'CREDITO' o 'DEBITO'

-- Ocupacion de hoy (habitaciones con huesped / total de habitaciones)
SELECT ROUND((SELECT COUNT(*) FROM Estancias WHERE Fecha_Salida IS NULL)
             / (SELECT COUNT(*) FROM Habitaciones) * 100, 2) AS Ocupacion_Hoy;

-- Habitaciones por estado (para la leyenda del rack)
SELECT Nombre_Estado, COUNT(*) AS Total FROM v_estado_habitaciones GROUP BY Nombre_Estado;

-- Servicios mas vendidos del mes
SELECT s.Nombre_servicio, SUM(c.Cantidad_Consumo) AS Unidades, SUM(c.Total_Consumo) AS Total
FROM Consumos_Huesped c
INNER JOIN Servicios_Adicionales s ON s.ID_Servicio_Adicional = c.ID_Servicio_Adicional
WHERE YEAR(c.Fecha_Consumo) = @anio AND MONTH(c.Fecha_Consumo) = @mes
GROUP BY s.ID_Servicio_Adicional, s.Nombre_servicio
ORDER BY Total DESC
LIMIT 10;

-- Consumos del mes por categoria
SELECT cat.Nombre_Categoria, SUM(c.Total_Consumo) AS Total
FROM Consumos_Huesped c
INNER JOIN Servicios_Adicionales s ON s.ID_Servicio_Adicional = c.ID_Servicio_Adicional
INNER JOIN Categorias_Servicios cat ON cat.ID_Categoria_Servicio = s.ID_Categoria
WHERE YEAR(c.Fecha_Consumo) = @anio AND MONTH(c.Fecha_Consumo) = @mes
GROUP BY cat.ID_Categoria_Servicio, cat.Nombre_Categoria;

-- Consumos cargados por cada empleado
SELECT CONCAT(e.Primer_Nombre, ' ', e.Primer_Apellido) AS Empleado,
       COUNT(*) AS Cargos, SUM(c.Total_Consumo) AS Total
FROM Consumos_Huesped c
INNER JOIN Empleados e ON e.ID_Empleado = c.ID_Empleado
GROUP BY e.ID_Empleado, e.Primer_Nombre, e.Primer_Apellido
ORDER BY Total DESC;

-- Clientes que mas se han hospedado
SELECT hu.ID_Huesped, CONCAT(hu.Primer_Nombre, ' ', hu.Primer_Apellido) AS Cliente,
       COUNT(e.ID_Estancia) AS Estancias
FROM Huespedes hu
INNER JOIN Estancias e ON e.ID_Huesped = hu.ID_Huesped
GROUP BY hu.ID_Huesped, hu.Primer_Nombre, hu.Primer_Apellido
ORDER BY Estancias DESC
LIMIT 10;

-- Huespedes por pais
SELECT p.Nombre_Pais, COUNT(*) AS Huespedes
FROM Huespedes h
INNER JOIN Paises p ON p.ID_Pais = h.ID_Pais
GROUP BY p.ID_Pais, p.Nombre_Pais
ORDER BY Huespedes DESC;

-- Ingresos del mes por metodo de pago
SELECT m.Nombre_Metodo, SUM(dp.Monto_Pagado) AS Total
FROM Pagos_Factura p
INNER JOIN Detalles_Pago_Factura dp ON dp.ID_Pago_Factura = p.ID_Pago_Factura
INNER JOIN Metodos_Pago m ON m.ID_Metodo_Pago = dp.ID_Metodo_Pago
WHERE YEAR(p.Fecha_Pago) = @anio AND MONTH(p.Fecha_Pago) = @mes
GROUP BY m.ID_Metodo_Pago, m.Nombre_Metodo;
