import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.SESSION_SECRET || "supersecret-dev-key";

export function signToken(payload: { id: number; isAdmin: boolean }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "30d" });
}

export function verifyToken(token: string): { id: number; isAdmin: boolean } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { id: number; isAdmin: boolean };
  } catch {
    return null;
  }
}
