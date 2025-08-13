import { Router } from "express";
import { z } from "zod";
import { ensureWallet } from "../data/store";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const router = Router();

const airtimeSchema = z.object({ phone: z.string(), network: z.string(), amount: z.number().positive() });
router.post("/purchase", requireAuth, (req: AuthRequest, res) => {
	const parsed = airtimeSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const { amount } = parsed.data;
	const wallet = ensureWallet(req.user!.id);
	if (wallet.balance < amount) return res.status(400).json({ error: "Insufficient balance" });
	wallet.balance -= amount;
	wallet.tx.push({ id: Date.now().toString(), type: "purchase", amount, timestamp: Date.now(), meta: { kind: "airtime" } });
	res.json({ ok: true, balance: wallet.balance });
});

const dataSchema = z.object({ phone: z.string(), network: z.string(), bundleId: z.string() });
router.post("/data", requireAuth, (req: AuthRequest, res) => {
	const parsed = dataSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const wallet = ensureWallet(req.user!.id);
	wallet.tx.push({ id: Date.now().toString(), type: "purchase", amount: 0, timestamp: Date.now(), meta: { kind: "data" } });
	res.json({ ok: true, balance: wallet.balance });
});
