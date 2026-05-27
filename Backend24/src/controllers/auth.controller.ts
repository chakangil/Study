import { Request, Response } from "express";
import * as authService from "../services/auth.service";

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ error: "Email, password, and name are required" });
      return;
    }

    const result = await authService.register({ email, password, name });
    res.status(201).json(result);
  } catch (error) {
    console.error("REGISTER ERROR (real):", error);
    if (error instanceof Error) {
      console.error("message:", error.message);
      console.error("stack:", error.stack);
  
      if (error.message === "Email already registered") {
        res.status(409).json({ error: error.message });
        return;
      }
    }
  
    res.status(500).json({
      error: "Failed to register user",
      detail: error instanceof Error ? error.message : String(error),
    });
  }
}  
  

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const result = await authService.login({ email, password });
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "Invalid email or password") {
        res.status(401).json({ error: error.message });
        return;
      }
    }
    res.status(500).json({ error: "Failed to login" });
  }
}

export async function checkEmail(req: Request, res: Response): Promise<void> {
  try {
    const { email } = req.query;

    if (!email || typeof email !== "string") {
      res.status(400).json({ error: "Email query parameter is required" });
      return;
    }

    const exists = await authService.checkEmail(email);
    res.status(200).json({ exists });
  } catch (error) {
    res.status(500).json({ error: "Failed to check email" });
  }
}
