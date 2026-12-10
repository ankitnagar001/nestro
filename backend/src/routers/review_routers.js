import express from "express";
import {
  createReview,
  deleteReview,
  getReviews,
  updateReviewStatus,
} from "../controllers/review.controller.js";
import { authorized, protect } from "../middleware/protect.js";

const reviewRouter = express.Router();

reviewRouter.get("/", getReviews);
reviewRouter.post("/create", createReview);
reviewRouter.patch(
  "/status-update/:id",
  protect,
  authorized("admin", "superAdmin"),
  updateReviewStatus
);
reviewRouter.delete(
  "/delete/:id",
  protect,
  authorized("admin", "superAdmin"),
  deleteReview
);

export default reviewRouter;
