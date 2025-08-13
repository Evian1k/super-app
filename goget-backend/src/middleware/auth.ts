import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../lib/jwt";

export interface AuthRequest extends Request {
	user?: { id: string; email: string; name: string };
}

export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction) {
	const header = req.headers["authorization"] || "";
	const token = header.startsWith("Bearer ") ? header.slice(7) : undefined;
	if (token) {
		const payload = verifyToken<{ id: string; email: string; name: string }>(token);
		if (payload) req.user = payload;
	}
	next();
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
	const header = req.headers["authorization"] || "";
	const token = header.startsWith("Bearer ") ? header.slice(7) : undefined;
	if (!token) return res.status(401).json({ error: "Unauthorized" });
	const payload = verifyToken<{ id: string; email: string; name: string }>(token || "");
	if (!payload) return res.status(401).json({ error: "Invalid token" });
	req.user = payload;
	next();
}
