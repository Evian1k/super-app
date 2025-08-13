"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const store_1 = require("../data/store");
const auth_1 = require("../middleware/auth");
exports.router = (0, express_1.Router)();
exports.router.get("/", auth_1.requireAuth, (req, res) => {
    const items = store_1.db.bookings.filter(b => b.userId === req.user.id);
    res.json({ bookings: items });
});
exports.router.get("/:id", auth_1.requireAuth, (req, res) => {
    const b = store_1.db.bookings.find(x => x.id === req.params.id && x.userId === req.user.id);
    if (!b)
        return res.status(404).json({ error: "Not found" });
    res.json({ booking: b });
});
