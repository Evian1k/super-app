import { Router } from "express";
import { db } from "../data/store";

export const router = Router();

router.get("/", (req, res) => {
	const { q, category, minPrice, maxPrice } = req.query as any;
	let items = db.products.slice();
	if (q) items = items.filter(p => p.title.toLowerCase().includes(String(q).toLowerCase()));
	if (category) items = items.filter(p => p.category === category);
	if (minPrice) items = items.filter(p => p.price >= Number(minPrice));
	if (maxPrice) items = items.filter(p => p.price <= Number(maxPrice));
	res.json({ items });
});

router.get("/:id", (req, res) => {
	const product = db.products.find(p => p.id === req.params.id);
	if (!product) return res.status(404).json({ error: "Not found" });
	res.json({ product });
});
