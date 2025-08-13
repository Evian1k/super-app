import { Router } from "express";
import { db } from "../data/store";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const router = Router();

router.get("/", requireAuth, (req: AuthRequest, res) => {
	const orders = db.orders.filter(o => o.userId === req.user!.id);
	res.json({ orders });
});

router.get("/:id", requireAuth, (req: AuthRequest, res) => {
	const order = db.orders.find(o => o.id === req.params.id && o.userId === req.user!.id);
	if (!order) return res.status(404).json({ error: "Not found" });
	res.json({ order });
});
