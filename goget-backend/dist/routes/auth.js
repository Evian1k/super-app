"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const zod_1 = require("zod");
const store_1 = require("../data/store");
const jwt_1 = require("../lib/jwt");
const auth_1 = require("../middleware/auth");
const uuid_1 = require("uuid");
exports.router = (0, express_1.Router)();
const registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
});
exports.router.post("/register", async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const { name, email, password } = parsed.data;
    if (store_1.db.users.find(u => u.email === email))
        return res.status(409).json({ error: "Email already registered" });
    const passwordHash = await bcryptjs_1.default.hash(password, 10);
    const user = { id: (0, uuid_1.v4)(), name, email, passwordHash };
    store_1.db.users.push(user);
    const token = (0, jwt_1.signToken)({ id: user.id, email: user.email, name: user.name });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});
const loginSchema = zod_1.z.object({ email: zod_1.z.string().email(), password: zod_1.z.string().min(6) });
exports.router.post("/login", async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const { email, password } = parsed.data;
    const user = store_1.db.users.find(u => u.email === email);
    if (!user)
        return res.status(401).json({ error: "Invalid credentials" });
    const match = await bcryptjs_1.default.compare(password, user.passwordHash);
    if (!match)
        return res.status(401).json({ error: "Invalid credentials" });
    const token = (0, jwt_1.signToken)({ id: user.id, email: user.email, name: user.name });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});
exports.router.post("/logout", (_req, res) => {
    res.json({ ok: true });
});
exports.router.get("/me", auth_1.requireAuth, (req, res) => {
    res.json({ user: req.user });
});
