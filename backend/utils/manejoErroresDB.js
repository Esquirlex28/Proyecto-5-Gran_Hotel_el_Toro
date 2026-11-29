const errores = {
    ER_DUP_ENTRY: [409, 'Ese registro ya existe'],
    ER_NO_REFERENCED_ROW_2: [400, 'Un dato relacionado no existe'],
    ER_ROW_IS_REFERENCED_2: [409, 'No se puede eliminar: otros registros dependen de este registro'],
    ER_BAD_NULL_ERROR: [400, 'Falta un campo obligatorio'],
    ER_NO_DEFAULT_FOR_FIELD: [400, 'Falta un campo obligatorio'],
    ER_DATA_TOO_LONG: [400, 'Un texto es demasiado largo'],
    ER_TRUNCATED_WRONG_VALUE_FOR_FIELD: [400, 'Un dato tiene formato inválido'],
    ER_TRUNCATED_WRONG_VALUE: [400, 'Un dato tiene formato inválido'],
    WARN_DATA_TRUNCATED: [400, 'Un valor no es válido'],
    ER_WARN_DATA_OUT_OF_RANGE: [400, 'Un número está fuera de rango'],
    ER_CHECK_CONSTRAINT_VIOLATED: [400, 'Un valor no cumple las reglas'],
};

const manejoErroresDB = (res, error) => {
    console.error(error);
    const [estado, mensaje] = errores[error.code] || [500, 'Error interno del servidor'];
    res.status(estado).json({ ok: false, mensaje });
};

module.exports = manejoErroresDB;