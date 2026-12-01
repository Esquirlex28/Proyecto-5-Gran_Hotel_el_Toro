const pool = require('../config/db');

// Listar todos los acompañantes con habitación y huésped titular
const obtenerAcompanantes = async (req, res) => {
  try {
    const query = `
      SELECT 
        a.ID_Acompañante,
        a.ID_Estancia,
        h.Numero_Habitacion,
        CONCAT_WS(' ', hu.Primer_Nombre, hu.Primer_Apellido) AS Huesped_Titular,
        a.DNI,
        a.Pasaporte,
        a.Primer_Nombre,
        a.Segundo_Nombre,
        a.Primer_Apellido,
        a.Segundo_Apellido,
        a.FechaNacimiento,
        a.Sexo
      FROM Acompañantes a
      INNER JOIN Estancias e ON a.ID_Estancia = e.ID_Estancia
      INNER JOIN Habitaciones h ON e.ID_Habitacion = h.ID_Habitacion
      INNER JOIN Huespedes hu ON e.ID_Huesped = hu.ID_Huesped
      ORDER BY a.ID_Acompañante DESC
    `;

    const [acompanantes] = await pool.query(query);
    res.json({ ok: true, datos: acompanantes });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener los acompañantes', error: error.message });
  }
};

// Listar acompañantes de una estancia específica
const obtenerAcompanantesPorEstancia = async (req, res) => {
  try {
    const { idEstancia } = req.params;
    const [acompanantes] = await pool.query(
      'SELECT * FROM Acompañantes WHERE ID_Estancia = ? ORDER BY ID_Acompañante ASC',
      [idEstancia]
    );
    res.json({ ok: true, datos: acompanantes });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener los acompañantes de la estancia', error: error.message });
  }
};

// Obtener un acompañante por ID
const obtenerAcompananteById = async (req, res) => {
  try {
    const { id } = req.params;
    const [acompanante] = await pool.query('SELECT * FROM Acompañantes WHERE ID_Acompañante = ?', [id]);

    if (acompanante.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Acompañante no encontrado' });
    }

    res.json({ ok: true, datos: acompanante[0] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener el acompañante', error: error.message });
  }
};

// Registrar un acompañante en una estancia activa
const registrarAcompanante = async (req, res) => {
  const {
    ID_Estancia,
    DNI,
    Pasaporte,
    Primer_Nombre,
    Segundo_Nombre,
    Primer_Apellido,
    Segundo_Apellido,
    FechaNacimiento,
    Sexo
  } = req.body;

  if (!ID_Estancia || !Primer_Nombre || !Primer_Apellido || !FechaNacimiento || Sexo === undefined) {
    return res.status(400).json({ ok: false, mensaje: 'Faltan datos obligatorios del acompañante' });
  }

  if (![1, 2].includes(Number(Sexo))) {
    return res.status(400).json({ ok: false, mensaje: 'El campo Sexo debe ser 1 (Masculino) o 2 (Femenino)' });
  }

  const fechaNac = new Date(FechaNacimiento);
  if (Number.isNaN(fechaNac.getTime()) || fechaNac > new Date()) {
    return res.status(400).json({ ok: false, mensaje: 'La FechaNacimiento no es válida o es futura' });
  }

  try {
    // Validar que la estancia exista, esté activa y tenga cupo disponible
    const [estancias] = await pool.query(
      `SELECT e.ID_Estancia, e.Fecha_Salida, t.Capacidad_Maxima,
              (SELECT COUNT(*) FROM Acompañantes a WHERE a.ID_Estancia = e.ID_Estancia) AS Acompanantes_Actuales
       FROM Estancias e
       INNER JOIN Habitaciones h ON e.ID_Habitacion = h.ID_Habitacion
       INNER JOIN Tipos_Habitacion t ON h.ID_Tipo_Habitacion = t.ID_Tipo_Habitacion
       WHERE e.ID_Estancia = ?`,
      [ID_Estancia]
    );

    if (estancias.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'La estancia indicada no existe' });
    }

    const estancia = estancias[0];
    if (estancia.Fecha_Salida !== null) {
      return res.status(400).json({ ok: false, mensaje: 'No se pueden agregar acompañantes a una estancia ya finalizada' });
    }

    // 1 titular + acompañantes actuales + 1 nuevo
    if (1 + estancia.Acompanantes_Actuales + 1 > estancia.Capacidad_Maxima) {
      return res.status(400).json({
        ok: false,
        mensaje: `Se superaría la capacidad máxima de la habitación (${estancia.Capacidad_Maxima} personas)`
      });
    }

    const dniLimpio = DNI && DNI.trim() !== '' ? DNI.trim() : null;
    const pasaporteLimpio = Pasaporte && Pasaporte.trim() !== '' ? Pasaporte.trim() : null;

    const query = `
      INSERT INTO Acompañantes (
        ID_Estancia, DNI, Pasaporte, Primer_Nombre, Segundo_Nombre,
        Primer_Apellido, Segundo_Apellido, FechaNacimiento, Sexo
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [resultado] = await pool.query(query, [
      ID_Estancia,
      dniLimpio,
      pasaporteLimpio,
      Primer_Nombre.trim(),
      Segundo_Nombre && Segundo_Nombre.trim() !== '' ? Segundo_Nombre.trim() : null,
      Primer_Apellido.trim(),
      Segundo_Apellido && Segundo_Apellido.trim() !== '' ? Segundo_Apellido.trim() : null,
      FechaNacimiento,
      Number(Sexo)
    ]);

    res.status(201).json({
      ok: true,
      mensaje: 'Acompañante registrado correctamente',
      id_acompanante: resultado.insertId
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, mensaje: 'Ya existe un acompañante registrado con ese DNI o Pasaporte' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al registrar acompañante', error: error.message });
  }
};

// Actualizar datos de un acompañante
const actualizarAcompanante = async (req, res) => {
  const { id } = req.params;
  const {
    DNI,
    Pasaporte,
    Primer_Nombre,
    Segundo_Nombre,
    Primer_Apellido,
    Segundo_Apellido,
    FechaNacimiento,
    Sexo
  } = req.body;

  if (!Primer_Nombre || !Primer_Apellido || !FechaNacimiento || Sexo === undefined) {
    return res.status(400).json({ ok: false, mensaje: 'Faltan datos obligatorios del acompañante' });
  }

  if (![1, 2].includes(Number(Sexo))) {
    return res.status(400).json({ ok: false, mensaje: 'El campo Sexo debe ser 1 (Masculino) o 2 (Femenino)' });
  }

  const fechaNac = new Date(FechaNacimiento);
  if (Number.isNaN(fechaNac.getTime()) || fechaNac > new Date()) {
    return res.status(400).json({ ok: false, mensaje: 'La FechaNacimiento no es válida o es futura' });
  }

  try {
    const [existe] = await pool.query(
      `SELECT a.ID_Acompañante, e.Fecha_Salida
       FROM Acompañantes a
       INNER JOIN Estancias e ON a.ID_Estancia = e.ID_Estancia
       WHERE a.ID_Acompañante = ?`,
      [id]
    );

    if (existe.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Acompañante no encontrado' });
    }

    if (existe[0].Fecha_Salida !== null) {
      return res.status(400).json({ ok: false, mensaje: 'No se puede editar un acompañante de una estancia ya finalizada' });
    }

    const dniLimpio = DNI && DNI.trim() !== '' ? DNI.trim() : null;
    const pasaporteLimpio = Pasaporte && Pasaporte.trim() !== '' ? Pasaporte.trim() : null;

    await pool.query(
      `UPDATE Acompañantes 
       SET DNI = ?, Pasaporte = ?, Primer_Nombre = ?, Segundo_Nombre = ?, 
           Primer_Apellido = ?, Segundo_Apellido = ?, FechaNacimiento = ?, Sexo = ?
       WHERE ID_Acompañante = ?`,
      [
        dniLimpio,
        pasaporteLimpio,
        Primer_Nombre.trim(),
        Segundo_Nombre && Segundo_Nombre.trim() !== '' ? Segundo_Nombre.trim() : null,
        Primer_Apellido.trim(),
        Segundo_Apellido && Segundo_Apellido.trim() !== '' ? Segundo_Apellido.trim() : null,
        FechaNacimiento,
        Number(Sexo),
        id
      ]
    );

    res.json({ ok: true, mensaje: 'Acompañante actualizado correctamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, mensaje: 'Ya existe un acompañante registrado con ese DNI o Pasaporte' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar acompañante', error: error.message });
  }
};

// Eliminar un acompañante
const eliminarAcompanante = async (req, res) => {
  try {
    const { id } = req.params;

    const [existe] = await pool.query(
      `SELECT a.ID_Acompañante, e.Fecha_Salida
       FROM Acompañantes a
       INNER JOIN Estancias e ON a.ID_Estancia = e.ID_Estancia
       WHERE a.ID_Acompañante = ?`,
      [id]
    );

    if (existe.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Acompañante no encontrado' });
    }

    if (existe[0].Fecha_Salida !== null) {
      return res.status(400).json({ ok: false, mensaje: 'No se puede eliminar un acompañante de una estancia ya finalizada' });
    }

    await pool.query('DELETE FROM Acompañantes WHERE ID_Acompañante = ?', [id]);
    res.json({ ok: true, mensaje: 'Acompañante eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar acompañante', error: error.message });
  }
};

module.exports = {
  obtenerAcompanantes,
  obtenerAcompanantesPorEstancia,
  obtenerAcompananteById,
  registrarAcompanante,
  actualizarAcompanante,
  eliminarAcompanante
};