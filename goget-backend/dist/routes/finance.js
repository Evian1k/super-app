"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
exports.router = (0, express_1.Router)();
const appSchema = zod_1.z.object({ vehicleId: zod_1.z.string(), income: zod_1.z.number(), employmentStatus: zod_1.z.string() });
exports.router.post("/applications", auth_1.requireAuth, (req, res) => {
    const parsed = appSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    res.json({ ok: true, applicationId: Date.now().toString() });
});
