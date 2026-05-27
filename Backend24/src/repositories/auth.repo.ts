import { checkEmailExists, findUserByEmail } from "./users.repo";

export async function checkEmail(email: string): Promise<boolean> {
  return await checkEmailExists(email);
}

export async function findUserByEmailForAuth(email: string) {
  return await findUserByEmail(email);
}
