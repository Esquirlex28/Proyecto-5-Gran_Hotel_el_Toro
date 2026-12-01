const pool = require('../config/db');

// Listar todos los pagos registrados
const obtenerPagos = async (req, res) => {
  try {
    const query = `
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
      INNER JOIN Huespedes h ON p.ID_Huesped = h.ID_Huesped
      ORDER BY p.ID_Pago_Factura DESC
    `;

    const [pagos] = await pool.query(query);
    res.json({ ok: true, datos: pagos });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener pagos', error: error.message });
  }
};

// Obtener historial de pagos y saldo pendiente de una factura (descontando anticipo)
const obtenerPagosPorFactura = async (req, res) => {
  try {
    const { idFactura } = req.params;

    const [facturas] = await pool.query(
      'SELECT ID_Factura, Numero_Factura, Total, Monto_Anticipo, Saldo_Pagar FROM Facturas_Fiscales WHERE ID_Factura = ?',
      [idFactura]
    );

    if (facturas.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Factura no encontrada' });
    }

    const [pagos] = await pool.query(
      'SELECT * FROM Pagos_Factura WHERE ID_Factura = ? ORDER BY Fecha_Pago ASC',
      [idFactura]
    );

    for (const pago of pagos) {
      const [detalles] = await pool.query(
        `SELECT dp.*, mp.Nombre_Metodo, mp.Codigo AS Codigo_Metodo, tp.Marca, tp.Ultimos_Cuatro_Digitos
         FROM Detalles_Pago_Factura dp
         INNER JOIN Metodos_Pago mp ON dp.ID_Metodo_Pago = mp.ID_Metodo_Pago
         LEFT JOIN Tarjetas_Pago tp ON dp.ID_Tarjeta = tp.ID_Tarjeta
         WHERE dp.ID_Pago_Factura = ?`,
        [pago.ID_Pago_Factura]
      );
      pago.detalles = detalles;
    }

    const factura = facturas[0];
    const totalPagado = +pagos.reduce((acc, p) => acc + Number(p.Monto_Total), 0).toFixed(2);
    const saldoPendiente = Math.max(0, +(Number(factura.Saldo_Pagar) - totalPagado).toFixed(2));

    res.json({
      ok: true,
      datos: {
        ...factura,
        Total_Pagado: totalPagado,
        Saldo_Pendiente: saldoPendiente,
        pagos
      }
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener pagos de la factura', error: error.message });
  }
};

// Registra un pago simple o mixto contra el Saldo_Pagar de la factura
const registrarPago = async (req, res) => {
  const { ID_Factura, ID_Huesped, detalles } = req.body;

  if (!ID_Factura || !ID_Huesped || !Array.isArray(detalles) || detalles.length === 0) {
    return res.status(400).json({
      ok: false,
      mensaje: 'ID_Factura, ID_Huesped y al menos un detalle de pago son obligatorios'
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Verificar factura y calcular saldo pendiente real (después del anticipo)
    const [facturas] = await connection.query(
      'SELECT ID_Factura, Saldo_Pagar FROM Facturas_Fiscales WHERE ID_Factura = ? FOR UPDATE',
      [ID_Factura]
    );

    if (facturas.length === 0) {
      await connection.rollback();
      return res.status(404).json({ ok: false, mensaje: 'La factura indicada no existe' });
    }

    const [abonadoRows] = await connection.query(
      'SELECT COALESCE(SUM(Monto_Total), 0) AS Pagado FROM Pagos_Factura WHERE ID_Factura = ?',
      [ID_Factura]
    );

    const saldoPagar = Number(facturas[0].Saldo_Pagar);
    const yaPagado = Number(abonadoRows[0].Pagado);
    const saldoPendiente = +(saldoPagar - yaPagado).toFixed(2);

    if (saldoPendiente <= 0) {
      await connection.rollback();
      return res.status(400).json({ ok: false, mensaje: 'Esta factura ya se encuentra pagada en su totalidad' });
    }

    // 2. Validar líneas de pago y sumar monto total
    let montoTotalPago = 0;
    const detallesProcesados = [];

    for (const item of detalles) {
      const monto = Number(item.Monto_Pagado);
      if (!item.ID_Metodo_Pago || Number.isNaN(monto) || monto <= 0) {
        await connection.rollback();
        return res.status(400).json({ ok: false, mensaje: 'Cada detalle debe tener ID_Metodo_Pago y Monto_Pagado > 0' });
      }

      let cambioDevuelto = null;
      let montoRecibido = item.Monto_Recibido !== undefined && item.Monto_Recibido !== null ? Number(item.Monto_Recibido) : null;

      if (montoRecibido !== null) {
        if (montoRecibido < monto) {
          await connection.rollback();
          return res.status(400).json({ ok: false, mensaje: 'El Monto_Recibido en efectivo no puede ser menor al Monto_Pagado' });
        }
        cambioDevuelto = +(montoRecibido - monto).toFixed(2);
      }

      // Si viene tarjeta, validar que exista y no esté vencida
      if (item.ID_Tarjeta) {
        const [tarjetas] = await connection.query(
          'SELECT Mes_Expiracion, Año_Expiracion FROM Tarjetas_Pago WHERE ID_Tarjeta = ?',
          [item.ID_Tarjeta]
        );
        if (tarjetas.length === 0) {
          await connection.rollback();
          return res.status(400).json({ ok: false, mensaje: `La tarjeta ID ${item.ID_Tarjeta} no existe` });
        }
        const hoy = new Date();
        const t = tarjetas[0];
        if (t.Año_Expiracion < hoy.getFullYear() || (t.Año_Expiracion === hoy.getFullYear() && t.Mes_Expiracion < hoy.getMonth() + 1)) {
          await connection.rollback();
          return res.status(400).json({ ok: false, mensaje: 'No se puede procesar el pago con una tarjeta vencida' });
        }
      }

      montoTotalPago = +(montoTotalPago + monto).toFixed(2);
      detallesProcesados.push({
        ID_Metodo_Pago: item.ID_Metodo_Pago,
        Monto_Pagado: monto,
        Monto_Recibido: montoRecibido,
        Cambio_Devuelto: cambioDevuelto,
        Numero_Referencia: item.Numero_Referencia?.trim() || null,
        Banco: item.Banco?.trim() || null,
        Cuenta_Origen: item.Cuenta_Origen?.trim() || null,
        Numero_Cheque: item.Numero_Cheque?.trim() || null,
        Fecha_Referencia: item.Fecha_Referencia || null,
        ID_Tarjeta: item.ID_Tarjeta || null,
        Codigo_Autorizacion: item.Codigo_Autorizacion?.trim() || null,
        Observaciones: item.Observaciones?.trim() || null
      });
    }

    if (montoTotalPago > saldoPendiente + 0.01) {
      await connection.rollback();
      return res.status(400).json({
        ok: false,
        mensaje: `El monto a pagar (${montoTotalPago}) excede el saldo pendiente de la factura (${saldoPendiente})`
      });
    }

    // 3. Insertar encabezado en Pagos_Factura y detalles en Detalles_Pago_Factura
    const [resPago] = await connection.query(
      'INSERT INTO Pagos_Factura (ID_Factura, ID_Huesped, Monto_Total) VALUES (?, ?, ?)',
      [ID_Factura, ID_Huesped, montoTotalPago]
    );

    const idPagoFactura = resPago.insertId;

    for (const d of detallesProcesados) {
      await connection.query(
        `INSERT INTO Detalles_Pago_Factura (
          ID_Pago_Factura, ID_Metodo_Pago, Monto_Pagado, Monto_Recibido, Cambio_Devuelto,
          Numero_Referencia, Banco, Cuenta_Origen, Numero_Cheque, Fecha_Referencia,
          ID_Tarjeta, Codigo_Autorizacion, Observaciones
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          idPagoFactura,
          d.ID_Metodo_Pago,
          d.Monto_Pagado,
          d.Monto_Recibido,
          d.Cambio_Devuelto,
          d.Numero_Referencia,
          d.Banco,
          d.Cuenta_Origen,
          d.Numero_Cheque,
          d.Fecha_Referencia,
          d.ID_Tarjeta,
          d.Codigo_Autorizacion,
          d.Observaciones
        ]
      );
    }

    await connection.commit();

    res.status(201).json({
      ok: true,
      mensaje: 'Pago registrado correctamente',
      datos: {
        id_pago_factura: idPagoFactura,
        monto_pagado: montoTotalPago,
        saldo_restante: Math.max(0, +(saldoPendiente - montoTotalPago).toFixed(2))
      }
    });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ ok: false, mensaje: 'Huésped o método de pago no válido' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al registrar el pago', error: error.message });
  } finally {
    connection.release();
  }
};

// Elimina un pago y sus detalles
const eliminarPago = async (req, res) => {
  const { id } = req.params;
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existe] = await connection.query('SELECT ID_Pago_Factura FROM Pagos_Factura WHERE ID_Pago_Factura = ?', [id]);
    if (existe.length === 0) {
      await connection.rollback();
      return res.status(404).json({ ok: false, mensaje: 'Pago no encontrado' });
    }

    await connection.query('DELETE FROM Detalles_Pago_Factura WHERE ID_Pago_Factura = ?', [id]);
    await connection.query('DELETE FROM Pagos_Factura WHERE ID_Pago_Factura = ?', [id]);

    await connection.commit();
    res.json({ ok: true, mensaje: 'Pago eliminado correctamente' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar el pago', error: error.message });
  } finally {
    connection.release();
  }
};

module.exports = {
  obtenerPagos,
  obtenerPagosPorFactura,
  registrarPago,
  eliminarPago
};