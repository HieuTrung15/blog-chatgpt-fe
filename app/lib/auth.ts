import type { TokenResponse, UserRole } from "./api";
import { getMe } from "./api";

export type Me = TokenResponse["user"];

export async function fetchMe(): Promise<Me | null> {
  try {
    return await getMe();
  } catch {
    return null;
  }
}

export function hasRole(user: { role: UserRole } | null, roles: UserRole[]): boolean {
  return !!user && roles.includes(user.role);
}

