"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const store_1 = require("../data/store");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
exports.router = (0, express_1.Router)();
exports.router.get("/", (_req, res) => {
    res.json({ restaurants: store_1.db.restaurants });
});
exports.router.get("/:id/menu", (req, res) => {
    const restaurant = store_1.db.restaurants.find(r => r.id === req.params.id);
    if (!restaurant)
        return res.status(404).json({ error: "Not found" });
    const items = store_1.db.menuItems.filter(m => m.restaurantId === restaurant.id);
    res.json({ restaurant, items });
});
const placeOrderSchema = zod_1.z.object({
    restaurantId: zod_1.z.string(),
    items: zod_1.z.array(zod_1.z.object({ itemId: zod_1.z.string(), quantity: zod_1.z.number().int().positive() })),
});
exports.router.post("/order", auth_1.requireAuth, (req, res) => {
    const parsed = placeOrderSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const { restaurantId, items } = parsed.data;
    const restaurant = store_1.db.restaurants.find(r => r.id === restaurantId);
    if (!restaurant)
        return res.status(404).json({ error: "Restaurant not found" });
    const total = items.reduce((sum, it) => sum + (store_1.db.menuItems.find(m => m.id === it.itemId)?.price || 0) * it.quantity, 0);
    const order = { id: Date.now().toString(), userId: req.user.id, items: items.map(i => ({ productId: i.itemId, quantity: i.quantity })), total, createdAt: Date.now(), kind: "food" };
    store_1.db.orders.push(order);
    res.json({ order });
});
