import { Router } from "express";
import { z } from "zod";
import { db } from "../data/store";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const router = Router();

router.get("/", requireAuth, (req: AuthRequest, res) => {
	const items = db.carts.get(req.user!.id) || [];
	const enriched = items.map(i => ({ ...i, product: db.products.find(p => p.id === i.productId) }));
	const total = enriched.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);
	res.json({ items: enriched, total });
});

const addSchema = z.object({ productId: z.string(), quantity: z.number().int().positive().default(1) });
router.post("/add", requireAuth, (req: AuthRequest, res) => {
	const parsed = addSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const { productId, quantity } = parsed.data;
	const product = db.products.find(p => p.id === productId);
	if (!product) return res.status(404).json({ error: "Product not found" });
	const cart = db.carts.get(req.user!.id) || [];
	const existing = cart.find(i => i.productId === productId);
	if (existing) existing.quantity += quantity; else cart.push({ productId, quantity });
	db.carts.set(req.user!.id, cart);
	res.json({ ok: true });
});

const removeSchema = z.object({ productId: z.string() });
router.post("/remove", requireAuth, (req: AuthRequest, res) => {
	const parsed = removeSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const { productId } = parsed.data;
	const cart = (db.carts.get(req.user!.id) || []).filter(i => i.productId !== productId);
	db.carts.set(req.user!.id, cart);
	res.json({ ok: true });
});

router.post("/clear", requireAuth, (req: AuthRequest, res) => {
	db.carts.set(req.user!.id, []);
	res.json({ ok: true });
});

router.post("/checkout", requireAuth, (req: AuthRequest, res) => {
	const cart = db.carts.get(req.user!.id) || [];
	if (cart.length === 0) return res.status(400).json({ error: "Cart is empty" });
	const total = cart.reduce((sum, i) => sum + (db.products.find(p => p.id === i.productId)?.price || 0) * i.quantity, 0);
	const order = { id: Date.now().toString(), userId: req.user!.id, items: cart, total, createdAt: Date.now(), kind: "ecommerce" as const };
	db.orders.push(order);
	db.carts.set(req.user!.id, []);
	res.json({ order });
});
