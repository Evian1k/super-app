import { Router } from "express";
import { db } from "../data/store";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const router = Router();

router.get("/", requireAuth, (req: AuthRequest, res) => {
	const items = db.bookings.filter(b => b.userId === req.user!.id);
	res.json({ bookings: items });
});

router.get("/:id", requireAuth, (req: AuthRequest, res) => {
	const b = db.bookings.find(x => x.id === req.params.id && x.userId === req.user!.id);
	if (!b) return res.status(404).json({ error: "Not found" });
	res.json({ booking: b });
});
