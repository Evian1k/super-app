import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "../data/store";
import { signToken } from "../lib/jwt";
import { requireAuth, AuthRequest } from "../middleware/auth";
import { v4 as uuid } from "uuid";

export const router = Router();

const registerSchema = z.object({
	name: z.string().min(2),
	email: z.string().email(),
	password: z.string().min(6),
});

router.post("/register", async (req, res) => {
	const parsed = registerSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const { name, email, password } = parsed.data;
	if (db.users.find(u => u.email === email)) return res.status(409).json({ error: "Email already registered" });
	const passwordHash = await bcrypt.hash(password, 10);
	const user = { id: uuid(), name, email, passwordHash };
	db.users.push(user);
	const token = signToken({ id: user.id, email: user.email, name: user.name });
	res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(6) });

router.post("/login", async (req, res) => {
	const parsed = loginSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const { email, password } = parsed.data;
	const user = db.users.find(u => u.email === email);
	if (!user) return res.status(401).json({ error: "Invalid credentials" });
	const match = await bcrypt.compare(password, user.passwordHash);
	if (!match) return res.status(401).json({ error: "Invalid credentials" });
	const token = signToken({ id: user.id, email: user.email, name: user.name });
	res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

router.post("/logout", (_req, res) => {
	res.json({ ok: true });
});

router.get("/me", requireAuth, (req: AuthRequest, res) => {
	res.json({ user: req.user });
});
