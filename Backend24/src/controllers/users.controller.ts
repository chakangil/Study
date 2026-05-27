import { Request, Response } from "express";
import * as usersService from "../services/users.service";

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const profile = await usersService.getUserProfile(req.user.userId);
    res.status(200).json(profile);
  } catch (error) {
    if (error instanceof Error && error.message === "User not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to get user profile" });
  }
}
