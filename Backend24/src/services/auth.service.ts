import bcrypt from "bcrypt";
import {
  createUser,
  findUserByEmail,
  checkEmailExists,
  CreateUserData,
} from "../repositories/users.repo";
import { generateToken } from "../utils/jwt";

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResult {
  token: string;
  user: {
    user_id: number;
    email: string;
    name: string;
  };
}

const SALT_ROUNDS = 10;

export async function register(data: RegisterData): Promise<AuthResult> {
  // Check if email already exists
  const emailExists = await checkEmailExists(data.email);
  if (emailExists) {
    throw new Error("Email already registered");
  }

  // Hash password
  const password_hash = await bcrypt.hash(data.password, SALT_ROUNDS);

  // Create user
  const userData: CreateUserData = {
    email: data.email,
    password_hash,
    name: data.name,
  };
  const user = await createUser(userData);

  // Generate token
  const token = generateToken({
    userId: user.user_id,
    email: user.email,
  });

  return {
    token,
    user: {
      user_id: user.user_id,
      email: user.email,
      name: user.name,
    },
  };
}

export async function login(data: LoginData): Promise<AuthResult> {
  // Find user by email
  const user = await findUserByEmail(data.email);
  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(data.password, user.password_hash);
  if (!isValidPassword) {
    throw new Error("Invalid email or password");
  }

  // Generate token
  const token = generateToken({
    userId: user.user_id,
    email: user.email,
  });

  return {
    token,
    user: {
      user_id: user.user_id,
      email: user.email,
      name: user.name,
    },
  };
}

export async function checkEmail(email: string): Promise<boolean> {
  return await checkEmailExists(email);
}
