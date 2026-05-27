import { findUserById } from "../repositories/users.repo";

export interface UserProfile {
  user_id: number;
  email: string;
  name: string;
  created_at: Date;
}

export async function getUserProfile(userId: number): Promise<UserProfile> {
  const user = await findUserById(userId);
  if (!user) {
    throw new Error("User not found");
  }

  return {
    user_id: user.user_id,
    email: user.email,
    name: user.name,
    created_at: user.created_at,
  };
}
