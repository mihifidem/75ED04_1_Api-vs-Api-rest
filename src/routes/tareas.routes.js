// Importamos Router para separar rutas
const { Router } = require('express');
// Importamos todos los handlers del controlador
const ctrl = require('../controllers/tareas.controller');

// Creamos una instancia de router
const router = Router();

/* CRUD base */
router.get('/tareas', ctrl.obtenerTareas);           // Listar todas
router.get('/tarea/:id', ctrl.obtenerTareaPorId);    // Obtener una
router.post('/tareas', ctrl.crearTarea);             // Crear
router.put('/tareas/:id', ctrl.actualizarTarea);     // Actualizar
router.delete('/tareas/:id', ctrl.eliminarTarea);    // Eliminar

/* Funcionalidades extra (ejercicios) */
router.get('/tareas/completadas', ctrl.obtenerCompletadas);
router.get('/tareas/contador', ctrl.contador);
router.get('/tareas/buscar/:palabra', ctrl.buscar);
router.get('/tareas/ordenadas', ctrl.ordenadas);
router.put('/tareas/completar-todas', ctrl.completarTodas);
router.delete('/tareas/completadas', ctrl.eliminarCompletadas);

// Exportamos el router para montarlo en app.js
module.exports = router;
