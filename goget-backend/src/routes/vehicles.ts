import { Router } from "express";
import { db } from "../data/store";
import { z } from "zod";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const router = Router();

router.get("/", (_req, res) => {
	res.json({ vehicles: db.vehicles });
});

router.get("/:id", (req, res) => {
	const vehicle = db.vehicles.find(v => v.id === req.params.id);
	if (!vehicle) return res.status(404).json({ error: "Not found" });
	res.json({ vehicle });
});

const testDriveSchema = z.object({ datetime: z.string() });
router.post("/:id/test-drive", requireAuth, (req: AuthRequest, res) => {
	const parsed = testDriveSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const vehicle = db.vehicles.find(v => v.id === req.params.id);
	if (!vehicle) return res.status(404).json({ error: "Not found" });
	res.json({ ok: true });
});

router.post("/:id/quote", requireAuth, (_req: AuthRequest, res) => {
	const vehicle = db.vehicles.find(v => v.id === (res.req.params as any).id);
	if (!vehicle) return res.status(404).json({ error: "Not found" });
	res.json({ estimatedPrice: vehicle.price });
});
