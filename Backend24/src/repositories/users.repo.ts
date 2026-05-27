import { pool } from "../config/db";

export interface User {
  user_id: number;
  email: string;
  password_hash: string;
  name: string;
  created_at: Date;
}

export interface CreateUserData {
  email: string;
  password_hash: string;
  name: string;
}

export async function createUser(data: CreateUserData): Promise<User> {
  const result = await pool.query<User>(
    `INSERT INTO users (email, password_hash, name)
     VALUES ($1, $2, $3)
     RETURNING user_id, email, password_hash, name, created_at`,
    [data.email, data.password_hash, data.name]
  );
  return result.rows[0];
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const result = await pool.query<User>(
    `SELECT user_id, email, password_hash, name, created_at
     FROM users
     WHERE email = $1`,
    [email]
  );
  return result.rows[0] || null;
}

export async function findUserById(userId: number): Promise<User | null> {
  const result = await pool.query<User>(
    `SELECT user_id, email, password_hash, name, created_at
     FROM users
     WHERE user_id = $1`,
    [userId]
  );
  return result.rows[0] || null;
}

export async function checkEmailExists(email: string): Promise<boolean> {
  const result = await pool.query(
    `SELECT 1 FROM users WHERE email = $1 LIMIT 1`,
    [email]
  );
  return result.rows.length > 0;
}
