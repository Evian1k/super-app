import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { router as authRouter } from "./routes/auth.js";
import { router as productsRouter } from "./routes/products.js";
import { router as cartRouter } from "./routes/cart.js";
import { router as ordersRouter } from "./routes/orders.js";
import { router as restaurantsRouter } from "./routes/restaurants.js";
import { router as vehiclesRouter } from "./routes/vehicles.js";
import { router as financeRouter } from "./routes/finance.js";
import { router as staysRouter } from "./routes/stays.js";
import { router as bookingsRouter } from "./routes/bookings.js";
import { router as airtimeRouter } from "./routes/airtime.js";
import { router as walletRouter } from "./routes/wallet.js";
import { router as userRouter } from "./routes/user.js";
import { errorHandler } from "./middleware/errorHandler.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
	res.json({ status: "ok" });
});

app.use("/auth", authRouter);
app.use("/products", productsRouter);
app.use("/cart", cartRouter);
app.use("/orders", ordersRouter);
app.use("/restaurants", restaurantsRouter);
app.use("/vehicles", vehiclesRouter);
app.use("/finance", financeRouter);
app.use("/stays", staysRouter);
app.use("/bookings", bookingsRouter);
app.use("/airtime", airtimeRouter);
app.use("/wallet", walletRouter);
app.use("/user", userRouter);

app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
	console.log(`GoGet API listening on port ${PORT}`);
});
