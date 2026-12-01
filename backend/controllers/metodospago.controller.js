const pool = require('../config/db');

// Listar métodos de pago (opcional: ?activos=1 para filtrar solo los habilitados en cobro)
const obtenerMetodosPago = async (req, res) => {
  try {
    const { activos } = req.query;
    let query = 'SELECT ID_Metodo_Pago, Nombre_Metodo, Codigo, Descripcion, Estado FROM Metodos_Pago';
    const params = [];

    if (activos === '1') {
      query += ' WHERE Estado = 1';
    }

    query += ' ORDER BY ID_Metodo_Pago ASC';

    const [metodos] = await pool.query(query, params);
    res.json({ ok: true, datos: metodos });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener los métodos de pago', error: error.message });
  }
};

// Obtener un método de pago por ID
const obtenerMetodoPagoById = async (req, res) => {
  try {
    const { id } = req.params;
    const [metodo] = await pool.query('SELECT * FROM Metodos_Pago WHERE ID_Metodo_Pago = ?', [id]);

    if (metodo.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Método de pago no encontrado' });
    }

    res.json({ ok: true, datos: metodo[0] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener el método de pago', error: error.message });
  }
};

// Registrar un nuevo método de pago
const registrarMetodoPago = async (req, res) => {
  const { Nombre_Metodo, Codigo, Descripcion, Estado } = req.body;

  if (!Nombre_Metodo || !Codigo) {
    return res.status(400).json({ ok: false, mensaje: 'El nombre y el código del método de pago son obligatorios' });
  }

  try {
    const query = `
      INSERT INTO Metodos_Pago (Nombre_Metodo, Codigo, Descripcion, Estado)
      VALUES (?, ?, ?, ?)
    `;

    const [resultado] = await pool.query(query, [
      Nombre_Metodo.trim(),
      Codigo.trim().toUpperCase(),
      Descripcion ? Descripcion.trim() : null,
      Estado !== undefined ? Estado : 1
    ]);

    res.status(201).json({
      ok: true,
      mensaje: 'Método de pago registrado correctamente',
      id_metodo_pago: resultado.insertId
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, mensaje: 'Ya existe un método de pago con ese código' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al registrar método de pago', error: error.message });
  }
};

// Actualizar un método de pago
const actualizarMetodoPago = async (req, res) => {
  const { id } = req.params;
  const { Nombre_Metodo, Codigo, Descripcion, Estado } = req.body;

  if (!Nombre_Metodo || !Codigo || Estado === undefined) {
    return res.status(400).json({ ok: false, mensaje: 'Nombre, código y estado son obligatorios' });
  }

  try {
    const [existe] = await pool.query('SELECT ID_Metodo_Pago FROM Metodos_Pago WHERE ID_Metodo_Pago = ?', [id]);
    if (existe.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Método de pago no encontrado' });
    }

    await pool.query(
      'UPDATE Metodos_Pago SET Nombre_Metodo = ?, Codigo = ?, Descripcion = ?, Estado = ? WHERE ID_Metodo_Pago = ?',
      [Nombre_Metodo.trim(), Codigo.trim().toUpperCase(), Descripcion ? Descripcion.trim() : null, Estado, id]
    );

    res.json({ ok: true, mensaje: 'Método de pago actualizado correctamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, mensaje: 'Ya existe otro método de pago con ese código' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar método de pago', error: error.message });
  }
};

// Eliminar un método de pago 
const eliminarMetodoPago = async (req, res) => {
    const { id } = req.params;
    try {
        const [existe] = await pool.query('SELECT ID_Metodo_Pago FROM Metodos_Pago WHERE ID_Metodo_Pago = ?', [id]);
        if (existe.length === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Método de pago no encontrado' });
        }

        await pool.query('DELETE FROM Metodos_Pago WHERE ID_Metodo_Pago = ?', [id]);

        res.json({ ok: true, mensaje: 'Método de pago eliminado correctamente' });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
          return res.status(400).json({
            ok: false,
            mensaje: 'No se puede eliminar el método de pago porque ya tiene pagos registrados'
          });
        }
        res.status(500).json({ ok: false, mensaje: 'Error al eliminar método de pago', error: error.message });
    }
};

const cambiarEstadoMetodoPago = async (req, res) => {
  const { id } = req.params;
  const { Estado } = req.body;

  if (![0, 1].includes(Number(Estado))) {
    return res.status(400).json({ ok: false, mensaje: 'El Estado debe ser 1 (Activo) o 0 (Inactivo)' });
  }

  try {
    const [resultado] = await pool.query(
      'UPDATE Metodos_Pago SET Estado = ? WHERE ID_Metodo_Pago = ?',
      [Number(Estado), id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Método de pago no encontrado' });
    }

    res.json({ ok: true, mensaje: 'Estado del método de pago actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al cambiar el estado del método de pago', error: error.message });
  }
};

module.exports = {
  obtenerMetodosPago,
  obtenerMetodoPagoById,
  registrarMetodoPago,
  actualizarMetodoPago,
  eliminarMetodoPago,
  cambiarEstadoMetodoPago
};