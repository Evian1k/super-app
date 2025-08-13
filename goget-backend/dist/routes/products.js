"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const store_1 = require("../data/store");
exports.router = (0, express_1.Router)();
exports.router.get("/", (req, res) => {
    const { q, category, minPrice, maxPrice } = req.query;
    let items = store_1.db.products.slice();
    if (q)
        items = items.filter(p => p.title.toLowerCase().includes(String(q).toLowerCase()));
    if (category)
        items = items.filter(p => p.category === category);
    if (minPrice)
        items = items.filter(p => p.price >= Number(minPrice));
    if (maxPrice)
        items = items.filter(p => p.price <= Number(maxPrice));
    res.json({ items });
});
exports.router.get("/:id", (req, res) => {
    const product = store_1.db.products.find(p => p.id === req.params.id);
    if (!product)
        return res.status(404).json({ error: "Not found" });
    res.json({ product });
});
