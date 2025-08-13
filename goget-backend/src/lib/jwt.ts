import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

export function signToken(payload: object, expiresIn = "7d") {
	return (jwt as any).sign(payload as any, JWT_SECRET, { expiresIn });
}

export function verifyToken<T = any>(token: string): T | null {
	try {
		return (jwt as any).verify(token, JWT_SECRET) as T;
	} catch {
		return null;
	}
}
