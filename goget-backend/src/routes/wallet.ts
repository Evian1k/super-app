import { Router } from "express";
import { ensureWallet } from "../data/store";
import { requireAuth, AuthRequest } from "../middleware/auth";
import { z } from "zod";

export const router = Router();

router.get("/balance", requireAuth, (req: AuthRequest, res) => {
	const w = ensureWallet(req.user!.id);
	res.json({ balance: w.balance });
});

router.get("/transactions", requireAuth, (req: AuthRequest, res) => {
	const w = ensureWallet(req.user!.id);
	res.json({ transactions: w.tx });
});

const amountSchema = z.object({ amount: z.number().positive() });
router.post("/topup", requireAuth, (req: AuthRequest, res) => {
	const parsed = amountSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const { amount } = parsed.data;
	const w = ensureWallet(req.user!.id);
	w.balance += amount;
	w.tx.push({ id: Date.now().toString(), type: "topup", amount, timestamp: Date.now() });
	res.json({ balance: w.balance });
});

router.post("/withdraw", requireAuth, (req: AuthRequest, res) => {
	const parsed = amountSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const { amount } = parsed.data;
	const w = ensureWallet(req.user!.id);
	if (w.balance < amount) return res.status(400).json({ error: "Insufficient balance" });
	w.balance -= amount;
	w.tx.push({ id: Date.now().toString(), type: "withdraw", amount, timestamp: Date.now() });
	res.json({ balance: w.balance });
});

const transferSchema = z.object({ amount: z.number().positive(), recipient: z.string() });
router.post("/transfer", requireAuth, (req: AuthRequest, res) => {
	const parsed = transferSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const { amount, recipient } = parsed.data;
	const w = ensureWallet(req.user!.id);
	if (w.balance < amount) return res.status(400).json({ error: "Insufficient balance" });
	w.balance -= amount;
	w.tx.push({ id: Date.now().toString(), type: "transfer", amount, timestamp: Date.now(), meta: { recipient } });
	res.json({ balance: w.balance });
});
