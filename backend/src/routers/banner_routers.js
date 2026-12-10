import express from "express";
import {
  createBanner,
  deleteBanner,
  getBanners,
  toggleBannerStatus,
} from "../controllers/banner.controller.js";
import upload from "../middleware/multer.js";
import { authorized, protect } from "../middleware/protect.js";

const bannerRouter = express.Router();

bannerRouter.get("/", getBanners);
bannerRouter.post(
  "/create",
  protect,
  authorized("admin", "superAdmin"),
  upload.single("image"),
  createBanner
);
bannerRouter.patch(
  "/status-update/:id",
  protect,
  authorized("admin", "superAdmin"),
  toggleBannerStatus
);
bannerRouter.delete(
  "/delete/:id",
  protect,
  authorized("admin", "superAdmin"),
  deleteBanner
);

export default bannerRouter;
