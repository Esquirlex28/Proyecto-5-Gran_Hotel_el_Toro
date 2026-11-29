const bcrypt = require('bcryptjs');
const pool = require('../config/db');

// 1. REGISTRO DE CLIENTE + CUENTA WEB (POST /api/auth/clientes/registro)
const registroCliente = async (req, res) => {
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
    Sexo,
    Usuario,
    Password
  } = req.body;

  if (
    !ID_Pais || !Primer_Nombre || !Primer_Apellido || !Telefono ||
    !Correo || !FechaNacimiento || Sexo === undefined || !Usuario || !Password
  ) {
    return res.status(400).json({
      ok: false,
      mensaje: 'Todos los datos personales obligatorios, Usuario y Password deben completarse'
    });
  }

  const dniLimpio = DNI && DNI.trim() !== '' ? DNI.trim() : null;
  const pasaporteLimpio = Pasaporte && Pasaporte.trim() !== '' ? Pasaporte.trim() : null;

  if (!dniLimpio && !pasaporteLimpio) {
    return res.status(400).json({
      ok: false,
      mensaje: 'Debe proporcionar DNI o Pasaporte para registrarse'
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const insertHuesped = `
      INSERT INTO Huespedes (
        ID_Pais, DNI, Pasaporte, Primer_Nombre, Segundo_Nombre,
        Primer_Apellido, Segundo_Apellido, Telefono, Correo, FechaNacimiento, Sexo
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [resHuesped] = await connection.query(insertHuesped, [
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

    const idHuesped = resHuesped.insertId;

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(Password, salt);

    const insertUsuario = `
      INSERT INTO Usuarios_Huesped (ID_Huesped, Usuario, \`Contraseña_Hash\`, Estado)
      VALUES (?, ?, ?, 1)
    `;

    const [resUsuario] = await connection.query(insertUsuario, [
      idHuesped,
      Usuario.trim(),
      passwordHash
    ]);

    await connection.commit();

    res.status(201).json({
      ok: true,
      mensaje: 'Cuenta de cliente registrada exitosamente',
      datos: {
        id_huesped: idHuesped,
        id_usuario_huesped: resUsuario.insertId,
        usuario: Usuario.trim()
      }
    });
  } catch (error) {
    await connection.rollback();

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        ok: false,
        mensaje: 'El DNI, Pasaporte o nombre de Usuario ya se encuentra en uso'
      });
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        ok: false,
        mensaje: 'El ID_Pais seleccionado no existe'
      });
    }

    res.status(500).json({ ok: false, mensaje: 'Error al registrar cliente', error: error.message });
  } finally {
    connection.release();
  }
};

// 2. INICIO DE SESIÓN DE CLIENTES (POST /api/auth/clientes/login)
const loginCliente = async (req, res) => {
  const { Usuario, Password } = req.body;

  if (!Usuario || !Password) {
    return res.status(400).json({ ok: false, mensaje: 'Debe ingresar Usuario y Password' });
  }

  try {
    const query = `
      SELECT 
        u.ID_Usuario_Huesped,
        u.Usuario,
        u.\`Contraseña_Hash\` AS passwordHash,
        u.Estado,
        h.ID_Huesped,
        h.Primer_Nombre,
        h.Primer_Apellido,
        h.Correo,
        h.Telefono
      FROM Usuarios_Huesped u
      INNER JOIN Huespedes h ON u.ID_Huesped = h.ID_Huesped
      WHERE u.Usuario = ?
    `;

    const [rows] = await pool.query(query, [Usuario.trim()]);

    if (rows.length === 0) {
      return res.status(401).json({ ok: false, mensaje: 'Usuario o contraseña incorrectos' });
    }

    const cliente = rows[0];

    if (cliente.Estado !== 1) {
      return res.status(403).json({ ok: false, mensaje: 'Esta cuenta de cliente está desactivada' });
    }

    const passwordCorrecta = await bcrypt.compare(Password, cliente.passwordHash);

    if (!passwordCorrecta) {
      return res.status(401).json({ ok: false, mensaje: 'Usuario o contraseña incorrectos' });
    }

    res.json({
      ok: true,
      mensaje: `Bienvenido, ${cliente.Primer_Nombre} ${cliente.Primer_Apellido}`,
      cliente: {
        id_usuario_huesped: cliente.ID_Usuario_Huesped,
        id_huesped: cliente.ID_Huesped,
        usuario: cliente.Usuario,
        nombre_completo: `${cliente.Primer_Nombre} ${cliente.Primer_Apellido}`,
        correo: cliente.Correo,
        telefono: cliente.Telefono
      }
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al iniciar sesión', error: error.message });
  }
};

// 3. LISTAR TODOS LOS USUARIOS DE CLIENTES (GET /api/auth/clientes)
const obtenerUsuariosClientes = async (req, res) => {
  try {
    const query = `
      SELECT 
        u.ID_Usuario_Huesped,
        u.ID_Huesped,
        u.Usuario,
        u.Estado,
        h.Primer_Nombre,
        h.Primer_Apellido,
        h.Correo
      FROM Usuarios_Huesped u
      INNER JOIN Huespedes h ON u.ID_Huesped = h.ID_Huesped
      ORDER BY u.ID_Usuario_Huesped DESC
    `;

    const [usuarios] = await pool.query(query);
    res.json({ ok: true, datos: usuarios });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener usuarios de clientes', error: error.message });
  }
};

// 4. OBTENER UN USUARIO DE CLIENTE POR ID (GET /api/auth/clientes/:id)
const obtenerUsuarioClienteById = async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT 
        u.ID_Usuario_Huesped,
        u.ID_Huesped,
        u.Usuario,
        u.Estado,
        h.Primer_Nombre,
        h.Primer_Apellido,
        h.Correo
      FROM Usuarios_Huesped u
      INNER JOIN Huespedes h ON u.ID_Huesped = h.ID_Huesped
      WHERE u.ID_Usuario_Huesped = ?
    `;

    const [rows] = await pool.query(query, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario de cliente no encontrado' });
    }

    res.json({ ok: true, datos: rows[0] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener el usuario de cliente', error: error.message });
  }
};

// 5. ACTUALIZAR USUARIO DE CLIENTE (PUT /api/auth/clientes/:id)
const actualizarUsuarioCliente = async (req, res) => {
  const { id } = req.params;
  const { Usuario, Password, Estado } = req.body;

  if (!Usuario) {
    return res.status(400).json({ ok: false, mensaje: 'El campo Usuario es obligatorio' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT ID_Usuario_Huesped, Estado FROM Usuarios_Huesped WHERE ID_Usuario_Huesped = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario de cliente no encontrado' });
    }

    const estadoFinal = Estado !== undefined ? Estado : rows[0].Estado;

    // Si el usuario envía una nueva contraseña, la encriptamos y actualizamos; si no, conservamos la actual
    if (Password && Password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(Password, salt);

      await pool.query(
        'UPDATE Usuarios_Huesped SET Usuario = ?, \`Contraseña_Hash\` = ?, Estado = ? WHERE ID_Usuario_Huesped = ?',
        [Usuario.trim(), passwordHash, estadoFinal, id]
      );
    } else {
      await pool.query(
        'UPDATE Usuarios_Huesped SET Usuario = ?, Estado = ? WHERE ID_Usuario_Huesped = ?',
        [Usuario.trim(), estadoFinal, id]
      );
    }

    res.json({ ok: true, mensaje: 'Usuario de cliente actualizado correctamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, mensaje: 'Ese nombre de Usuario ya está en uso' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar usuario de cliente', error: error.message });
  }
};

// 6. ELIMINAR USUARIO DE CLIENTE (DELETE /api/auth/clientes/:id)
const eliminarUsuarioCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const [resultado] = await pool.query('DELETE FROM Usuarios_Huesped WHERE ID_Usuario_Huesped = ?', [id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario de cliente no encontrado' });
    }

    res.json({ ok: true, mensaje: 'Usuario de cliente eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar usuario de cliente', error: error.message });
  }
};

module.exports = {
  registroCliente,
  loginCliente,
  obtenerUsuariosClientes,
  obtenerUsuarioClienteById,
  actualizarUsuarioCliente,
  eliminarUsuarioCliente
};