const pool = require('../config/db');

// Calcula el Domingo de Resurrección (algoritmo gregoriano estándar) para detectar Semana Santa
const obtenerDomingoPascua = (anio) => {
  const a = anio % 19;
  const b = Math.floor(anio / 100);
  const c = anio % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31); // 3 = Marzo, 4 = Abril
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(anio, mes - 1, dia);
};

// Verifica si una fecha cae en Semana Santa, Semana Morazánica (1-7 oct) o Navidad (20-31 dic)
const esTemporadaAlta = (fecha) => {
  const f = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  const anio = f.getFullYear();
  const mes = f.getMonth() + 1;
  const dia = f.getDate();

  // 1. Semana Morazánica (primera semana de octubre)
  if (mes === 10 && dia >= 1 && dia <= 7) return true;

  // 2. Semana de Navidad y Fin de Año
  if (mes === 12 && dia >= 20 && dia <= 31) return true;

  // 3. Semana Santa (Domingo de Ramos a Domingo de Resurrección)
  const pascua = obtenerDomingoPascua(anio);
  const inicioSemanaSanta = new Date(pascua);
  inicioSemanaSanta.setDate(pascua.getDate() - 7);

  return f >= inicioSemanaSanta && f <= pascua;
};

// Determina el porcentaje de impuesto según el servicio/categoría (18% alcohol, 15% general)
const obtenerPorcentajeImpuestoConsumo = (nombreCategoria = '', nombreServicio = '') => {
  const cat = nombreCategoria.toLowerCase();
  const srv = nombreServicio.toLowerCase();
  if (
    cat.includes('bar') ||
    srv.includes('cerveza') ||
    srv.includes('vino') ||
    srv.includes('cóctel') ||
    srv.includes('coctel') ||
    srv.includes('licor')
  ) {
    return 18.00;
  }
  return 15.00;
};

// Construye el cálculo completo de la estancia (sirve tanto para previsualizar como para emitir)
const calcularLiquidacionEstancia = async (db, idEstancia, porcentajeDescuentoAloj = 0) => {
  const [estancias] = await db.query(
    `SELECT 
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
      r.Monto_Anticipo,
      CONCAT_WS(' ', hu.Primer_Nombre, hu.Segundo_Nombre, hu.Primer_Apellido, hu.Segundo_Apellido) AS Cliente,
      COALESCE(hu.DNI, hu.Pasaporte) AS Documento
     FROM Estancias e
     INNER JOIN Habitaciones h ON e.ID_Habitacion = h.ID_Habitacion
     INNER JOIN Tipos_Habitacion t ON h.ID_Tipo_Habitacion = t.ID_Tipo_Habitacion
     INNER JOIN Reservaciones r ON e.ID_Reservacion = r.ID_Reservacion
     INNER JOIN Huespedes hu ON e.ID_Huesped = hu.ID_Huesped
     WHERE e.ID_Estancia = ?`,
    [idEstancia]
  );

  if (estancias.length === 0) return null;

  const estancia = estancias[0];
  const fechaInicio = new Date(estancia.Fecha_Entrada);
  const fechaFin = estancia.Fecha_Salida ? new Date(estancia.Fecha_Salida) : new Date();

  const msPorDia = 1000 * 60 * 60 * 24;
  const nochesCalculadas = Math.max(1, Math.ceil((fechaFin - fechaInicio) / msPorDia));

  // Sumar tarifa noche a noche evaluando temporada alta
  let subtotalAlojamiento = 0;
  let nochesAlta = 0;
  for (let i = 0; i < nochesCalculadas; i++) {
    const fechaNoche = new Date(fechaInicio);
    fechaNoche.setDate(fechaInicio.getDate() + i);
    if (esTemporadaAlta(fechaNoche)) {
      subtotalAlojamiento += Number(estancia.Tarifa_Temporada_Alta);
      nochesAlta++;
    } else {
      subtotalAlojamiento += Number(estancia.Tarifa_Base);
    }
  }

  subtotalAlojamiento = +subtotalAlojamiento.toFixed(2);
  const precioPromedioNoche = +(subtotalAlojamiento / nochesCalculadas).toFixed(2);
  const descuentoAloj = +(subtotalAlojamiento * (Number(porcentajeDescuentoAloj) / 100)).toFixed(2);
  const netoAlojamiento = +(subtotalAlojamiento - descuentoAloj).toFixed(2);
  const isvAlojamiento = +(netoAlojamiento * 0.15).toFixed(2);
  const impuestoTurismo = +(netoAlojamiento * 0.04).toFixed(2);

  // Obtener consumos pendientes de facturar (Estado = 1)
  const [consumos] = await db.query(
    `SELECT 
      c.ID_Consumo,
      c.Cantidad_Consumo,
      c.Precio_Unitario,
      c.Total_Consumo,
      s.Nombre_servicio,
      cat.Nombre_Categoria
     FROM Consumos_Huesped c
     INNER JOIN Servicios_Adicionales s ON c.ID_Servicio_Adicional = s.ID_Servicio_Adicional
     INNER JOIN Categorias_Servicios cat ON s.ID_Categoria = cat.ID_Categoria_Servicio
     WHERE c.ID_Estancia = ? AND c.Estado = 1`,
    [idEstancia]
  );

  const lineasDetalle = [
    {
      ID_Estancia: estancia.ID_Estancia,
      ID_Consumo: null,
      Tipo_Concepto: 'ALOJAMIENTO',
      Descripcion: `Alojamiento Hab. ${estancia.Numero_Habitacion} - ${estancia.Nombre_Tipo} (${nochesCalculadas} noches${nochesAlta > 0 ? `, ${nochesAlta} temp. alta` : ''})`,
      Cantidad: nochesCalculadas,
      Precio_Unitario: precioPromedioNoche,
      Subtotal: subtotalAlojamiento,
      Descuentos: descuentoAloj,
      Porcentaje_Impuesto: 15.00,
      Monto_Impuesto: isvAlojamiento,
      Total: +(netoAlojamiento + isvAlojamiento).toFixed(2)
    },
    {
      ID_Estancia: estancia.ID_Estancia,
      ID_Consumo: null,
      Tipo_Concepto: 'TURISMO',
      Descripcion: 'Impuesto Turístico 4% (IHT) sobre alojamiento',
      Cantidad: 1,
      Precio_Unitario: impuestoTurismo,
      Subtotal: impuestoTurismo,
      Descuentos: 0.00,
      Porcentaje_Impuesto: 4.00,
      Monto_Impuesto: impuestoTurismo,
      Total: impuestoTurismo
    }
  ];

  let subtotalConsumos = 0;
  let impuestosConsumos = 0;

  for (const c of consumos) {
    const sub = +Number(c.Total_Consumo).toFixed(2);
    const pct = obtenerPorcentajeImpuestoConsumo(c.Nombre_Categoria, c.Nombre_servicio);
    const imp = +(sub * (pct / 100)).toFixed(2);

    subtotalConsumos += sub;
    impuestosConsumos += imp;

    lineasDetalle.push({
      ID_Estancia: null,
      ID_Consumo: c.ID_Consumo,
      Tipo_Concepto: 'CONSUMO',
      Descripcion: c.Nombre_servicio,
      Cantidad: c.Cantidad_Consumo,
      Precio_Unitario: +Number(c.Precio_Unitario).toFixed(2),
      Subtotal: sub,
      Descuentos: 0.00,
      Porcentaje_Impuesto: pct,
      Monto_Impuesto: imp,
      Total: +(sub + imp).toFixed(2)
    });
  }

  const subtotalGeneral = +(subtotalAlojamiento + subtotalConsumos).toFixed(2);
  const descuentosGeneral = descuentoAloj;
  const importeExento = 0.00;
  const importeGravado = +(subtotalGeneral - descuentosGeneral - importeExento).toFixed(2);
  const totalImpuestos = +(isvAlojamiento + impuestoTurismo + impuestosConsumos).toFixed(2);
  const totalFactura = +(importeGravado + totalImpuestos).toFixed(2);
  const montoAnticipo = +Number(estancia.Monto_Anticipo || 0).toFixed(2);
  const saldoPagar = Math.max(0, +(totalFactura - montoAnticipo).toFixed(2));

  return {
    estancia,
    resumen: {
      Subtotal: subtotalGeneral,
      Descuentos: descuentosGeneral,
      Importe_Exento: importeExento,
      Importe_Gravado: importeGravado,
      Total_Impuestos: totalImpuestos,
      Total: totalFactura,
      Monto_Anticipo: montoAnticipo,
      Saldo_Pagar: saldoPagar
    },
    lineasDetalle,
    idsConsumos: consumos.map((c) => c.ID_Consumo)
  };
};

// GET /api/facturas/estado-cuenta/:idEstancia -> Previsualización antes de emitir factura
const obtenerEstadoCuenta = async (req, res) => {
  try {
    const { idEstancia } = req.params;
    const descuento = Number(req.query.descuento || 0);

    const liquidacion = await calcularLiquidacionEstancia(pool, idEstancia, descuento);
    if (!liquidacion) {
      return res.status(404).json({ ok: false, mensaje: 'Estancia no encontrada' });
    }

    res.json({ ok: true, datos: liquidacion });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al calcular estado de cuenta', error: error.message });
  }
};

// GET /api/facturas -> Historial de facturas emitidas
const obtenerFacturas = async (req, res) => {
  try {
    const query = `
      SELECT 
        f.*,
        CONCAT_WS(' ', hu.Primer_Nombre, hu.Primer_Apellido) AS Cliente,
        h.Numero_Habitacion,
        COALESCE((SELECT SUM(p.Monto_Total) FROM Pagos_Factura p WHERE p.ID_Factura = f.ID_Factura), 0) AS Total_Pagado
      FROM Facturas_Fiscales f
      INNER JOIN Estancias e ON f.ID_Estancia = e.ID_Estancia
      INNER JOIN Huespedes hu ON e.ID_Huesped = hu.ID_Huesped
      INNER JOIN Habitaciones h ON e.ID_Habitacion = h.ID_Habitacion
      ORDER BY f.ID_Factura DESC
    `;

    const [facturas] = await pool.query(query);
    res.json({ ok: true, datos: facturas });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener facturas', error: error.message });
  }
};

// GET /api/facturas/:id -> Encabezado + Detalles + Pagos para impresión SAR
const obtenerFacturaById = async (req, res) => {
  try {
    const { id } = req.params;
    const [facturas] = await pool.query(
      `SELECT 
        f.*,
        c.Fecha_Limite_Emision,
        c.Rango_Inicial,
        c.Rango_Final,
        c.Prefijo,
        CONCAT_WS(' ', hu.Primer_Nombre, hu.Segundo_Nombre, hu.Primer_Apellido, hu.Segundo_Apellido) AS Cliente,
        COALESCE(hu.DNI, hu.Pasaporte) AS Documento,
        h.Numero_Habitacion,
        e.Fecha_Entrada,
        e.Fecha_Salida
       FROM Facturas_Fiscales f
       INNER JOIN Correlativos_SAR c ON f.ID_Correlativo_SAR = c.ID_Correlativo_SAR
       INNER JOIN Estancias e ON f.ID_Estancia = e.ID_Estancia
       INNER JOIN Huespedes hu ON e.ID_Huesped = hu.ID_Huesped
       INNER JOIN Habitaciones h ON e.ID_Habitacion = h.ID_Habitacion
       WHERE f.ID_Factura = ?`,
      [id]
    );

    if (facturas.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Factura no encontrada' });
    }

    const [detalles] = await pool.query(
      'SELECT * FROM Detalles_Factura WHERE ID_Factura = ? ORDER BY ID_Detalle_Factura ASC',
      [id]
    );

    const [pagos] = await pool.query(
      `SELECT pf.*, dp.ID_Detalle_Pago, mp.Nombre_Metodo, dp.Monto_Pagado, dp.Monto_Recibido, dp.Cambio_Devuelto, dp.Numero_Referencia, dp.Codigo_Autorizacion
       FROM Pagos_Factura pf
       INNER JOIN Detalles_Pago_Factura dp ON pf.ID_Pago_Factura = dp.ID_Pago_Factura
       INNER JOIN Metodos_Pago mp ON dp.ID_Metodo_Pago = mp.ID_Metodo_Pago
       WHERE pf.ID_Factura = ?`,
      [id]
    );

    res.json({
      ok: true,
      datos: {
        ...facturas[0],
        detalles,
        pagos
      }
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener la factura', error: error.message });
  }
};

// POST /api/facturas -> Emite factura SAR, cierra estancia, finaliza reserva y marca habitación Sucia
const emitirFactura = async (req, res) => {
  const { ID_Estancia, RTN, Porcentaje_Descuento } = req.body;

  if (!ID_Estancia) {
    return res.status(400).json({ ok: false, mensaje: 'El ID_Estancia es obligatorio' });
  }

  const descPct = Number(Porcentaje_Descuento || 0);
  if (descPct < 0 || descPct > 100) {
    return res.status(400).json({ ok: false, mensaje: 'El porcentaje de descuento debe estar entre 0 y 100' });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Verificar que la estancia siga activa y no haya sido facturada ya
    const [yaFacturada] = await connection.query(
      'SELECT ID_Factura FROM Facturas_Fiscales WHERE ID_Estancia = ?',
      [ID_Estancia]
    );
    if (yaFacturada.length > 0) {
      await connection.rollback();
      return res.status(400).json({ ok: false, mensaje: 'Esta estancia ya tiene una factura emitida' });
    }

    const liquidacion = await calcularLiquidacionEstancia(connection, ID_Estancia, descPct);
    if (!liquidacion) {
      await connection.rollback();
      return res.status(404).json({ ok: false, mensaje: 'Estancia no encontrada' });
    }

    if (liquidacion.estancia.Fecha_Salida !== null) {
      await connection.rollback();
      return res.status(400).json({ ok: false, mensaje: 'La estancia ya fue cerrada previamente' });
    }

    // 2. Obtener y bloquear el rango SAR activo
    const [rangosSAR] = await connection.query(
      'SELECT * FROM Correlativos_SAR WHERE Estado = 1 ORDER BY ID_Correlativo_SAR DESC LIMIT 1 FOR UPDATE'
    );

    if (rangosSAR.length === 0) {
      await connection.rollback();
      return res.status(400).json({ ok: false, mensaje: 'No hay un rango SAR activo configurado en el sistema' });
    }

    const sar = rangosSAR[0];
    const hoy = new Date().toISOString().slice(0, 10);
    if (hoy > new Date(sar.Fecha_Limite_Emision).toISOString().slice(0, 10)) {
      await connection.rollback();
      return res.status(400).json({ ok: false, mensaje: 'El CAI autorizado ha superado su fecha límite de emisión' });
    }

    const siguienteCorrelativo = sar.Correlativo_Actual + 1;
    if (siguienteCorrelativo > sar.Rango_Final) {
      await connection.rollback();
      return res.status(400).json({ ok: false, mensaje: 'Se ha agotado el rango de correlativos autorizados por el SAR' });
    }

    const numeroFactura = `${sar.Prefijo}${String(siguienteCorrelativo).padStart(8, '0')}`;

    // 3. Insertar Factura Fiscal
    const { resumen, lineasDetalle, idsConsumos, estancia } = liquidacion;
    const rtnLimpio = RTN && RTN.trim() !== '' ? RTN.trim() : null;

    const [resFactura] = await connection.query(
      `INSERT INTO Facturas_Fiscales (
        ID_Estancia, ID_Correlativo_SAR, CAI, Numero_Factura, RTN,
        Subtotal, Descuentos, Importe_Exento, Importe_Gravado,
        Total_Impuestos, Total, Monto_Anticipo, Saldo_Pagar
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        ID_Estancia,
        sar.ID_Correlativo_SAR,
        sar.Codigo_CAI,
        numeroFactura,
        rtnLimpio,
        resumen.Subtotal,
        resumen.Descuentos,
        resumen.Importe_Exento,
        resumen.Importe_Gravado,
        resumen.Total_Impuestos,
        resumen.Total,
        resumen.Monto_Anticipo,
        resumen.Saldo_Pagar
      ]
    );

    const idFactura = resFactura.insertId;

    // 4. Insertar líneas en Detalles_Factura
    for (const linea of lineasDetalle) {
      await connection.query(
        `INSERT INTO Detalles_Factura (
          ID_Factura, ID_Estancia, ID_Consumo, Tipo_Concepto, Descripcion,
          Cantidad, Precio_Unitario, Subtotal, Descuentos, Porcentaje_Impuesto, Monto_Impuesto, Total
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          idFactura,
          linea.ID_Estancia,
          linea.ID_Consumo,
          linea.Tipo_Concepto,
          linea.Descripcion,
          linea.Cantidad,
          linea.Precio_Unitario,
          linea.Subtotal,
          linea.Descuentos,
          linea.Porcentaje_Impuesto,
          linea.Monto_Impuesto,
          linea.Total
        ]
      );
    }

    // 5. Actualizar correlativo SAR, marcar consumos como facturados (Estado = 2), cerrar estancia, finalizar reserva y marcar habitación Sucia
    await connection.query(
      'UPDATE Correlativos_SAR SET Correlativo_Actual = ? WHERE ID_Correlativo_SAR = ?',
      [siguienteCorrelativo, sar.ID_Correlativo_SAR]
    );

    if (idsConsumos.length > 0) {
      await connection.query(
        `UPDATE Consumos_Huesped SET Estado = 2 WHERE ID_Consumo IN (${idsConsumos.map(() => '?').join(',')})`,
        idsConsumos
      );
    }

    await connection.query(
      'UPDATE Estancias SET Fecha_Salida = NOW() WHERE ID_Estancia = ?',
      [ID_Estancia]
    );

    await connection.query(
      'UPDATE Reservaciones SET Estado = 3 WHERE ID_Reservacion = ?',
      [estancia.ID_Reservacion]
    );

    await connection.query(
      `UPDATE Habitaciones 
       SET ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Sucia')
       WHERE ID_Habitacion = ?`,
      [estancia.ID_Habitacion]
    );

    await connection.commit();

    res.status(201).json({
      ok: true,
      mensaje: 'Factura SAR emitida y check-out completado correctamente',
      datos: {
        id_factura: idFactura,
        numero_factura: numeroFactura,
        cai: sar.Codigo_CAI,
        ...resumen
      }
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ ok: false, mensaje: 'Error al emitir la factura fiscal', error: error.message });
  } finally {
    connection.release();
  }
};

// DELETE /api/facturas/:id -> Elimina factura y sus detalles si aún no tiene pagos asociados
const eliminarFactura = async (req, res) => {
  const { id } = req.params;
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [facturas] = await connection.query('SELECT ID_Factura FROM Facturas_Fiscales WHERE ID_Factura = ?', [id]);
    if (facturas.length === 0) {
      await connection.rollback();
      return res.status(404).json({ ok: false, mensaje: 'Factura no encontrada' });
    }

    const [pagos] = await connection.query('SELECT ID_Pago_Factura FROM Pagos_Factura WHERE ID_Factura = ?', [id]);
    if (pagos.length > 0) {
      await connection.rollback();
      return res.status(400).json({
        ok: false,
        mensaje: 'No se puede eliminar la factura porque ya tiene pagos registrados'
      });
    }

    await connection.query('DELETE FROM Detalles_Factura WHERE ID_Factura = ?', [id]);
    await connection.query('DELETE FROM Facturas_Fiscales WHERE ID_Factura = ?', [id]);

    await connection.commit();
    res.json({ ok: true, mensaje: 'Factura eliminada correctamente' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar la factura', error: error.message });
  } finally {
    connection.release();
  }
};

module.exports = {
  obtenerEstadoCuenta,
  obtenerFacturas,
  obtenerFacturaById,
  emitirFactura,
  eliminarFactura
};