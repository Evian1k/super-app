"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
exports.ensureWallet = ensureWallet;
const uuid_1 = require("uuid");
exports.db = {
    users: [],
    products: [],
    restaurants: [],
    menuItems: [],
    vehicles: [],
    properties: [],
    rooms: [],
    carts: new Map(),
    orders: [],
    bookings: [],
    wallets: new Map(),
};
// Seed some demo data
if (exports.db.products.length === 0) {
    for (let i = 1; i <= 10; i++) {
        exports.db.products.push({ id: (0, uuid_1.v4)(), title: `Product ${i}`, price: 10 * i, category: i % 2 ? "electronics" : "fashion", rating: 4.2, description: "Demo product" });
    }
}
if (exports.db.restaurants.length === 0) {
    for (let i = 1; i <= 5; i++) {
        const rId = (0, uuid_1.v4)();
        exports.db.restaurants.push({ id: rId, name: `Restaurant ${i}`, cuisines: ["african", "continental"] });
        for (let j = 1; j <= 6; j++) {
            exports.db.menuItems.push({ id: (0, uuid_1.v4)(), restaurantId: rId, name: `Menu ${j}`, price: 5 * j });
        }
    }
}
if (exports.db.vehicles.length === 0) {
    for (let i = 1; i <= 8; i++) {
        exports.db.vehicles.push({ id: (0, uuid_1.v4)(), make: "Make", model: `Model ${i}`, year: 2018 + (i % 6), price: 10000 + i * 1500 });
    }
}
if (exports.db.properties.length === 0) {
    for (let i = 1; i <= 6; i++) {
        const pid = (0, uuid_1.v4)();
        exports.db.properties.push({ id: pid, title: `Stay ${i}`, location: "City" });
        for (let j = 1; j <= 3; j++) {
            exports.db.rooms.push({ id: (0, uuid_1.v4)(), propertyId: pid, name: `Room ${j}`, pricePerNight: 40 + j * 10 });
        }
    }
}
function ensureWallet(userId) {
    if (!exports.db.wallets.has(userId)) {
        exports.db.wallets.set(userId, { balance: 0, tx: [] });
    }
    return exports.db.wallets.get(userId);
}
