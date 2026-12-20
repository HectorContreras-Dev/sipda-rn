import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { z } from "zod";
import { pool } from "../config/db";
import { generateToken } from "../utils/jwt";
import { AuthRequest } from "../middlewares/authMiddleware";

//Schemas reutilizables para normalizar datos.....................
export const emailSchema = z.string().trim().toLowerCase().email().max(150);

export const nameSchema = z
  .string()
  .trim()
  .min(2)
  .max(100)
  .transform((value) => value.replace(/\s+/g, " "));

//Validacion de datos de registro con Zod / REGISTRO.....................
const registerSchema = z.object({
  name: nameSchema,
  last_name: nameSchema,
  email: emailSchema,
  password: z.string().min(6).max(72),
});

//Controlador para el registro de usuarios
export async function register(req: Request, res: Response) {

    //Validacion de datos
  const parseResult = registerSchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({ error: "Datos inválidos", details: parseResult.error.issues });
  }

  const { name, last_name, email, password } = parseResult.data;

  //Verificacion de correo existente
  const existingUser = await pool.query("SELECT id FROM users WHERE email = $1", [email]);

  if (existingUser.rows.length > 0) {
    return res.status(409).json({ error: "Ya existe un usuario con ese correo" });
  }

  //HASH PASSWORD
  const passwordHash = await bcrypt.hash(password, 10);

  //Insercion de usuario en la base de datos y generacion de token JWT
  let result;
  try {
    result = await pool.query(
      "INSERT INTO users (name, last_name, email, password_hash) VALUES ($1, $2, $3, $4) RETURNING id, name, last_name, email",
      [name, last_name, email, passwordHash]
    );
  } catch (error) {
    //23505 = correo duplicado (dos registros iguales al mismo tiempo)
    if (error instanceof Error && "code" in error && error.code === "23505") {
      return res.status(409).json({ error: "Ya existe un usuario con ese correo" });
    }
    //Otros errores los atrapa el middleware de errores de server.ts
    throw error;
  }

  const newUser = result.rows[0];
  const token = generateToken(newUser.id);

  res.status(201).json({ user: newUser, token });
}

//Controlador para el login de usuarios / LOGIN............................

//Validacion de datos de login con Zod
const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});

export async function login(req: Request, res: Response) {
  const parseResult = loginSchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({ error: "Datos inválidos", details: parseResult.error.issues });
  }

  const { email, password } = parseResult.data;


  //Verificacion de usuario y contraseña en la base de datos
  const result = await pool.query(
    "SELECT id, name, last_name, email, password_hash, blocked_at FROM users WHERE email = $1",
    [email]
  );

  //Verificacion de existencia de usuario y coincidencia de contraseña
  if (result.rows.length === 0) {
    return res.status(401).json({ error: "Correo o contraseña incorrectos" });
  }
  
  const user = result.rows[0];
  const passwordMatches = await bcrypt.compare(password, user.password_hash); //Comparacion de la contraseña ingresada con el hash almacenado en la base de datos

  if (!passwordMatches) {
    return res.status(401).json({ error: "Correo o contraseña incorrectos" });
  }

    //Cuenta bloqueada por un administrador
  if (user.blocked_at) {
    return res.status(403).json({ error: "Tu cuenta está bloqueada" });
  }

  //Generacion de token JWT para el usuario autenticado
  const token = generateToken(user.id);


  //Envio de respuesta con el token y los datos del usuario
  res.status(200).json({
    user: { id: user.id, name: user.name, last_name: user.last_name, email: user.email },
    token,
  });
}

//Controlador para obtener los datos del usuario autenticado / ME............

export async function me(req: AuthRequest, res: Response) {
  const result = await pool.query(
    "SELECT id, name, last_name, email, role, created_at FROM users WHERE id = $1",
    [req.userId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }

  res.status(200).json({ user: result.rows[0] });
}

//Controlador para editar nombre y apellidos / PATCH ME....................

//Reutiliza nameSchema: mismas reglas que en el registro
const updateMeSchema = z.object({
  name: nameSchema,
  last_name: nameSchema,
});

export async function updateMe(req: AuthRequest, res: Response) {
  const parseResult = updateMeSchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({ error: "Escribe tu nombre y apellidos (mínimo 2 letras cada uno)" });
  }

  const { name, last_name } = parseResult.data;

  //RETURNING regresa el usuario ya actualizado, con los mismos campos que /me
  const result = await pool.query(
    "UPDATE users SET name = $1, last_name = $2 WHERE id = $3 RETURNING id, name, last_name, email, role, created_at",
    [name, last_name, req.userId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }

  res.status(200).json({ user: result.rows[0] });
}

//Controlador para eliminar la cuenta del usuario autenticado / DELETE ME....

//Se pide la contraseña para confirmar que es el dueño de la cuenta
const deleteAccountSchema = z.object({
  password: z.string().min(1),
});

export async function deleteAccount(req: AuthRequest, res: Response) {
  const parseResult = deleteAccountSchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({ error: "Escribe tu contraseña para confirmar" });
  }

  const result = await pool.query("SELECT password_hash FROM users WHERE id = $1", [req.userId]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }

  const passwordMatches = await bcrypt.compare(parseResult.data.password, result.rows[0].password_hash);

  if (!passwordMatches) {
    return res.status(401).json({ error: "Contraseña incorrecta" });
  }

  //Transaccion: se borra todo o no se borra nada.
  //Primero los intentos y resultados (apuntan a users), luego el usuario
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM attempts WHERE user_id = $1", [req.userId]);
    await client.query("DELETE FROM quiz_results WHERE user_id = $1", [req.userId]);
    await client.query("DELETE FROM users WHERE id = $1", [req.userId]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  res.status(204).send();
}