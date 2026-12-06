-- Vistas e índices de la base del hotel
USE GranHotelElToro;

-- Catálogo de habitaciones con su tipo, piso, tarifa, estado y comodidades.
-- Sirve para administrar habitaciones, mostrar el catálogo al cliente y buscar disponibilidad.
CREATE OR REPLACE VIEW v_catalogo_habitaciones AS
SELECT
    h.ID_Habitacion,
    h.Numero_Habitacion,
    p.Nombre_Piso,
    t.ID_Tipo_Habitacion,
    t.Nombre_Tipo,
    t.Capacidad_Maxima,
    t.Tarifa_Base,
    t.Tarifa_Temporada_Alta,
    h.Tipo_Vista,
    e.ID_Estado_Habitacion,
    e.Nombre_Estado,
    GROUP_CONCAT(c.Nombre_Comodidad ORDER BY c.Nombre_Comodidad SEPARATOR ', ') AS Comodidades
FROM Habitaciones h
    INNER JOIN Tipos_Habitacion t ON t.ID_Tipo_Habitacion = h.ID_Tipo_Habitacion
    INNER JOIN Pisos p ON p.ID_Piso = h.ID_Piso
    INNER JOIN Estados_Habitacion e ON e.ID_Estado_Habitacion = h.ID_Estado_Habitacion
    LEFT JOIN Tipo_Habitacion_Comodidades tc ON tc.ID_Tipo_Habitacion = t.ID_Tipo_Habitacion
    LEFT JOIN Catalogo_Comodidades c ON c.ID_Comodidad = tc.ID_Comodidad AND c.Estado = 1
GROUP BY
    h.ID_Habitacion, h.Numero_Habitacion, p.Nombre_Piso,
    t.ID_Tipo_Habitacion, t.Nombre_Tipo, t.Capacidad_Maxima, t.Tarifa_Base, t.Tarifa_Temporada_Alta,
    h.Tipo_Vista, e.ID_Estado_Habitacion, e.Nombre_Estado;


-- Estado actual de cada habitación, su color y el huésped que la ocupa.
-- Sirve para el rack por piso, el tablero de limpieza y elegir habitaciones ocupadas para cargar consumos.
CREATE OR REPLACE VIEW v_estado_habitaciones AS
SELECT
    p.ID_Piso,
    p.Nombre_Piso,
    h.ID_Habitacion,
    h.Numero_Habitacion,
    t.Nombre_Tipo,
    e.ID_Estado_Habitacion,
    e.Nombre_Estado,
    es.ID_Estancia,
    CONCAT(hu.Primer_Nombre, ' ', hu.Primer_Apellido) AS Huesped_Actual,
    es.Fecha_Entrada,
    r.Fecha_Salida_Esperada,
    CASE
        WHEN es.ID_Estancia IS NULL THEN NULL
        ELSE 1 + (SELECT COUNT(*) FROM Acompañantes a WHERE a.ID_Estancia = es.ID_Estancia)
    END AS Personas
FROM Habitaciones h
    INNER JOIN Pisos p ON p.ID_Piso = h.ID_Piso
    INNER JOIN Tipos_Habitacion t ON t.ID_Tipo_Habitacion = h.ID_Tipo_Habitacion
    INNER JOIN Estados_Habitacion e ON e.ID_Estado_Habitacion = h.ID_Estado_Habitacion
    LEFT JOIN Estancias es ON es.ID_Habitacion = h.ID_Habitacion AND es.Fecha_Salida IS NULL
    LEFT JOIN Huespedes hu ON hu.ID_Huesped = es.ID_Huesped
    LEFT JOIN Reservaciones r ON r.ID_Reservacion = es.ID_Reservacion;


-- Reservaciones con huésped, habitación, noches, monto, anticipo y estado en texto.
-- Sirve para que el cliente vea sus reservaciones y para las llegadas del día en recepción.
CREATE OR REPLACE VIEW v_reservaciones_detalle AS
SELECT
    r.ID_Reservacion,
    r.Codigo_Reservacion,
    r.ID_Huesped,
    CONCAT_WS(' ', hu.Primer_Nombre, hu.Primer_Apellido) AS Huesped,
    COALESCE(hu.DNI, hu.Pasaporte) AS Documento,
    r.Fecha_Emision,
    r.Fecha_Entrada_Esperada,
    r.Fecha_Salida_Esperada,
    DATEDIFF(r.Fecha_Salida_Esperada, r.Fecha_Entrada_Esperada) AS Noches,
    h.ID_Habitacion,
    h.Numero_Habitacion,
    t.Nombre_Tipo,
    t.Tarifa_Base,
    t.Tarifa_Temporada_Alta,
    DATEDIFF(r.Fecha_Salida_Esperada, r.Fecha_Entrada_Esperada) * t.Tarifa_Base AS Monto_Hospedaje,
    r.Monto_Anticipo,
    r.Estado,
    CASE r.Estado
        WHEN 1 THEN 'Confirmada'
        WHEN 2 THEN 'En curso'
        WHEN 3 THEN 'Finalizada'
        WHEN 4 THEN 'Cancelada'
    END AS Estado_Reservacion
FROM Reservaciones r
    INNER JOIN Huespedes hu ON hu.ID_Huesped = r.ID_Huesped
    INNER JOIN Detalle_Reservacion d ON d.ID_Reservacion = r.ID_Reservacion
    INNER JOIN Habitaciones h ON h.ID_Habitacion = d.ID_Habitacion
    INNER JOIN Tipos_Habitacion t ON t.ID_Tipo_Habitacion = h.ID_Tipo_Habitacion;


-- Estancias con su habitación, tarifas, anticipo y huésped.
-- Sirve para la lista de huéspedes hospedados y para calcular la factura en el check-out.
CREATE OR REPLACE VIEW v_estancias_detalle AS
SELECT
    e.ID_Estancia,
    e.ID_Huesped,
    e.ID_Reservacion,
    e.Fecha_Entrada,
    e.Fecha_Salida,
    e.ID_Habitacion,
    h.Numero_Habitacion,
    t.Nombre_Tipo,
    t.Tarifa_Base,
    t.Tarifa_Temporada_Alta,
    r.Codigo_Reservacion,
    r.Monto_Anticipo,
    CONCAT_WS(' ', hu.Primer_Nombre, hu.Segundo_Nombre, hu.Primer_Apellido, hu.Segundo_Apellido) AS Cliente,
    COALESCE(hu.DNI, hu.Pasaporte) AS Documento,
    hu.FechaNacimiento,
    hu.RTN,
    CASE WHEN e.Fecha_Salida IS NULL THEN 'En curso' ELSE 'Finalizada' END AS Estado_Estancia
FROM Estancias e
    INNER JOIN Habitaciones h ON e.ID_Habitacion = h.ID_Habitacion
    INNER JOIN Tipos_Habitacion t ON h.ID_Tipo_Habitacion = t.ID_Tipo_Habitacion
    INNER JOIN Reservaciones r ON e.ID_Reservacion = r.ID_Reservacion
    INNER JOIN Huespedes hu ON e.ID_Huesped = hu.ID_Huesped;


-- Consumos de cada estancia con su servicio y categoría.
-- Sirve para la cuenta del huésped y para sacar los consumos pendientes de facturar (Estado = 1).
CREATE OR REPLACE VIEW v_consumos_detalle AS
SELECT
    c.ID_Consumo,
    c.ID_Estancia,
    c.Fecha_Consumo,
    c.Cantidad_Consumo,
    c.Precio_Unitario,
    c.Total_Consumo,
    c.Estado,
    CASE c.Estado WHEN 1 THEN 'Pendiente' ELSE 'Facturado' END AS Estado_Consumo,
    s.ID_Servicio_Adicional,
    s.Nombre_servicio,
    cat.Nombre_Categoria,
    CONCAT_WS(' ', em.Primer_Nombre, em.Primer_Apellido) AS Empleado
FROM Consumos_Huesped c
    INNER JOIN Servicios_Adicionales s ON c.ID_Servicio_Adicional = s.ID_Servicio_Adicional
    INNER JOIN Categorias_Servicios cat ON s.ID_Categoria = cat.ID_Categoria_Servicio
    INNER JOIN Empleados em ON c.ID_Empleado = em.ID_Empleado;


-- Encabezado de cada factura con los datos SAR, el cliente, los impuestos, lo pagado y el saldo.
-- Sirve para mostrar la factura y el historial de facturas.
CREATE OR REPLACE VIEW v_facturas_emitidas AS
SELECT
    f.ID_Factura,
    f.ID_Estancia,
    f.ID_Correlativo_SAR,
    f.CAI,
    f.Numero_Factura,
    f.RTN,
    f.Fecha_Emision,
    c.Prefijo,
    c.Rango_Inicial,
    c.Rango_Final,
    c.Fecha_Limite_Emision,
    hu.ID_Huesped,
    CONCAT_WS(' ', hu.Primer_Nombre, hu.Segundo_Nombre, hu.Primer_Apellido, hu.Segundo_Apellido) AS Cliente,
    COALESCE(hu.DNI, hu.Pasaporte) AS Documento,
    h.Numero_Habitacion,
    r.Codigo_Reservacion,
    e.Fecha_Entrada,
    e.Fecha_Salida,
    f.Subtotal,
    f.Descuentos,
    f.Importe_Exento,
    f.Importe_Gravado,
    f.Total_Impuestos,
    f.Total,
    f.Monto_Anticipo,
    f.Saldo_Pagar,
    COALESCE((SELECT SUM(p.Monto_Total) FROM Pagos_Factura p WHERE p.ID_Factura = f.ID_Factura), 0) AS Total_Pagado,
    f.Saldo_Pagar - COALESCE((SELECT SUM(p.Monto_Total) FROM Pagos_Factura p WHERE p.ID_Factura = f.ID_Factura), 0) AS Saldo_Pendiente,
    (SELECT GROUP_CONCAT(DISTINCT m.Nombre_Metodo SEPARATOR ', ')
     FROM Pagos_Factura pf
        INNER JOIN Detalles_Pago_Factura dp ON dp.ID_Pago_Factura = pf.ID_Pago_Factura
        INNER JOIN Metodos_Pago m ON m.ID_Metodo_Pago = dp.ID_Metodo_Pago
     WHERE pf.ID_Factura = f.ID_Factura) AS Metodos_Pago
FROM Facturas_Fiscales f
    INNER JOIN Correlativos_SAR c ON f.ID_Correlativo_SAR = c.ID_Correlativo_SAR
    INNER JOIN Estancias e ON f.ID_Estancia = e.ID_Estancia
    INNER JOIN Huespedes hu ON e.ID_Huesped = hu.ID_Huesped
    INNER JOIN Habitaciones h ON e.ID_Habitacion = h.ID_Habitacion
    INNER JOIN Reservaciones r ON e.ID_Reservacion = r.ID_Reservacion;


-- Líneas de cada factura: alojamiento, impuesto turístico y consumos con su porcentaje de impuesto.
-- Sirve para el detalle de la factura.
CREATE OR REPLACE VIEW v_factura_detalle AS
SELECT
    d.ID_Factura,
    f.Numero_Factura,
    d.ID_Detalle_Factura,
    d.Tipo_Concepto,
    CASE d.Tipo_Concepto WHEN 'CONSUMO' THEN cat.Nombre_Categoria WHEN 'TURISMO' THEN 'Impuesto turístico' ELSE 'Alojamiento' END AS Categoria,
    d.Descripcion,
    d.Cantidad,
    d.Precio_Unitario,
    d.Subtotal,
    d.Descuentos,
    d.Porcentaje_Impuesto,
    d.Monto_Impuesto,
    d.Total
FROM Detalles_Factura d
    INNER JOIN Facturas_Fiscales f ON f.ID_Factura = d.ID_Factura
    LEFT JOIN Consumos_Huesped c ON c.ID_Consumo = d.ID_Consumo
    LEFT JOIN Servicios_Adicionales s ON s.ID_Servicio_Adicional = c.ID_Servicio_Adicional
    LEFT JOIN Categorias_Servicios cat ON cat.ID_Categoria_Servicio = s.ID_Categoria;


-- Ingresos por mes separados en hospedaje y servicios.
-- Sirve para las estadísticas del dashboard.
CREATE OR REPLACE VIEW v_ingresos_mensuales AS
SELECT
    DATE_FORMAT(f.Fecha_Emision, '%Y-%m') AS Mes,
    COUNT(DISTINCT f.ID_Factura) AS Facturas,
    SUM(CASE WHEN d.Tipo_Concepto = 'ALOJAMIENTO' THEN d.Cantidad ELSE 0 END) AS Noches_Vendidas,
    SUM(CASE WHEN d.Tipo_Concepto = 'ALOJAMIENTO' THEN d.Subtotal - d.Descuentos ELSE 0 END) AS Ingreso_Hospedaje,
    SUM(CASE WHEN d.Tipo_Concepto = 'CONSUMO' THEN d.Subtotal - d.Descuentos ELSE 0 END) AS Ingreso_Servicios,
    SUM(CASE WHEN d.Tipo_Concepto <> 'TURISMO' THEN d.Subtotal - d.Descuentos ELSE 0 END) AS Ingreso_Neto,
    SUM(CASE WHEN d.Tipo_Concepto <> 'TURISMO' THEN d.Monto_Impuesto ELSE 0 END) AS ISV,
    SUM(CASE WHEN d.Tipo_Concepto = 'TURISMO' THEN d.Monto_Impuesto ELSE 0 END) AS Impuesto_Turismo,
    SUM(d.Total) AS Total_Facturado
FROM Facturas_Fiscales f
    INNER JOIN Detalles_Factura d ON d.ID_Factura = f.ID_Factura
GROUP BY DATE_FORMAT(f.Fecha_Emision, '%Y-%m');

-- Pagos registrados con su factura y huésped.
-- Sirve para el historial de pagos.
CREATE OR REPLACE VIEW v_pagos AS
SELECT
    p.ID_Pago_Factura,
    p.ID_Factura,
    f.Numero_Factura,
    p.ID_Huesped,
    CONCAT_WS(' ', h.Primer_Nombre, h.Primer_Apellido) AS Huesped,
    p.Monto_Total,
    p.Fecha_Pago
FROM Pagos_Factura p
    INNER JOIN Facturas_Fiscales f ON p.ID_Factura = f.ID_Factura
    INNER JOIN Huespedes h ON p.ID_Huesped = h.ID_Huesped;


-- Cada forma de pago usada en un pago, con el método y la tarjeta.
-- Sirve para ver cómo se pagó una factura (efectivo, tarjeta, pago mixto).
CREATE OR REPLACE VIEW v_detalle_pagos AS
SELECT
    pf.ID_Factura,
    pf.ID_Huesped,
    pf.Fecha_Pago,
    pf.Monto_Total,
    dp.*,
    mp.Nombre_Metodo,
    mp.Codigo AS Codigo_Metodo,
    tp.Marca,
    tp.Ultimos_Cuatro_Digitos
FROM Pagos_Factura pf
    INNER JOIN Detalles_Pago_Factura dp ON pf.ID_Pago_Factura = dp.ID_Pago_Factura
    INNER JOIN Metodos_Pago mp ON dp.ID_Metodo_Pago = mp.ID_Metodo_Pago
    LEFT JOIN Tarjetas_Pago tp ON dp.ID_Tarjeta = tp.ID_Tarjeta;


-- Clientes con su país y nacionalidad.
-- Sirve para la pantalla de clientes.
CREATE OR REPLACE VIEW v_clientes AS
SELECT
    h.ID_Huesped, h.DNI, h.Pasaporte, h.Primer_Nombre, h.Segundo_Nombre, h.Primer_Apellido, h.Segundo_Apellido,
    h.Telefono, h.Correo, h.FechaNacimiento, h.Sexo, p.ID_Pais, p.Nombre_Pais, p.Nacionalidad
FROM Huespedes h
    INNER JOIN Paises p ON h.ID_Pais = p.ID_Pais;


-- Empleados con su cargo y su usuario del sistema.
-- Sirve para la pantalla de empleados.
CREATE OR REPLACE VIEW v_empleados AS
SELECT
    e.ID_Empleado, e.DNI, e.Primer_Nombre, e.Segundo_Nombre, e.Primer_Apellido, e.Segundo_Apellido,
    e.Telefono, e.Correo, e.FechaNacimiento, e.Sexo, e.Estado, e.Salario, c.ID_Cargo, c.Nombre_Cargo, u.Usuario
FROM Empleados e
    INNER JOIN Cargos_Empleado c ON e.ID_Cargo = c.ID_Cargo
    LEFT JOIN Usuarios_Empleado u ON e.ID_Empleado = u.ID_Empleado;


-- Usuarios de empleados con su nombre y cargo.
-- Sirve para administrar las cuentas del sistema.
CREATE OR REPLACE VIEW v_usuarios_empleados AS
SELECT
    u.ID_Usuario_Empleado, u.ID_Empleado, u.Usuario, u.Estado, e.Primer_Nombre, e.Primer_Apellido, e.Correo, c.Nombre_Cargo
FROM Usuarios_Empleado u
    INNER JOIN Empleados e ON u.ID_Empleado = e.ID_Empleado
    INNER JOIN Cargos_Empleado c ON e.ID_Cargo = c.ID_Cargo;


-- Usuarios web de clientes con su nombre y correo.
-- Sirve para administrar las cuentas de clientes.
CREATE OR REPLACE VIEW v_usuarios_clientes AS
SELECT
    u.ID_Usuario_Huesped, u.ID_Huesped, u.Usuario, u.Estado, h.Primer_Nombre, h.Primer_Apellido, h.Correo
FROM Usuarios_Huesped u
    INNER JOIN Huespedes h ON u.ID_Huesped = h.ID_Huesped;


-- Acompañantes con la habitación y el huésped titular de su estancia.
-- Sirve para la pantalla de acompañantes.
CREATE OR REPLACE VIEW v_acompanantes AS
SELECT
    a.ID_Acompañante, a.ID_Estancia, h.Numero_Habitacion,
    CONCAT_WS(' ', hu.Primer_Nombre, hu.Primer_Apellido) AS Huesped_Titular,
    a.DNI, a.Pasaporte, a.Primer_Nombre, a.Segundo_Nombre, a.Primer_Apellido, a.Segundo_Apellido, a.FechaNacimiento, a.Sexo
FROM Acompañantes a
    INNER JOIN Estancias e ON a.ID_Estancia = e.ID_Estancia
    INNER JOIN Habitaciones h ON e.ID_Habitacion = h.ID_Habitacion
    INNER JOIN Huespedes hu ON e.ID_Huesped = hu.ID_Huesped;


-- Tarjetas registradas con el nombre del huésped dueño.
-- Sirve para la pantalla de tarjetas y para elegir la tarjeta al pagar.
CREATE OR REPLACE VIEW v_tarjetas AS
SELECT
    t.ID_Tarjeta, t.ID_Huesped, CONCAT_WS(' ', h.Primer_Nombre, h.Primer_Apellido) AS Huesped,
    t.Tipo_Tarjeta, t.Marca, t.Ultimos_Cuatro_Digitos, t.Nombre_Titular, t.Mes_Expiracion, t.Año_Expiracion,
    t.Banco_Emisor, t.Token_Pasarela
FROM Tarjetas_Pago t
    LEFT JOIN Huespedes h ON t.ID_Huesped = h.ID_Huesped;


-- Comodidades asignadas a cada tipo de habitación.
-- Sirve para ver y editar las comodidades de un tipo.
CREATE OR REPLACE VIEW v_comodidades_tipo AS
SELECT
    thc.ID_Tipo_Habitacion_Comodidad, thc.ID_Tipo_Habitacion, th.Nombre_Tipo, thc.ID_Comodidad, c.Nombre_Comodidad, thc.Observaciones
FROM Tipo_Habitacion_Comodidades thc
    INNER JOIN Tipos_Habitacion th ON thc.ID_Tipo_Habitacion = th.ID_Tipo_Habitacion
    INNER JOIN Catalogo_Comodidades c ON thc.ID_Comodidad = c.ID_Comodidad;

-- Índices (se crean una sola vez)

-- Búsqueda de estancias por habitación y fechas
CREATE INDEX IX_Estancias_Habitacion_Fechas ON Estancias (ID_Habitacion, Fecha_Entrada, Fecha_Salida);

-- Revisar si las fechas de una reservación chocan con otra
CREATE INDEX IX_Reservaciones_Fechas_Estado ON Reservaciones (Fecha_Entrada_Esperada, Fecha_Salida_Esperada, Estado);

-- Buscar facturas por fecha
CREATE INDEX IX_Facturas_Fecha_Emision ON Facturas_Fiscales (Fecha_Emision);


