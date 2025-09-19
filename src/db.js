// Importamos Pool para conexiones a PostgreSQL
const { Pool } = require('pg');

// Cargamos variables de entorno con require('dotenv').config() en server.js
// Aquí solo las leemos desde process.env
const {
  DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASS
} = process.env;

// Creamos un pool de conexiones a la BD
const pool = new Pool({
  host: DB_HOST,        // Host al que nos conectamos (localhost -> porque la BD está en Docker expuesta)
  port: DB_PORT,        // Puerto publicado por el contenedor (5432)
  database: DB_NAME,    // Nombre de la base
  user: DB_USER,        // Usuario
  password: DB_PASS,    // Password
  max: 10,              // Máximo de conexiones simultáneas (opcional)
  idleTimeoutMillis: 30000 // Cierra conexiones inactivas tras 30s (opcional)
});

// Exportamos el pool para usarlo en los controladores
module.exports = pool;

