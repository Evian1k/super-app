"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const store_1 = require("../data/store");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
exports.router = (0, express_1.Router)();
exports.router.get("/", (_req, res) => {
    res.json({ vehicles: store_1.db.vehicles });
});
exports.router.get("/:id", (req, res) => {
    const vehicle = store_1.db.vehicles.find(v => v.id === req.params.id);
    if (!vehicle)
        return res.status(404).json({ error: "Not found" });
    res.json({ vehicle });
});
const testDriveSchema = zod_1.z.object({ datetime: zod_1.z.string() });
exports.router.post("/:id/test-drive", auth_1.requireAuth, (req, res) => {
    const parsed = testDriveSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const vehicle = store_1.db.vehicles.find(v => v.id === req.params.id);
    if (!vehicle)
        return res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
});
exports.router.post("/:id/quote", auth_1.requireAuth, (_req, res) => {
    const vehicle = store_1.db.vehicles.find(v => v.id === res.req.params.id);
    if (!vehicle)
        return res.status(404).json({ error: "Not found" });
    res.json({ estimatedPrice: vehicle.price });
});
