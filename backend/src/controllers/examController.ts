import { Response } from "express";
import { z } from "zod";
import { pool } from "../config/db";
import { AuthRequest } from "../middlewares/authMiddleware";
import { CORRECT_TO_COMPLETE } from "./attemptController";

//Porcentaje minimo para aprobar un examen
const PASS_PERCENT = 80;
//Letras del examen general (al azar de las 28)
const GENERAL_QUESTIONS = 15;

const EXAM_TYPES = ["static", "motion", "general"] as const;
type ExamType = (typeof EXAM_TYPES)[number];

//Calcula el estado de los 3 examenes de un usuario
async function getExamStatus(userId: number) {
  //1. Letras completadas en el modo prueba, separadas en estaticas y con movimiento
  //   (las de movimiento son las que tienen video_url)
  const lettersResult = await pool.query(
    `SELECT l.id,
            l.video_url IS NOT NULL AS is_motion,
            COALESCE(COUNT(a.id) FILTER (WHERE a.is_correct), 0)::int >= $2 AS completed
     FROM letters l
     LEFT JOIN attempts a ON a.letter_id = l.id AND a.user_id = $1
     GROUP BY l.id`,
    [userId, CORRECT_TO_COMPLETE]
  );

  const staticLetters = lettersResult.rows.filter((row) => !row.is_motion);
  const motionLetters = lettersResult.rows.filter((row) => row.is_motion);
  const staticCompleted = staticLetters.filter((row) => row.completed).length;
  const motionCompleted = motionLetters.filter((row) => row.completed).length;

  //2. Mejor calificacion de cada examen (en porcentaje)
  const bestResult = await pool.query(
    `SELECT exam_type, MAX(correct * 100.0 / total) AS best
     FROM quiz_results
     WHERE user_id = $1
     GROUP BY exam_type`,
    [userId]
  );
  const best: Record<string, number> = {};
  for (const row of bestResult.rows) best[row.exam_type] = Math.round(Number(row.best));

  const passed = (type: ExamType) => (best[type] ?? 0) >= PASS_PERCENT;

  //3. Reglas de desbloqueo
  const exams = [
    {
      type: "static" as const,
      questions: staticLetters.length,
      unlocked: staticCompleted === staticLetters.length,
      requirement: { done: staticCompleted, needed: staticLetters.length },
    },
    {
      type: "motion" as const,
      questions: motionLetters.length,
      unlocked: motionCompleted === motionLetters.length,
      requirement: { done: motionCompleted, needed: motionLetters.length },
    },
    {
      type: "general" as const,
      questions: Math.min(GENERAL_QUESTIONS, lettersResult.rows.length),
      //Se abre al aprobar los otros dos (las dos estrellas pequeñas)
      unlocked: passed("static") && passed("motion"),
      requirement: { done: Number(passed("static")) + Number(passed("motion")), needed: 2 },
    },
  ];

  return exams.map((exam) => ({
    ...exam,
    passed: passed(exam.type),
    best_score: best[exam.type] ?? null,
  }));
}

//Estado de los 3 examenes / GET /api/exams
export async function listExams(req: AuthRequest, res: Response) {
  const exams = await getExamStatus(req.userId as number);
  res.status(200).json({ pass_percent: PASS_PERCENT, exams });
}

//Guardar el resultado de un examen / POST /api/exams/:type/results
const resultSchema = z.object({
  correct: z.number().int().min(0),
  total: z.number().int().positive(),
  duration_seconds: z.number().int().min(0),
});

export async function saveExamResult(req: AuthRequest, res: Response) {
  const type = req.params.type as ExamType;
  if (!EXAM_TYPES.includes(type)) {
    return res.status(404).json({ error: "Ese examen no existe" });
  }

  const parseResult = resultSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: "Datos inválidos", details: parseResult.error.issues });
  }
  const { correct, total, duration_seconds } = parseResult.data;

  //El candado tambien se revisa aqui: no basta con que el boton se vea bloqueado
  const exam = (await getExamStatus(req.userId as number)).find((item) => item.type === type)!;
  if (!exam.unlocked) {
    return res.status(403).json({ error: "Este examen todavía está bloqueado" });
  }

  //El examen debe tener el numero de letras correcto, y no mas aciertos que letras
  if (total !== exam.questions || correct > total) {
    return res.status(400).json({ error: "El resultado no corresponde a este examen" });
  }

  await pool.query(
    `INSERT INTO quiz_results (user_id, exam_type, correct, total, duration_seconds)
     VALUES ($1, $2, $3, $4, $5)`,
    [req.userId, type, correct, total, duration_seconds]
  );

  const score = Math.round((correct / total) * 100);
  res.status(201).json({ score, passed: score >= PASS_PERCENT });
}