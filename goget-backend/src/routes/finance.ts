import { Router } from "express";
import { z } from "zod";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const router = Router();

const appSchema = z.object({ vehicleId: z.string(), income: z.number(), employmentStatus: z.string() });
router.post("/applications", requireAuth, (req: AuthRequest, res) => {
	const parsed = appSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	res.json({ ok: true, applicationId: Date.now().toString() });
});
