// Cargamos variables de entorno desde .env antes que nada
require('dotenv').config();
// Importamos la app express ya configurada
const app = require('./app');

// Leemos el puerto desde .env (o 3000 por defecto)
const PORT = process.env.PORT || 3000;

// Iniciamos el servidor HTTP
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

