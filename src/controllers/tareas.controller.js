// Importamos el pool de conexiones
const pool = require('../db');

// Handler: GET /tareas -> lista todas las tareas
exports.obtenerTareas = async (req, res) => {
  try {
    // Consultamos todas las tareas, ordenadas por id ascendente
    const result = await pool.query('SELECT * FROM tareas ORDER BY id ASC');
    // Devolvemos las filas como JSON
    res.json(result.rows);
  } catch (err) {
    // En caso de error, 500 con mensaje
    res.status(500).json({ error: err.message });
  }
};

// Handler: GET /tarea/:id -> detalle por id
exports.obtenerTareaPorId = async (req, res) => {
  try {
    // Extraemos el id de los parámetros de ruta
    const { id } = req.params;
    // Usamos consulta parametrizada para evitar SQL Injection
    const result = await pool.query('SELECT * FROM tareas WHERE id = $1', [id]);
    // Si no hay filas, 404
    if (result.rows.length === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
    // Si existe, respondemos la primera (única) fila
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Handler: POST /tareas -> crear nueva tarea
exports.crearTarea = async (req, res) => {
  try {
    // Leemos el título del body JSON
    let { titulo } = req.body;

    // Validación: mínimo 3 caracteres
    if (!titulo || titulo.trim().length < 3) {
      return res.status(400).json({ error: 'El título debe tener al menos 3 caracteres' });
    }

    // Insertamos y pedimos que nos devuelva la fila insertada (RETURNING *)
    const result = await pool.query(
      'INSERT INTO tareas (titulo) VALUES ($1) RETURNING *',
      [titulo.trim()]
    );

    // Respuesta 201 Created con la nueva tarea
    res.status(201).json(result.rows[0]);
  } catch (err) {
    // Si rompe la restricción CHECK, pg también lanzará error (400 apropiado sería ideal)
    res.status(500).json({ error: err.message });
  }
};

// Handler: PUT /tareas/:id -> actualizar título/completada
exports.actualizarTarea = async (req, res) => {
  try {
    // Leemos id de ruta y campos del body
    const { id } = req.params;
    const { titulo, completada } = req.body;

    // Primero comprobamos que existe
    const found = await pool.query('SELECT * FROM tareas WHERE id = $1', [id]);
    if (found.rows.length === 0) return res.status(404).json({ error: 'Tarea no encontrada' });

    // Tomamos valores actuales por defecto
    const actual = found.rows[0];

    // Si viene título, validamos longitud mínima
    const nuevoTitulo = titulo !== undefined ? String(titulo).trim() : actual.titulo;
    if (nuevoTitulo.length < 3) {
      return res.status(400).json({ error: 'El título debe tener al menos 3 caracteres' });
    }

    // Si viene completada, lo usamos, si no, dejamos el actual
    const nuevoEstado = (completada !== undefined) ? Boolean(completada) : actual.completada;

    // Actualizamos con consulta parametrizada y devolvemos la fila final
    const updated = await pool.query(
      'UPDATE tareas SET titulo = $1, completada = $2 WHERE id = $3 RETURNING *',
      [nuevoTitulo, nuevoEstado, id]
    );

    res.json(updated.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Handler: DELETE /tareas/:id -> elimina por id
exports.eliminarTarea = async (req, res) => {
  try {
    const { id } = req.params;
    // Borramos y devolvemos lo borrado para confirmar
    const result = await pool.query(
      'DELETE FROM tareas WHERE id = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Handler: GET /tareas/completadas -> solo las completadas
exports.obtenerCompletadas = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tareas WHERE completada = true ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Handler: GET /tareas/contador -> totales, completadas, pendientes
exports.contador = async (req, res) => {
  try {
    const total = await pool.query('SELECT COUNT(*)::int AS c FROM tareas');
    const comp = await pool.query('SELECT COUNT(*)::int AS c FROM tareas WHERE completada = true');
    const t = total.rows[0].c;
    const done = comp.rows[0].c;
    const pending = t - done;
    res.json({ total: t, completadas: done, pendientes: pending });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Handler: GET /tareas/buscar/:palabra -> búsqueda case-insensitive
exports.buscar = async (req, res) => {
  try {
    const { palabra } = req.params;
    const result = await pool.query(
      'SELECT * FROM tareas WHERE titulo ILIKE $1 ORDER BY id ASC',
      [`%${palabra}%`]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Handler: GET /tareas/ordenadas?orden=asc|desc -> orden por título
exports.ordenadas = async (req, res) => {
  try {
    // Normalizamos el query param a ASC/DESC válidos
    const raw = (req.query.orden || 'asc').toString().toUpperCase();
    const orden = raw === 'DESC' ? 'DESC' : 'ASC';
    // OJO: Interpolamos solo ASC/DESC ya saneado (no parámetros)
    const result = await pool.query(`SELECT * FROM tareas ORDER BY titulo ${orden}`);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Handler: PUT /tareas/completar-todas -> marcar todas como true
exports.completarTodas = async (req, res) => {
  try {
    await pool.query('UPDATE tareas SET completada = true');
    const result = await pool.query('SELECT * FROM tareas ORDER BY id ASC');
    res.json({ mensaje: 'Todas completadas', tareas: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Handler: DELETE /tareas/completadas -> eliminar todas las true
exports.eliminarCompletadas = async (req, res) => {
  try {
    const deleted = await pool.query('DELETE FROM tareas WHERE completada = true RETURNING *');
    res.json({ eliminadas: deleted.rows.length, tareasEliminadas: deleted.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

