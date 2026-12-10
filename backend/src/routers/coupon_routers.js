import express from "express";
import {
  applyCoupon,
  createCoupon,
  deleteCoupon,
  getCoupons,
  toggleCouponStatus,
} from "../controllers/coupon.controller.js";
import { authorized, protect } from "../middleware/protect.js";

const couponRouter = express.Router();

couponRouter.get("/", getCoupons);
couponRouter.post("/apply", applyCoupon);
couponRouter.post(
  "/create",
  protect,
  authorized("admin", "superAdmin"),
  createCoupon
);
couponRouter.patch(
  "/status-update/:id",
  protect,
  authorized("admin", "superAdmin"),
  toggleCouponStatus
);
couponRouter.delete(
  "/delete/:id",
  protect,
  authorized("admin", "superAdmin"),
  deleteCoupon
);

export default couponRouter;
