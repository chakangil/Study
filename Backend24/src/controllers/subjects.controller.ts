import { Request, Response } from "express";
import * as subjectsService from "../services/subjects.service";

function getParamAsString(param: string | string[] | undefined): string | undefined {
  if (Array.isArray(param)) {
    return param[0];
  }
  return param;
}

export async function getSubjects(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const subjects = await subjectsService.getSubjectsForUser(req.user.userId);
    res.status(200).json(subjects);
  } catch (error) {
    res.status(500).json({ error: "Failed to get subjects" });
  }
}

export async function getSubjectById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const subjectIdParam = getParamAsString(req.params.id);
    const subjectId = parseInt(subjectIdParam ?? "", 10);
    if (isNaN(subjectId)) {
      res.status(400).json({ error: "Invalid subject ID" });
      return;
    }

    const subject = await subjectsService.getSubjectByIdForUser(
      subjectId,
      req.user.userId
    );

    res.status(200).json(subject);
  } catch (error) {
    if (error instanceof Error && error.message === "Subject not found") {
      res.status(404).json({ error: error.message });
      return;
    }

    res.status(500).json({ error: "Failed to get subject" });
  }
}

export async function createSubject(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { subject_name, learning_goal, learning_style } = req.body;

    if (!subject_name || !learning_goal || !learning_style) {
      res.status(400).json({
        error: "subject_name, learning_goal, and learning_style are required",
      });
      return;
    }

    const subject = await subjectsService.createSubjectForUser(req.user.userId, {
      subject_name,
      learning_goal,
      learning_style,
    });

    res.status(201).json(subject);
  } catch (error) {
    console.error("createSubject error:", error);
    res.status(500).json({ error: "Failed to create subject" });
  }
}

export async function updateSubject(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const subjectIdParam = getParamAsString(req.params.id);
    const subjectId = parseInt(subjectIdParam ?? "", 10);
    if (isNaN(subjectId)) {
      res.status(400).json({ error: "Invalid subject ID" });
      return;
    }

    const { subject_name, learning_goal, learning_style } = req.body;

    if (
      subject_name === undefined &&
      learning_goal === undefined &&
      learning_style === undefined
    ) {
      res.status(400).json({
        error: "At least one of subject_name, learning_goal, learning_style is required",
      });
      return;
    }

    const subject = await subjectsService.updateSubjectForUser(
      subjectId,
      req.user.userId,
      {
        subject_name,
        learning_goal,
        learning_style,
      }
    );

    res.status(200).json(subject);
  } catch (error) {
    if (error instanceof Error && error.message === "Subject not found") {
      res.status(404).json({ error: error.message });
      return;
    }

    console.error("updateSubject error:", error);
    res.status(500).json({ error: "Failed to update subject" });
  }
}

export async function deleteSubject(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const subjectIdParam = getParamAsString(req.params.id);
    const subjectId = parseInt(subjectIdParam ?? "", 10);
    if (isNaN(subjectId)) {
      res.status(400).json({ error: "Invalid subject ID" });
      return;
    }

    await subjectsService.deleteSubjectForUser(subjectId, req.user.userId);
    res.status(204).send();
  } catch (error) {
    if (error instanceof Error && error.message === "Subject not found") {
      res.status(404).json({ error: error.message });
      return;
    }

    res.status(500).json({ error: "Failed to delete subject" });
  }
}