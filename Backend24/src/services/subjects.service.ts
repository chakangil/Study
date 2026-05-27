import {
  createSubject,
  findSubjectsByUserId,
  findSubjectById,
  updateSubject,
  deleteSubject,
  CreateSubjectData,
  UpdateSubjectData,
  Subject,
} from "../repositories/subjects.repo";

export interface CreateSubjectInput {
  subject_name: string;
  learning_goal: string;
  learning_style: string;
}

export interface UpdateSubjectInput {
  subject_name?: string;
  learning_goal?: string;
  learning_style?: string;
}

export async function createSubjectForUser(
  userId: number,
  data: CreateSubjectInput
): Promise<Subject> {
  const subjectData: CreateSubjectData = {
    user_id: userId,
    subject_name: data.subject_name,
    learning_goal: data.learning_goal,
    learning_style: data.learning_style,
  };

  return await createSubject(subjectData);
}

export async function getSubjectsForUser(userId: number): Promise<Subject[]> {
  return await findSubjectsByUserId(userId);
}

export async function getSubjectByIdForUser(
  subjectId: number,
  userId: number
): Promise<Subject> {
  const subject = await findSubjectById(subjectId, userId);

  if (!subject) {
    throw new Error("Subject not found");
  }

  return subject;
}

export async function updateSubjectForUser(
  subjectId: number,
  userId: number,
  data: UpdateSubjectInput
): Promise<Subject> {
  const updateData: UpdateSubjectData = {
    subject_name: data.subject_name,
    learning_goal: data.learning_goal,
    learning_style: data.learning_style,
  };

  const subject = await updateSubject(subjectId, userId, updateData);

  if (!subject) {
    throw new Error("Subject not found");
  }

  return subject;
}

export async function deleteSubjectForUser(
  subjectId: number,
  userId: number
): Promise<void> {
  const deleted = await deleteSubject(subjectId, userId);

  if (!deleted) {
    throw new Error("Subject not found");
  }
}