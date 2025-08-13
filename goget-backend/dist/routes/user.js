"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const store_1 = require("../data/store");
const auth_1 = require("../middleware/auth");
const zod_1 = require("zod");
exports.router = (0, express_1.Router)();
exports.router.get("/profile", auth_1.requireAuth, (req, res) => {
    const user = store_1.db.users.find(u => u.id === req.user.id);
    if (!user)
        return res.status(404).json({ error: "Not found" });
    res.json({ profile: { id: user.id, name: user.name, email: user.email } });
});
const profileSchema = zod_1.z.object({ name: zod_1.z.string().min(2).optional() });
exports.router.put("/profile", auth_1.requireAuth, (req, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const user = store_1.db.users.find(u => u.id === req.user.id);
    if (!user)
        return res.status(404).json({ error: "Not found" });
    Object.assign(user, parsed.data);
    res.json({ profile: { id: user.id, name: user.name, email: user.email } });
});
