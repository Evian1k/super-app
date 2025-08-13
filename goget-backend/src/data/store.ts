import { v4 as uuid } from "uuid";

type User = { id: string; email: string; name: string; passwordHash: string };

type Product = { id: string; title: string; price: number; image?: string; category?: string; rating?: number; description?: string };

type Restaurant = { id: string; name: string; cuisines: string[] };

type MenuItem = { id: string; restaurantId: string; name: string; price: number };

type Vehicle = { id: string; make: string; model: string; year: number; price: number };

type Property = { id: string; title: string; location: string };

type Room = { id: string; propertyId: string; name: string; pricePerNight: number };

type WalletTx = { id: string; type: "topup" | "withdraw" | "transfer" | "purchase" | "refund"; amount: number; timestamp: number; meta?: any };

type CartItem = { productId: string; quantity: number };

type Order = { id: string; userId: string; items: CartItem[]; total: number; createdAt: number; kind: "ecommerce" | "food" | "booking" | "airtime" };

type Booking = { id: string; userId: string; propertyId: string; roomId: string; dates: { checkIn: string; checkOut: string }; status: "confirmed" | "cancelled" };

export const db = {
	users: [] as User[],
	products: [] as Product[],
	restaurants: [] as Restaurant[],
	menuItems: [] as MenuItem[],
	vehicles: [] as Vehicle[],
	properties: [] as Property[],
	rooms: [] as Room[],
	carts: new Map<string, CartItem[]>(),
	orders: [] as Order[],
	bookings: [] as Booking[],
	wallets: new Map<string, { balance: number; tx: WalletTx[] }>(),
};

// Seed some demo data
if (db.products.length === 0) {
	for (let i = 1; i <= 10; i++) {
		db.products.push({ id: uuid(), title: `Product ${i}`, price: 10 * i, category: i % 2 ? "electronics" : "fashion", rating: 4.2, description: "Demo product" });
	}
}

if (db.restaurants.length === 0) {
	for (let i = 1; i <= 5; i++) {
		const rId = uuid();
		db.restaurants.push({ id: rId, name: `Restaurant ${i}`, cuisines: ["african", "continental"] });
		for (let j = 1; j <= 6; j++) {
			db.menuItems.push({ id: uuid(), restaurantId: rId, name: `Menu ${j}`, price: 5 * j });
		}
	}
}

if (db.vehicles.length === 0) {
	for (let i = 1; i <= 8; i++) {
		db.vehicles.push({ id: uuid(), make: "Make", model: `Model ${i}`, year: 2018 + (i % 6), price: 10000 + i * 1500 });
	}
}

if (db.properties.length === 0) {
	for (let i = 1; i <= 6; i++) {
		const pid = uuid();
		db.properties.push({ id: pid, title: `Stay ${i}`, location: "City" });
		for (let j = 1; j <= 3; j++) {
			db.rooms.push({ id: uuid(), propertyId: pid, name: `Room ${j}`, pricePerNight: 40 + j * 10 });
		}
	}
}

export function ensureWallet(userId: string) {
	if (!db.wallets.has(userId)) {
		db.wallets.set(userId, { balance: 0, tx: [] });
	}
	return db.wallets.get(userId)!;
}
