-- Crea la tabla si no existe (con validación de longitud mínima)
CREATE TABLE IF NOT EXISTS tareas (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL CHECK (char_length(titulo) >= 3),
  completada BOOLEAN NOT NULL DEFAULT FALSE,
  creada_en TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Datos de ejemplo
INSERT INTO tareas (titulo, completada) VALUES
('Aprender SQL', false),
('Estudiar ML', true);
