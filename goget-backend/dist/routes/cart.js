"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const store_1 = require("../data/store");
const auth_1 = require("../middleware/auth");
exports.router = (0, express_1.Router)();
exports.router.get("/", auth_1.requireAuth, (req, res) => {
    const items = store_1.db.carts.get(req.user.id) || [];
    const enriched = items.map(i => ({ ...i, product: store_1.db.products.find(p => p.id === i.productId) }));
    const total = enriched.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);
    res.json({ items: enriched, total });
});
const addSchema = zod_1.z.object({ productId: zod_1.z.string(), quantity: zod_1.z.number().int().positive().default(1) });
exports.router.post("/add", auth_1.requireAuth, (req, res) => {
    const parsed = addSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const { productId, quantity } = parsed.data;
    const product = store_1.db.products.find(p => p.id === productId);
    if (!product)
        return res.status(404).json({ error: "Product not found" });
    const cart = store_1.db.carts.get(req.user.id) || [];
    const existing = cart.find(i => i.productId === productId);
    if (existing)
        existing.quantity += quantity;
    else
        cart.push({ productId, quantity });
    store_1.db.carts.set(req.user.id, cart);
    res.json({ ok: true });
});
const removeSchema = zod_1.z.object({ productId: zod_1.z.string() });
exports.router.post("/remove", auth_1.requireAuth, (req, res) => {
    const parsed = removeSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const { productId } = parsed.data;
    const cart = (store_1.db.carts.get(req.user.id) || []).filter(i => i.productId !== productId);
    store_1.db.carts.set(req.user.id, cart);
    res.json({ ok: true });
});
exports.router.post("/clear", auth_1.requireAuth, (req, res) => {
    store_1.db.carts.set(req.user.id, []);
    res.json({ ok: true });
});
exports.router.post("/checkout", auth_1.requireAuth, (req, res) => {
    const cart = store_1.db.carts.get(req.user.id) || [];
    if (cart.length === 0)
        return res.status(400).json({ error: "Cart is empty" });
    const total = cart.reduce((sum, i) => sum + (store_1.db.products.find(p => p.id === i.productId)?.price || 0) * i.quantity, 0);
    const order = { id: Date.now().toString(), userId: req.user.id, items: cart, total, createdAt: Date.now(), kind: "ecommerce" };
    store_1.db.orders.push(order);
    store_1.db.carts.set(req.user.id, []);
    res.json({ order });
});
