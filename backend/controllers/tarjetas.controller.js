const pool = require('../config/db');

// Listar todas las tarjetas registradas
const obtenerTarjetas = async (req, res) => {
  try {
    const query = `
      SELECT 
        t.ID_Tarjeta,
        t.ID_Huesped,
        CONCAT_WS(' ', h.Primer_Nombre, h.Primer_Apellido) AS Huesped,
        t.Tipo_Tarjeta,
        t.Marca,
        t.Ultimos_Cuatro_Digitos,
        t.Nombre_Titular,
        t.Mes_Expiracion,
        t.Año_Expiracion,
        t.Banco_Emisor,
        t.Token_Pasarela
      FROM Tarjetas_Pago t
      LEFT JOIN Huespedes h ON t.ID_Huesped = h.ID_Huesped
      ORDER BY t.ID_Tarjeta DESC
    `;

    const [tarjetas] = await pool.query(query);
    res.json({ ok: true, datos: tarjetas });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener las tarjetas', error: error.message });
  }
};

// Listar tarjetas guardadas de un huésped específico (para el portal del cliente)
const obtenerTarjetasPorHuesped = async (req, res) => {
  try {
    const { idHuesped } = req.params;
    const [tarjetas] = await pool.query(
      `SELECT ID_Tarjeta, ID_Huesped, Tipo_Tarjeta, Marca, Ultimos_Cuatro_Digitos,
              Nombre_Titular, Mes_Expiracion, Año_Expiracion, Banco_Emisor, Token_Pasarela
       FROM Tarjetas_Pago
       WHERE ID_Huesped = ?
       ORDER BY ID_Tarjeta DESC`,
      [idHuesped]
    );
    res.json({ ok: true, datos: tarjetas });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener las tarjetas del huésped', error: error.message });
  }
};

// Obtener una tarjeta por ID
const obtenerTarjetaById = async (req, res) => {
  try {
    const { id } = req.params;
    const [tarjeta] = await pool.query('SELECT * FROM Tarjetas_Pago WHERE ID_Tarjeta = ?', [id]);

    if (tarjeta.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Tarjeta no encontrada' });
    }

    res.json({ ok: true, datos: tarjeta[0] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener la tarjeta', error: error.message });
  }
};

// Registrar una tarjeta tokenizada (puede vincularse a ID_Huesped o quedar NULL)
const registrarTarjeta = async (req, res) => {
  const {
    ID_Huesped,
    Tipo_Tarjeta,
    Marca,
    Ultimos_Cuatro_Digitos,
    Nombre_Titular,
    Mes_Expiracion,
    Año_Expiracion,
    Banco_Emisor,
    Token_Pasarela
  } = req.body;

  if (!Tipo_Tarjeta || !Ultimos_Cuatro_Digitos || !Nombre_Titular || !Mes_Expiracion || !Año_Expiracion || !Banco_Emisor || !Token_Pasarela) {
    return res.status(400).json({ ok: false, mensaje: 'Faltan datos obligatorios de la tarjeta' });
  }

  const tipoNormalizado = Tipo_Tarjeta.trim().toUpperCase();
  if (!['CREDITO', 'DEBITO'].includes(tipoNormalizado)) {
    return res.status(400).json({ ok: false, mensaje: 'Tipo_Tarjeta debe ser CREDITO o DEBITO' });
  }

  const digitos = String(Ultimos_Cuatro_Digitos).trim();
  if (digitos.length !== 4 || Number.isNaN(Number(digitos)) || digitos.includes('.')) {
    return res.status(400).json({ ok: false, mensaje: 'Ultimos_Cuatro_Digitos debe contener exactamente 4 dígitos numéricos' });
  }

  const mes = Number(Mes_Expiracion);
  const anio = Number(Año_Expiracion);
  if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
    return res.status(400).json({ ok: false, mensaje: 'Mes_Expiracion debe estar entre 1 y 12' });
  }

  const hoy = new Date();
  const anioActual = hoy.getFullYear();
  const mesActual = hoy.getMonth() + 1;
  if (!Number.isInteger(anio) || anio < anioActual || (anio === anioActual && mes < mesActual)) {
    return res.status(400).json({ ok: false, mensaje: 'La tarjeta se encuentra vencida' });
  }

  try {
    const query = `
      INSERT INTO Tarjetas_Pago (
        ID_Huesped, Tipo_Tarjeta, Marca, Ultimos_Cuatro_Digitos, Nombre_Titular,
        Mes_Expiracion, Año_Expiracion, Banco_Emisor, Token_Pasarela
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [resultado] = await pool.query(query, [
      ID_Huesped || null,
      tipoNormalizado,
      Marca && Marca.trim() !== '' ? Marca.trim() : null,
      digitos,
      Nombre_Titular.trim(),
      mes,
      anio,
      Banco_Emisor.trim(),
      Token_Pasarela.trim()
    ]);

    res.status(201).json({
      ok: true,
      mensaje: 'Tarjeta registrada correctamente',
      id_tarjeta: resultado.insertId
    });
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ ok: false, mensaje: 'El ID_Huesped indicado no existe' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al registrar la tarjeta', error: error.message });
  }
};

// Actualizar una tarjeta
const actualizarTarjeta = async (req, res) => {
  const { id } = req.params;
  const {
    ID_Huesped,
    Tipo_Tarjeta,
    Marca,
    Ultimos_Cuatro_Digitos,
    Nombre_Titular,
    Mes_Expiracion,
    Año_Expiracion,
    Banco_Emisor,
    Token_Pasarela
  } = req.body;

  if (!Tipo_Tarjeta || !Ultimos_Cuatro_Digitos || !Nombre_Titular || !Mes_Expiracion || !Año_Expiracion || !Banco_Emisor || !Token_Pasarela) {
    return res.status(400).json({ ok: false, mensaje: 'Faltan datos obligatorios de la tarjeta' });
  }

  const tipoNormalizado = Tipo_Tarjeta.trim().toUpperCase();
  if (!['CREDITO', 'DEBITO'].includes(tipoNormalizado)) {
    return res.status(400).json({ ok: false, mensaje: 'Tipo_Tarjeta debe ser CREDITO o DEBITO' });
  }

  const digitos = String(Ultimos_Cuatro_Digitos).trim();
  if (digitos.length !== 4 || Number.isNaN(Number(digitos)) || digitos.includes('.')) {
    return res.status(400).json({ ok: false, mensaje: 'Ultimos_Cuatro_Digitos debe contener exactamente 4 dígitos numéricos' });
  }

  const mes = Number(Mes_Expiracion);
  const anio = Number(Año_Expiracion);
  if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
    return res.status(400).json({ ok: false, mensaje: 'Mes_Expiracion debe estar entre 1 y 12' });
  }

  const hoy = new Date();
  const anioActual = hoy.getFullYear();
  const mesActual = hoy.getMonth() + 1;
  if (!Number.isInteger(anio) || anio < anioActual || (anio === anioActual && mes < mesActual)) {
    return res.status(400).json({ ok: false, mensaje: 'La tarjeta se encuentra vencida' });
  }

  try {
    const [existe] = await pool.query('SELECT ID_Tarjeta FROM Tarjetas_Pago WHERE ID_Tarjeta = ?', [id]);
    if (existe.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Tarjeta no encontrada' });
    }

    await pool.query(
      `UPDATE Tarjetas_Pago 
       SET ID_Huesped = ?, Tipo_Tarjeta = ?, Marca = ?, Ultimos_Cuatro_Digitos = ?, Nombre_Titular = ?, 
           Mes_Expiracion = ?, Año_Expiracion = ?, Banco_Emisor = ?, Token_Pasarela = ?
       WHERE ID_Tarjeta = ?`,
      [
        ID_Huesped || null,
        tipoNormalizado,
        Marca && Marca.trim() !== '' ? Marca.trim() : null,
        digitos,
        Nombre_Titular.trim(),
        mes,
        anio,
        Banco_Emisor.trim(),
        Token_Pasarela.trim(),
        id
      ]
    );

    res.json({ ok: true, mensaje: 'Tarjeta actualizada correctamente' });
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ ok: false, mensaje: 'El ID_Huesped indicado no existe' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar la tarjeta', error: error.message });
  }
};

// Eliminar una tarjeta
const eliminarTarjeta = async (req, res) => {
  try {
    const { id } = req.params;

    const [existe] = await pool.query('SELECT ID_Tarjeta FROM Tarjetas_Pago WHERE ID_Tarjeta = ?', [id]);
    if (existe.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Tarjeta no encontrada' });
    }

    await pool.query('DELETE FROM Tarjetas_Pago WHERE ID_Tarjeta = ?', [id]);
    res.json({ ok: true, mensaje: 'Tarjeta eliminada correctamente' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        ok: false,
        mensaje: 'No se puede eliminar la tarjeta porque ya está asociada a un pago registrado'
      });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar la tarjeta', error: error.message });
  }
};

module.exports = {
  obtenerTarjetas,
  obtenerTarjetasPorHuesped,
  obtenerTarjetaById,
  registrarTarjeta,
  actualizarTarjeta,
  eliminarTarjeta
};