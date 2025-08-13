import { Router } from "express";
import { db } from "../data/store";
import { z } from "zod";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const router = Router();

router.get("/", (_req, res) => {
	res.json({ restaurants: db.restaurants });
});

router.get("/:id/menu", (req, res) => {
	const restaurant = db.restaurants.find(r => r.id === req.params.id);
	if (!restaurant) return res.status(404).json({ error: "Not found" });
	const items = db.menuItems.filter(m => m.restaurantId === restaurant.id);
	res.json({ restaurant, items });
});

const placeOrderSchema = z.object({
	restaurantId: z.string(),
	items: z.array(z.object({ itemId: z.string(), quantity: z.number().int().positive() })),
});

router.post("/order", requireAuth, (req: AuthRequest, res) => {
	const parsed = placeOrderSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const { restaurantId, items } = parsed.data;
	const restaurant = db.restaurants.find(r => r.id === restaurantId);
	if (!restaurant) return res.status(404).json({ error: "Restaurant not found" });
	const total = items.reduce((sum, it) => sum + (db.menuItems.find(m => m.id === it.itemId)?.price || 0) * it.quantity, 0);
	const order = { id: Date.now().toString(), userId: req.user!.id, items: items.map(i => ({ productId: i.itemId, quantity: i.quantity })), total, createdAt: Date.now(), kind: "food" as const };
	db.orders.push(order);
	res.json({ order });
});
