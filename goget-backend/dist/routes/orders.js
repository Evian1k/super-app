"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const store_1 = require("../data/store");
const auth_1 = require("../middleware/auth");
exports.router = (0, express_1.Router)();
exports.router.get("/", auth_1.requireAuth, (req, res) => {
    const orders = store_1.db.orders.filter(o => o.userId === req.user.id);
    res.json({ orders });
});
exports.router.get("/:id", auth_1.requireAuth, (req, res) => {
    const order = store_1.db.orders.find(o => o.id === req.params.id && o.userId === req.user.id);
    if (!order)
        return res.status(404).json({ error: "Not found" });
    res.json({ order });
});
