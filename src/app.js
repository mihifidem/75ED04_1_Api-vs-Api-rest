// Cargamos Express para crear la app
const express = require('express');
// CORS para permitir peticiones desde frontends distintos
const cors = require('cors');
// Importamos las rutas de tareas
const tareasRoutes = require('./routes/tareas.routes');

// Creamos la aplicación Express
const app = express();

// Habilitamos CORS
app.use(cors());
// Habilitamos el parseo de JSON en el body
app.use(express.json());

// Ruta de salud / raíz
app.get('/', (req, res) => {
  res.json({ ok: true, mensaje: 'API Tareas OK' });
});

// Montamos las rutas (sin prefijo; podrías usar '/api' si quieres)
app.use('/', tareasRoutes);

// Exportamos la app para que server.js la arranque
module.exports = app;

