const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensaje: 'API del Gran Hotel El Toro activa' });
});

// --- REGISTRO DE RUTAS DE LA API ---
// Cada línea une un prefijo de URL con su archivo en /routes
app.use('/api/paises', require('./routes/paises.routes'));
app.use('/api/clientes', require('./routes/clientes.routes'));
app.use('/api/cargos', require('./routes/cargos.routes'));
app.use('/api/empleados', require('./routes/empleados.routes'));
app.use('/api/auth/clientes', require('./routes/auth.clientes.routes'));
app.use('/api/auth/empleados', require('./routes/auth.empleados.routes'));
app.use('/api/habitaciones', require('./routes/habitaciones.routes'));
app.use('/api/tiposhabitaciones', require('./routes/tiposhabitaciones.routes'));
app.use('/api/pisos', require('./routes/pisos.routes'));
app.use('/api/estadoshabitacion', require('./routes/estadoshabitacion.routes'));
app.use('/api/comodidades', require('./routes/comodidades.routes'));
app.use('/api/tipohabitacioncomodidades', require('./routes/tipohabitacioncomodidades.routes'));
app.use('/api/reservaciones', require('./routes/reservaciones.routes'));
app.use('/api/metodospago', require('./routes/metodospago.routes'));
app.use('/api/estancias', require('./routes/estancias.routes'));
app.use('/api/acompanantes', require('./routes/acompanantes.routes'));
app.use('/api/categoriasservicios', require('./routes/categoriasservicios.routes'));
app.use('/api/serviciosadicionales', require('./routes/serviciosadicionales.routes'));
app.use('/api/reservacionservicios', require('./routes/reservacionservicios.routes'));
app.use('/api/consumos', require('./routes/consumos.routes'));
app.use('/api/facturas', require('./routes/facturas.routes'));
app.use('/api/tarjetas', require('./routes/tarjetas.routes'));
app.use('/api/correlativossar', require('./routes/correlativossar.routes'));
app.use('/api/pagos', require('./routes/pagos.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));
app.use('/api/temporadasalta', require('./routes/temporadasalta.routes'));

// --- ENCENDIDO DEL SERVIDOR ---
app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});