import express from "express";
import { getAllTransactions } from "../controllers/transaction.controller.js";
import { authorized, protect } from "../middleware/protect.js";

const transactionRouter = express.Router();

transactionRouter.get("/all", protect, authorized("admin", "superAdmin"), getAllTransactions);

export default transactionRouter;
