import express from "express"
import { addToCart, clearCartDb, create, removeFromCartDb, updateCartQty } from "../controllers/cart.controller.js"

const cart = express.Router()

cart.post("/create", create)
cart.post("/add", addToCart)
cart.patch("/update", updateCartQty)
cart.post("/remove", removeFromCartDb)
cart.delete("/clear/:userId", clearCartDb)

export default cart