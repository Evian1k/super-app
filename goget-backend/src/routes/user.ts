import { Router } from "express";
import { db } from "../data/store";
import { requireAuth, AuthRequest } from "../middleware/auth";
import { z } from "zod";

export const router = Router();

router.get("/profile", requireAuth, (req: AuthRequest, res) => {
	const user = db.users.find(u => u.id === req.user!.id);
	if (!user) return res.status(404).json({ error: "Not found" });
	res.json({ profile: { id: user.id, name: user.name, email: user.email } });
});

const profileSchema = z.object({ name: z.string().min(2).optional() });
router.put("/profile", requireAuth, (req: AuthRequest, res) => {
	const parsed = profileSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const user = db.users.find(u => u.id === req.user!.id);
	if (!user) return res.status(404).json({ error: "Not found" });
	Object.assign(user, parsed.data);
	res.json({ profile: { id: user.id, name: user.name, email: user.email } });
});
