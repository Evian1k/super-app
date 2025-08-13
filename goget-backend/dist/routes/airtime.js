"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const store_1 = require("../data/store");
const auth_1 = require("../middleware/auth");
exports.router = (0, express_1.Router)();
const airtimeSchema = zod_1.z.object({ phone: zod_1.z.string(), network: zod_1.z.string(), amount: zod_1.z.number().positive() });
exports.router.post("/purchase", auth_1.requireAuth, (req, res) => {
    const parsed = airtimeSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const { amount } = parsed.data;
    const wallet = (0, store_1.ensureWallet)(req.user.id);
    if (wallet.balance < amount)
        return res.status(400).json({ error: "Insufficient balance" });
    wallet.balance -= amount;
    wallet.tx.push({ id: Date.now().toString(), type: "purchase", amount, timestamp: Date.now(), meta: { kind: "airtime" } });
    res.json({ ok: true, balance: wallet.balance });
});
const dataSchema = zod_1.z.object({ phone: zod_1.z.string(), network: zod_1.z.string(), bundleId: zod_1.z.string() });
exports.router.post("/data", auth_1.requireAuth, (req, res) => {
    const parsed = dataSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const wallet = (0, store_1.ensureWallet)(req.user.id);
    wallet.tx.push({ id: Date.now().toString(), type: "purchase", amount: 0, timestamp: Date.now(), meta: { kind: "data" } });
    res.json({ ok: true, balance: wallet.balance });
});
