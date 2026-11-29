-- Rehace quiz_results para los 3 exámenes (estáticas, movimiento y general).
-- La tabla anterior guardaba un resultado por letra y nunca se usó, por eso se borra y se crea de nuevo
DROP TABLE IF EXISTS quiz_results;

-- Una fila por examen presentado
CREATE TABLE quiz_results (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  exam_type VARCHAR(10) NOT NULL CHECK (exam_type IN ('static', 'motion', 'general')),
  correct INTEGER NOT NULL CHECK (correct >= 0),   -- letras correctas
  total INTEGER NOT NULL CHECK (total > 0),        -- letras del examen
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (correct <= total)
);

-- Las consultas siempre buscan por usuario (estado de sus exámenes, borrar su progreso)
CREATE INDEX quiz_results_user_id_idx ON quiz_results (user_id);