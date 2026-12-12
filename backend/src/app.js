import dotenv from "dotenv"
dotenv.config()
import express from "express"
import cors from "cors"
import connectdb from "./config/connectdb.js";
import categoryRouter from "./routers/category_routers.js"
import users from "./routers/users_routers.js";
import product from "./routers/products_routers.js";
import router from "./routers/room_routers.js";
import cart from "./routers/cart_routers.js";
import orderRouter from "./routers/order_routers.js";
import contactRouter from "./routers/contact_routers.js";
import couponRouter from "./routers/coupon_routers.js";
import reviewRouter from "./routers/review_routers.js";
import bannerRouter from "./routers/banner_routers.js";
import transactionRouter from "./routers/transaction_routers.js";
import cookieParser from "cookie-parser"



const server = express();
server.set("trust proxy", 1);
server.use(express.json());
server.use(cookieParser());

const allowedOrigins = new Set([
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    ...(process.env.FRONTEND_URL || "")
        .split(",")
        .map((url) => url.trim().replace(/\/$/, ""))
        .filter(Boolean),
]);

server.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/$/, "");
        if (
            allowedOrigins.has(normalized) ||
            /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)
        ) {
            return callback(null, true);
        }
        return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
}));

//  api routers
server.use("/api/categories", categoryRouter)
server.use("/api/user", users)
server.use("/api/product", product)
server.use("/api/room-type", router)
server.use("/api/cart", cart)
server.use("/api/order", orderRouter)
server.use("/api/contact", contactRouter)
server.use("/api/coupons", couponRouter)
server.use("/api/reviews", reviewRouter)
server.use("/api/banners", bannerRouter)
server.use("/api/transactions", transactionRouter)


const PORT = process.env.PORT || 5000;

server.get("/api", (req, res) => {

    res.status(200).json({
        message: "data find suuccess",
        success: true
    })

})



server.listen(PORT, () => {
    connectdb()
    console.log(`server is running port number ${PORT}`)
})