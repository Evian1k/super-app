import { Router } from "express";
import { db } from "../data/store";
import { z } from "zod";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const router = Router();

const searchSchema = z.object({ destination: z.string().optional(), start: z.string().optional(), end: z.string().optional(), guests: z.string().optional() });
router.get("/search", (req, res) => {
	const parsed = searchSchema.safeParse(req.query);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const { destination } = parsed.data;
	const results = db.properties.filter(p => !destination || p.location.toLowerCase().includes(destination.toLowerCase()));
	res.json({ results });
});

router.get("/:id/rooms", (req, res) => {
	const rooms = db.rooms.filter(r => r.propertyId === req.params.id);
	res.json({ rooms });
});

const bookSchema = z.object({ propertyId: z.string(), roomId: z.string(), dates: z.object({ checkIn: z.string(), checkOut: z.string() }) });
router.post("/book", requireAuth, (req: AuthRequest, res) => {
	const parsed = bookSchema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });
	const { propertyId, roomId, dates } = parsed.data;
	const booking = { id: Date.now().toString(), userId: req.user!.id, propertyId, roomId, dates, status: "confirmed" as const };
	db.bookings.push(booking);
	res.json({ booking });
});

router.post("/bookings/:id/cancel", requireAuth, (req: AuthRequest, res) => {
	const b = db.bookings.find(x => x.id === req.params.id && x.userId === req.user!.id);
	if (!b) return res.status(404).json({ error: "Not found" });
	b.status = "cancelled";
	res.json({ booking: b });
});
