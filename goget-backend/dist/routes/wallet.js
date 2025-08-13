"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const store_1 = require("../data/store");
const auth_1 = require("../middleware/auth");
const zod_1 = require("zod");
exports.router = (0, express_1.Router)();
exports.router.get("/balance", auth_1.requireAuth, (req, res) => {
    const w = (0, store_1.ensureWallet)(req.user.id);
    res.json({ balance: w.balance });
});
exports.router.get("/transactions", auth_1.requireAuth, (req, res) => {
    const w = (0, store_1.ensureWallet)(req.user.id);
    res.json({ transactions: w.tx });
});
const amountSchema = zod_1.z.object({ amount: zod_1.z.number().positive() });
exports.router.post("/topup", auth_1.requireAuth, (req, res) => {
    const parsed = amountSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const { amount } = parsed.data;
    const w = (0, store_1.ensureWallet)(req.user.id);
    w.balance += amount;
    w.tx.push({ id: Date.now().toString(), type: "topup", amount, timestamp: Date.now() });
    res.json({ balance: w.balance });
});
exports.router.post("/withdraw", auth_1.requireAuth, (req, res) => {
    const parsed = amountSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const { amount } = parsed.data;
    const w = (0, store_1.ensureWallet)(req.user.id);
    if (w.balance < amount)
        return res.status(400).json({ error: "Insufficient balance" });
    w.balance -= amount;
    w.tx.push({ id: Date.now().toString(), type: "withdraw", amount, timestamp: Date.now() });
    res.json({ balance: w.balance });
});
const transferSchema = zod_1.z.object({ amount: zod_1.z.number().positive(), recipient: zod_1.z.string() });
exports.router.post("/transfer", auth_1.requireAuth, (req, res) => {
    const parsed = transferSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const { amount, recipient } = parsed.data;
    const w = (0, store_1.ensureWallet)(req.user.id);
    if (w.balance < amount)
        return res.status(400).json({ error: "Insufficient balance" });
    w.balance -= amount;
    w.tx.push({ id: Date.now().toString(), type: "transfer", amount, timestamp: Date.now(), meta: { recipient } });
    res.json({ balance: w.balance });
});
