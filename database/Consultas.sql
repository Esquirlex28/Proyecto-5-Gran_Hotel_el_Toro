USE GranHotelElToro;

-- Consultas para el backend.

-- LOGIN 
SELECT u.ID_Usuario_Empleado, u.ID_Empleado, u.Usuario, u.Contraseña_Hash,
       CONCAT(e.Primer_Nombre, ' ', e.Primer_Apellido) AS Nombre,
       c.Nombre_Cargo AS Rol
FROM Usuarios_Empleado AS u
INNER JOIN Empleados AS e ON e.ID_Empleado = u.ID_Empleado
INNER JOIN Cargos_Empleado AS c ON c.ID_Cargo = e.ID_Cargo
WHERE u.Usuario = ? AND u.Estado = 1 AND e.Estado = 1;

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
INSERT INTO Reservaciones (Codigo_Reservacion, ID_Huesped, Fecha_Entrada_Esperada, Fecha_Salida_Esperada, Monto_Anticipo, Estado)
VALUES (?, ?, ?, ?, ?, 1);

INSERT INTO Detalle_Reservacion (ID_Habitacion, ID_Reservacion)
VALUES (?, LAST_INSERT_ID());

-- Reservaciones de un cliente o llegadas de hoy
SELECT * FROM v_reservaciones_detalle WHERE ID_Huesped = ?;
SELECT * FROM v_reservaciones_detalle WHERE Fecha_Entrada_Esperada = CURDATE() AND Estado = 1;

-- Cancelar
UPDATE Reservaciones SET Estado = 4 WHERE ID_Reservacion = ? AND Estado = 1;

UPDATE Reservacion_Servicios SET Estado = 3 WHERE ID_Reservacion = ?;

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
WHERE c.ID_Estancia = ? AND c.Estado = 1;

-- Siguiente numero de factura del rango SAR activo
SELECT ID_Correlativo_SAR, Codigo_CAI,
       CONCAT(Prefijo, LPAD(Correlativo_Actual + 1, 8, '0')) AS Siguiente_Numero_Factura
FROM Correlativos_SAR
WHERE Estado = 1 AND Correlativo_Actual < Rango_Final
LIMIT 1;

-- Cerrar la estancia
UPDATE Estancias SET Fecha_Salida = NOW() WHERE ID_Estancia = ?;

-- Factura. Total = Subtotal - Descuentos + Total_Impuestos. Saldo_Pagar = Total - Monto_Anticipo
INSERT INTO Facturas_Fiscales (ID_Estancia, ID_Correlativo_SAR, CAI, Numero_Factura, RTN, Subtotal, Descuentos,
                               Importe_Exento, Importe_Gravado, Total_Impuestos, Total, Monto_Anticipo, Saldo_Pagar)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- Linea de alojamiento
INSERT INTO Detalles_Factura (ID_Factura, ID_Estancia, Tipo_Concepto, Descripcion, Cantidad, Precio_Unitario,
                              Subtotal, Descuentos, Porcentaje_Impuesto, Monto_Impuesto, Total)
VALUES (?, ?, 'ALOJAMIENTO', ?, ?, ?, ?, ?, ?, ?, ?);

-- Linea de impuesto de turismo
INSERT INTO Detalles_Factura (ID_Factura, ID_Estancia, Tipo_Concepto, Descripcion, Cantidad, Precio_Unitario,
                              Subtotal, Porcentaje_Impuesto, Monto_Impuesto, Total)
VALUES (?, ?, 'TURISMO', 'Impuesto de turismo', 1, ?, ?, 4.00, ?, ?);

-- Linea de un consumo 
INSERT INTO Detalles_Factura (ID_Factura, ID_Consumo, Tipo_Concepto, Descripcion, Cantidad, Precio_Unitario,
                              Subtotal, Porcentaje_Impuesto, Monto_Impuesto, Total)
VALUES (?, ?, 'CONSUMO', ?, ?, ?, ?, ?, ?, ?);

-- Actualizar el correlativo y marcar los consumos como facturados
UPDATE Correlativos_SAR SET Correlativo_Actual = Correlativo_Actual + 1 WHERE ID_Correlativo_SAR = ?;

UPDATE Consumos_Huesped SET Estado = 2 WHERE ID_Estancia = ? AND Estado = 1;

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
SELECT f.Saldo_Pagar, SUM(p.Monto_Total) AS Pagado, f.Saldo_Pagar - SUM(p.Monto_Total) AS Saldo
FROM Facturas_Fiscales AS f
INNER JOIN Pagos_Factura AS p ON p.ID_Factura = f.ID_Factura
WHERE f.ID_Factura = ?
GROUP BY f.ID_Factura, f.Saldo_Pagar;

-- Habitaciones sucias
SELECT ID_Habitacion, Numero_Habitacion, Nombre_Piso, Nombre_Tipo
FROM v_estado_habitaciones
WHERE Nombre_Estado = 'Sucia'
ORDER BY ID_Piso, Numero_Habitacion;

-- Marcar como limpia
UPDATE Habitaciones
SET ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Disponible')
WHERE ID_Habitacion = ?;

-- DASHBOARD
-- Para probar en Workbench se definen el año y el mes:
SET @anio = 2026;
SET @mes = 12;

-- Resumen del dia
SELECT
  (SELECT COUNT(*) FROM Habitaciones) AS Total_Habitaciones,
  (SELECT COUNT(*) FROM Estancias WHERE Fecha_Salida IS NULL) AS Huespedes_en_hotel,
  (SELECT COUNT(*) FROM Reservaciones WHERE Fecha_Entrada_Esperada = CURDATE() AND Estado = 1) AS Llegadas_hoy,
  (SELECT COUNT(*) FROM v_estado_habitaciones WHERE Nombre_Estado = 'Sucia') AS Habitaciones_sucias;

-- Habitaciones por estado
SELECT e.Nombre_Estado, COUNT(*) AS Cantidad
FROM Habitaciones AS h
INNER JOIN Estados_Habitacion AS e ON e.ID_Estado_Habitacion = h.ID_Estado_Habitacion
GROUP BY e.ID_Estado_Habitacion, e.Nombre_Estado;

-- Reservaciones por estado (1 = Confirmada, 2 = En curso, 3 = Finalizada, 4 = Cancelada)
SELECT Estado, COUNT(*) AS Cantidad
FROM Reservaciones
GROUP BY Estado;

-- Reservaciones hechas en el mes
SELECT COUNT(*) AS Reservaciones_Mes
FROM Reservaciones
WHERE YEAR(Fecha_Emision) = @anio AND MONTH(Fecha_Emision) = @mes;

-- Numero de facturas y ganancias del mes
SELECT COUNT(*) AS Facturas_Mes,
       SUM(Subtotal - Descuentos) AS Ingreso_Neto,
       SUM(Total_Impuestos) AS Impuestos,
       SUM(Total) AS Total_Facturado
FROM Facturas_Fiscales
WHERE YEAR(Fecha_Emision) = @anio AND MONTH(Fecha_Emision) = @mes;

-- Facturas y ganancias de hoy
SELECT COUNT(*) AS Facturas_Hoy, SUM(Total) AS Total_Hoy
FROM Facturas_Fiscales
WHERE DATE(Fecha_Emision) = CURDATE();

-- Pagos del mes por metodo de pago
SELECT m.Nombre_Metodo, SUM(dp.Monto_Pagado) AS Total
FROM Detalles_Pago_Factura AS dp
INNER JOIN Metodos_Pago AS m ON m.ID_Metodo_Pago = dp.ID_Metodo_Pago
INNER JOIN Pagos_Factura AS p ON p.ID_Pago_Factura = dp.ID_Pago_Factura
WHERE YEAR(p.Fecha_Pago) = @anio AND MONTH(p.Fecha_Pago) = @mes
GROUP BY m.ID_Metodo_Pago, m.Nombre_Metodo;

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


-- HUESPEDES
-- Lista de paises
SELECT ID_Pais, Nombre_Pais FROM Paises WHERE Estado = 1 ORDER BY Nombre_Pais;

-- Registrar un huesped nuevo
INSERT INTO Huespedes (ID_Pais, DNI, Pasaporte, Primer_Nombre, Segundo_Nombre, Primer_Apellido, Segundo_Apellido,
                       Telefono, Correo, FechaNacimiento, Sexo)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- Editar telefono y correo de un huesped
UPDATE Huespedes SET Telefono = ?, Correo = ? WHERE ID_Huesped = ?;

-- Ver si un usuario ya existe (registro de cliente)
SELECT COUNT(*) AS Existe FROM Usuarios_Huesped WHERE Usuario = ?;

-- Crear la cuenta web de un cliente
INSERT INTO Usuarios_Huesped (ID_Huesped, Usuario, Contraseña_Hash, Estado)
VALUES (?, ?, ?, 1);

-- RESERVACIONES Y ESTANCIAS
-- Salidas de hoy
SELECT * FROM v_reservaciones_detalle WHERE Fecha_Salida_Esperada = CURDATE() AND Estado = 2;

-- Estancias en curso
SELECT es.ID_Estancia, h.Numero_Habitacion,
       CONCAT(hu.Primer_Nombre, ' ', hu.Primer_Apellido) AS Huesped,
       es.Fecha_Entrada, r.Fecha_Salida_Esperada
FROM Estancias AS es
INNER JOIN Habitaciones AS h ON h.ID_Habitacion = es.ID_Habitacion
INNER JOIN Huespedes AS hu ON hu.ID_Huesped = es.ID_Huesped
LEFT JOIN Reservaciones AS r ON r.ID_Reservacion = es.ID_Reservacion
WHERE es.Fecha_Salida IS NULL
ORDER BY h.Numero_Habitacion;

-- Servicios reservados de una reservacion
SELECT rs.ID_Reservacion_Servicio, s.Nombre_servicio, rs.Cantidad, rs.Precio_Unitario, rs.Total_Servicio
FROM Reservacion_Servicios AS rs
INNER JOIN Servicios_Adicionales AS s ON s.ID_Servicio_Adicional = rs.ID_Servicio_Adicional
WHERE rs.ID_Reservacion = ? AND rs.Estado <> 3;

-- Agregar un servicio a una reservacion
INSERT INTO Reservacion_Servicios (ID_Reservacion, ID_Servicio_Adicional, Cantidad, Precio_Unitario, Total_Servicio)
VALUES (?, ?, ?, ?, ?);

-- Quitar un servicio de una reservacion
UPDATE Reservacion_Servicios SET Estado = 3 WHERE ID_Reservacion_Servicio = ? AND Estado = 1;

-- EMPLEADOS
-- Cargos
SELECT ID_Cargo, Nombre_Cargo, Salario_Base FROM Cargos_Empleado ORDER BY Nombre_Cargo;

-- Todos los empleados
SELECT e.ID_Empleado, e.DNI, CONCAT(e.Primer_Nombre, ' ', e.Primer_Apellido) AS Nombre,
       e.Telefono, e.Correo, c.Nombre_Cargo, e.Salario, e.Estado, u.Usuario
FROM Empleados AS e
INNER JOIN Cargos_Empleado AS c ON c.ID_Cargo = e.ID_Cargo
LEFT JOIN Usuarios_Empleado AS u ON u.ID_Empleado = e.ID_Empleado
ORDER BY e.Primer_Apellido;

-- Crear un empleado y su usuario
INSERT INTO Empleados (DNI, Primer_Nombre, Segundo_Nombre, Primer_Apellido, Segundo_Apellido,
                       Telefono, Correo, FechaNacimiento, Sexo, ID_Cargo, Salario)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

INSERT INTO Usuarios_Empleado (ID_Empleado, Usuario, Contraseña_Hash)
VALUES (LAST_INSERT_ID(), ?, ?);

-- Dar de baja a un empleado y desactivar su usuario
UPDATE Empleados SET Estado = 0 WHERE ID_Empleado = ?;

UPDATE Usuarios_Empleado SET Estado = 0 WHERE ID_Empleado = ?;

-- TARIFAS Y SERVICIOS
-- Cambiar las tarifas de un tipo de habitacion
UPDATE Tipos_Habitacion SET Tarifa_Base = ?, Tarifa_Temporada_Alta = ? WHERE ID_Tipo_Habitacion = ?;

-- Todos los servicios (activos o no)
SELECT s.ID_Servicio_Adicional, s.Codigo_Servicio, s.Nombre_servicio, s.Precio_Unitario,
       c.Nombre_Categoria, c.Estado
FROM Servicios_Adicionales AS s
INNER JOIN Categorias_Servicios AS c ON c.ID_Categoria_Servicio = s.ID_Categoria
ORDER BY c.Nombre_Categoria, s.Nombre_servicio;

-- Agregar un servicio
INSERT INTO Servicios_Adicionales (Codigo_Servicio, Nombre_servicio, ID_Categoria, Precio_Unitario)
VALUES (?, ?, ?, ?);

-- Cambiar nombre y precio de un servicio
UPDATE Servicios_Adicionales SET Nombre_servicio = ?, Precio_Unitario = ? WHERE ID_Servicio_Adicional = ?;

-- Agregar una categoria de servicios
INSERT INTO Categorias_Servicios (Nombre_Categoria, Descripcion) VALUES (?, ?);

-- Activar o desactivar una categoria
UPDATE Categorias_Servicios SET Estado = ? WHERE ID_Categoria_Servicio = ?;

-- REPORTES
-- Servicios mas consumidos
SELECT s.Nombre_servicio, SUM(c.Cantidad_Consumo) AS Cantidad, SUM(c.Total_Consumo) AS Total
FROM Consumos_Huesped AS c
INNER JOIN Servicios_Adicionales AS s ON s.ID_Servicio_Adicional = c.ID_Servicio_Adicional
GROUP BY s.ID_Servicio_Adicional, s.Nombre_servicio
ORDER BY Total DESC
LIMIT 10;

-- Ventas por categoria de servicio
SELECT cat.Nombre_Categoria, SUM(c.Total_Consumo) AS Total
FROM Consumos_Huesped AS c
INNER JOIN Servicios_Adicionales AS s ON s.ID_Servicio_Adicional = c.ID_Servicio_Adicional
INNER JOIN Categorias_Servicios AS cat ON cat.ID_Categoria_Servicio = s.ID_Categoria
GROUP BY cat.ID_Categoria_Servicio, cat.Nombre_Categoria
ORDER BY Total DESC;

-- Facturas entre dos fechas
SELECT f.Numero_Factura, f.Fecha_Emision, CONCAT(hu.Primer_Nombre, ' ', hu.Primer_Apellido) AS Huesped, f.Total
FROM Facturas_Fiscales AS f
INNER JOIN Estancias AS es ON es.ID_Estancia = f.ID_Estancia
INNER JOIN Huespedes AS hu ON hu.ID_Huesped = es.ID_Huesped
WHERE DATE(f.Fecha_Emision) BETWEEN ? AND ?
ORDER BY f.Fecha_Emision;

-- Consumos registrados por empleado
SELECT CONCAT(e.Primer_Nombre, ' ', e.Primer_Apellido) AS Empleado,
       COUNT(*) AS Consumos, SUM(c.Total_Consumo) AS Total
FROM Consumos_Huesped AS c
INNER JOIN Empleados AS e ON e.ID_Empleado = c.ID_Empleado
GROUP BY e.ID_Empleado, e.Primer_Nombre, e.Primer_Apellido
ORDER BY Total DESC;

-- Huespedes que mas han gastado
SELECT CONCAT(hu.Primer_Nombre, ' ', hu.Primer_Apellido) AS Huesped,
       COUNT(f.ID_Factura) AS Facturas, SUM(f.Total) AS Total_Gastado
FROM Facturas_Fiscales AS f
INNER JOIN Estancias AS es ON es.ID_Estancia = f.ID_Estancia
INNER JOIN Huespedes AS hu ON hu.ID_Huesped = es.ID_Huesped
GROUP BY hu.ID_Huesped, hu.Primer_Nombre, hu.Primer_Apellido
ORDER BY Total_Gastado DESC
LIMIT 10;