const bcrypt = require('bcryptjs');
const pool = require('../config/db');

// 1. REGISTRO DE CREDENCIALES PARA EMPLEADO (POST /api/auth/empleados/registro)
const registroEmpleado = async (req, res) => {
  const { ID_Empleado, Usuario, Password } = req.body;

  if (!ID_Empleado || !Usuario || !Password) {
    return res.status(400).json({
      ok: false,
      mensaje: 'Debe enviar ID_Empleado, Usuario y Password'
    });
  }

  try {
    const [empleados] = await pool.query(
      'SELECT ID_Empleado, Estado FROM Empleados WHERE ID_Empleado = ?',
      [ID_Empleado]
    );

    if (empleados.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'No existe ningún empleado con ese ID_Empleado' });
    }

    if (empleados[0].Estado !== 1) {
      return res.status(403).json({ ok: false, mensaje: 'No se puede crear usuario a un empleado inactivo' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(Password, salt);

    const query = `
      INSERT INTO Usuarios_Empleado (ID_Empleado, Usuario, \`Contraseña_Hash\`, Estado)
      VALUES (?, ?, ?, 1)
    `;

    const [resultado] = await pool.query(query, [ID_Empleado, Usuario.trim(), passwordHash]);

    res.status(201).json({
      ok: true,
      mensaje: 'Credenciales de empleado registradas correctamente',
      datos: {
        id_usuario_empleado: resultado.insertId,
        id_empleado: ID_Empleado,
        usuario: Usuario.trim()
      }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        ok: false,
        mensaje: 'Ese nombre de usuario ya existe o el empleado ya tiene una cuenta asignada'
      });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al registrar usuario de empleado', error: error.message });
  }
};

// 2. INICIO DE SESIÓN DE EMPLEADOS (POST /api/auth/empleados/login)
const loginEmpleado = async (req, res) => {
  const { Usuario, Password } = req.body;

  if (!Usuario || !Password) {
    return res.status(400).json({ ok: false, mensaje: 'Debe ingresar Usuario y Password' });
  }

  try {
    const query = `
      SELECT 
        u.ID_Usuario_Empleado,
        u.Usuario,
        u.\`Contraseña_Hash\` AS passwordHash,
        u.Estado AS estadoCuenta,
        e.ID_Empleado,
        e.Primer_Nombre,
        e.Primer_Apellido,
        e.Correo,
        e.Estado AS estadoEmpleado,
        c.ID_Cargo,
        c.Nombre_Cargo
      FROM Usuarios_Empleado u
      INNER JOIN Empleados e ON u.ID_Empleado = e.ID_Empleado
      INNER JOIN Cargos_Empleado c ON e.ID_Cargo = c.ID_Cargo
      WHERE u.Usuario = ?
    `;

    const [rows] = await pool.query(query, [Usuario.trim()]);

    if (rows.length === 0) {
      return res.status(401).json({ ok: false, mensaje: 'Usuario o contraseña incorrectos' });
    }

    const empleado = rows[0];

    if (empleado.estadoCuenta !== 1 || empleado.estadoEmpleado !== 1) {
      return res.status(403).json({ ok: false, mensaje: 'La cuenta o el empleado se encuentra inactivo' });
    }

    const passwordCorrecta = await bcrypt.compare(Password, empleado.passwordHash);

    if (!passwordCorrecta) {
      return res.status(401).json({ ok: false, mensaje: 'Usuario o contraseña incorrectos' });
    }

    res.json({
      ok: true,
      mensaje: `Bienvenido, ${empleado.Primer_Nombre} ${empleado.Primer_Apellido}`,
      empleado: {
        id_usuario_empleado: empleado.ID_Usuario_Empleado,
        id_empleado: empleado.ID_Empleado,
        usuario: empleado.Usuario,
        nombre_completo: `${empleado.Primer_Nombre} ${empleado.Primer_Apellido}`,
        correo: empleado.Correo,
        id_cargo: empleado.ID_Cargo,
        cargo: empleado.Nombre_Cargo
      }
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al iniciar sesión de empleado', error: error.message });
  }
};

// 3. LISTAR TODOS LOS USUARIOS DE EMPLEADOS (GET /api/auth/empleados)
const obtenerUsuariosEmpleados = async (req, res) => {
  try {
    const query = `
      SELECT 
        u.ID_Usuario_Empleado,
        u.ID_Empleado,
        u.Usuario,
        u.Estado,
        e.Primer_Nombre,
        e.Primer_Apellido,
        e.Correo,
        c.Nombre_Cargo
      FROM Usuarios_Empleado u
      INNER JOIN Empleados e ON u.ID_Empleado = e.ID_Empleado
      INNER JOIN Cargos_Empleado c ON e.ID_Cargo = c.ID_Cargo
      ORDER BY u.ID_Usuario_Empleado DESC
    `;

    const [usuarios] = await pool.query(query);
    res.json({ ok: true, datos: usuarios });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener usuarios de empleados', error: error.message });
  }
};

// 4. OBTENER UN USUARIO DE EMPLEADO POR ID (GET /api/auth/empleados/:id)
const obtenerUsuarioEmpleadoById = async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT 
        u.ID_Usuario_Empleado,
        u.ID_Empleado,
        u.Usuario,
        u.Estado,
        e.Primer_Nombre,
        e.Primer_Apellido,
        e.Correo,
        c.Nombre_Cargo
      FROM Usuarios_Empleado u
      INNER JOIN Empleados e ON u.ID_Empleado = e.ID_Empleado
      INNER JOIN Cargos_Empleado c ON e.ID_Cargo = c.ID_Cargo
      WHERE u.ID_Usuario_Empleado = ?
    `;

    const [rows] = await pool.query(query, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario de empleado no encontrado' });
    }

    res.json({ ok: true, datos: rows[0] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener usuario de empleado', error: error.message });
  }
};

// 5. ACTUALIZAR USUARIO DE EMPLEADO (PUT /api/auth/empleados/:id)
const actualizarUsuarioEmpleado = async (req, res) => {
  const { id } = req.params;
  const { Usuario, Password, Estado } = req.body;

  if (!Usuario) {
    return res.status(400).json({ ok: false, mensaje: 'El campo Usuario es obligatorio' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT ID_Usuario_Empleado, Estado FROM Usuarios_Empleado WHERE ID_Usuario_Empleado = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario de empleado no encontrado' });
    }

    const estadoFinal = Estado !== undefined ? Estado : rows[0].Estado;

    if (Password && Password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(Password, salt);

      await pool.query(
        'UPDATE Usuarios_Empleado SET Usuario = ?, \`Contraseña_Hash\` = ?, Estado = ? WHERE ID_Usuario_Empleado = ?',
        [Usuario.trim(), passwordHash, estadoFinal, id]
      );
    } else {
      await pool.query(
        'UPDATE Usuarios_Empleado SET Usuario = ?, Estado = ? WHERE ID_Usuario_Empleado = ?',
        [Usuario.trim(), estadoFinal, id]
      );
    }

    res.json({ ok: true, mensaje: 'Usuario de empleado actualizado correctamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, mensaje: 'Ese nombre de Usuario ya está en uso' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar usuario de empleado', error: error.message });
  }
};

// 6. ELIMINAR USUARIO DE EMPLEADO (DELETE /api/auth/empleados/:id)
const eliminarUsuarioEmpleado = async (req, res) => {
  try {
    const { id } = req.params;
    const [resultado] = await pool.query('DELETE FROM Usuarios_Empleado WHERE ID_Usuario_Empleado = ?', [id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario de empleado no encontrado' });
    }

    res.json({ ok: true, mensaje: 'Usuario de empleado eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar usuario de empleado', error: error.message });
  }
};

module.exports = {
  registroEmpleado,
  loginEmpleado,
  obtenerUsuariosEmpleados,
  obtenerUsuarioEmpleadoById,
  actualizarUsuarioEmpleado,
  eliminarUsuarioEmpleado
};