const pool = require('../config/db');

// Listar todos los huéspedes
const obtenerClientes = async (req, res) => {
  try {
    const query = `
      SELECT 
        h.ID_Huesped,
        h.DNI,
        h.Pasaporte,
        h.Primer_Nombre,
        h.Segundo_Nombre,
        h.Primer_Apellido,
        h.Segundo_Apellido,
        h.Telefono,
        h.Correo,
        h.FechaNacimiento,
        h.Sexo,
        p.ID_Pais,
        p.Nombre_Pais,
        p.Nacionalidad
      FROM Huespedes h
      INNER JOIN Paises p ON h.ID_Pais = p.ID_Pais
      ORDER BY h.ID_Huesped DESC
    `;

    const [huespedes] = await pool.query(query);
    res.json({ ok: true, datos: huespedes });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener los clientes', error: error.message });
  }
};

// Obtenemos un cliente por ID
const obtenerClienteById = async (req, res) => {
  try {
    const { id } = req.params;
    const [huesped] = await pool.query('SELECT * FROM Huespedes WHERE ID_Huesped = ?', [id]);
    if (huesped.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Huésped no encontrado' });
    }
    res.json({ ok: true, datos: huesped[0] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener el cliente', error: error.message });
  }
};

// Registrar un huésped presencialmente (solo tabla Huespedes)
const registrarCliente = async (req, res) => {
  const {
    ID_Pais,
    DNI,
    Pasaporte,
    Primer_Nombre,
    Segundo_Nombre,
    Primer_Apellido,
    Segundo_Apellido,
    Telefono,
    Correo,
    FechaNacimiento,
    Sexo
  } = req.body;

  if (!ID_Pais || !Primer_Nombre || !Primer_Apellido || !Telefono || !Correo || !FechaNacimiento || Sexo === undefined) {
    return res.status(400).json({ ok: false, mensaje: 'Faltan datos personales obligatorios del huésped' });
  }

  const dniLimpio = DNI && DNI.trim() !== '' ? DNI.trim() : null;
  const pasaporteLimpio = Pasaporte && Pasaporte.trim() !== '' ? Pasaporte.trim() : null;

  if (!dniLimpio && !pasaporteLimpio) {
    return res.status(400).json({ ok: false, mensaje: 'Debe ingresar DNI o Pasaporte' });
  }

  try {
    const query = `
      INSERT INTO Huespedes (
        ID_Pais, DNI, Pasaporte, Primer_Nombre, Segundo_Nombre,
        Primer_Apellido, Segundo_Apellido, Telefono, Correo, FechaNacimiento, Sexo
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [resultado] = await pool.query(query, [
      ID_Pais,
      dniLimpio,
      pasaporteLimpio,
      Primer_Nombre.trim(),
      Segundo_Nombre ? Segundo_Nombre.trim() : null,
      Primer_Apellido.trim(),
      Segundo_Apellido ? Segundo_Apellido.trim() : null,
      Telefono.trim(),
      Correo.trim(),
      FechaNacimiento,
      Sexo
    ]);

    res.status(201).json({
      ok: true,
      mensaje: 'Huésped registrado correctamente',
      id_huesped: resultado.insertId
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, mensaje: 'Ya existe un huésped con ese DNI o Pasaporte' });
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ ok: false, mensaje: 'El ID_Pais indicado no existe' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al registrar huésped', error: error.message });
  }
};

// Actualizar un huésped
const actualizarCliente = async (req, res) => {
  const { id } = req.params;
  const {
    ID_Pais,
    DNI,
    Pasaporte,
    Primer_Nombre,
    Segundo_Nombre,
    Primer_Apellido,
    Segundo_Apellido,
    Telefono,
    Correo,
    FechaNacimiento,
    Sexo
  } = req.body;

  if (!ID_Pais || !Primer_Nombre || !Primer_Apellido || !Telefono || !Correo || !FechaNacimiento || Sexo === undefined) {
    return res.status(400).json({ ok: false, mensaje: 'Faltan datos personales obligatorios del huésped' });
  }

  try {
    const [huesped] = await pool.query('SELECT ID_Huesped FROM Huespedes WHERE ID_Huesped = ?', [id]);
    if (huesped.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Huésped no encontrado' });
    }

    const dniLimpio = DNI && DNI.trim() !== '' ? DNI.trim() : null;
    const pasaporteLimpio = Pasaporte && Pasaporte.trim() !== '' ? Pasaporte.trim() : null;

    if (!dniLimpio && !pasaporteLimpio) {
      return res.status(400).json({ ok: false, mensaje: 'Debe ingresar DNI o Pasaporte' });
    }

    await pool.query(
      'UPDATE Huespedes SET ID_Pais = ?, DNI = ?, Pasaporte = ?, Primer_Nombre = ?, Segundo_Nombre = ?, Primer_Apellido = ?, Segundo_Apellido = ?, Telefono = ?, Correo = ?, FechaNacimiento = ?, Sexo = ? WHERE ID_Huesped = ?',
      [
        ID_Pais,
        dniLimpio,
        pasaporteLimpio,
        Primer_Nombre.trim(),
        Segundo_Nombre ? Segundo_Nombre.trim() : null,
        Primer_Apellido.trim(),
        Segundo_Apellido ? Segundo_Apellido.trim() : null,
        Telefono.trim(),
        Correo.trim(),
        FechaNacimiento,
        Sexo,
        id
      ]
    );

    res.json({ ok: true, mensaje: 'Huésped actualizado correctamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, mensaje: 'Ya existe un huésped con ese DNI o Pasaporte' });
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ ok: false, mensaje: 'El ID_Pais indicado no existe' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar huésped', error: error.message });
  }
};

// Eliminar un huésped
const eliminarCliente = async (req, res) => {
  try {
    const { id } = req.params;

    const [huesped] = await pool.query('SELECT ID_Huesped FROM Huespedes WHERE ID_Huesped = ?', [id]);
    if (huesped.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Huésped no encontrado' });
    }

    await pool.query('DELETE FROM Huespedes WHERE ID_Huesped = ?', [id]);

    res.json({ ok: true, mensaje: 'Huésped eliminado correctamente' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        ok: false,
        mensaje: 'No se puede eliminar el huésped porque tiene una cuenta de usuario, reservación o estancia asociada'
      });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar huésped', error: error.message });
  }
};

module.exports = {
  obtenerClientes,
  obtenerClienteById,
  registrarCliente,
  actualizarCliente,
  eliminarCliente
};