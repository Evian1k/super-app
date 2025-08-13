"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const store_1 = require("../data/store");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
exports.router = (0, express_1.Router)();
const searchSchema = zod_1.z.object({ destination: zod_1.z.string().optional(), start: zod_1.z.string().optional(), end: zod_1.z.string().optional(), guests: zod_1.z.string().optional() });
exports.router.get("/search", (req, res) => {
    const parsed = searchSchema.safeParse(req.query);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const { destination } = parsed.data;
    const results = store_1.db.properties.filter(p => !destination || p.location.toLowerCase().includes(destination.toLowerCase()));
    res.json({ results });
});
exports.router.get("/:id/rooms", (req, res) => {
    const rooms = store_1.db.rooms.filter(r => r.propertyId === req.params.id);
    res.json({ rooms });
});
const bookSchema = zod_1.z.object({ propertyId: zod_1.z.string(), roomId: zod_1.z.string(), dates: zod_1.z.object({ checkIn: zod_1.z.string(), checkOut: zod_1.z.string() }) });
exports.router.post("/book", auth_1.requireAuth, (req, res) => {
    const parsed = bookSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues[0]?.message });
    const { propertyId, roomId, dates } = parsed.data;
    const booking = { id: Date.now().toString(), userId: req.user.id, propertyId, roomId, dates, status: "confirmed" };
    store_1.db.bookings.push(booking);
    res.json({ booking });
});
exports.router.post("/bookings/:id/cancel", auth_1.requireAuth, (req, res) => {
    const b = store_1.db.bookings.find(x => x.id === req.params.id && x.userId === req.user.id);
    if (!b)
        return res.status(404).json({ error: "Not found" });
    b.status = "cancelled";
    res.json({ booking: b });
});
