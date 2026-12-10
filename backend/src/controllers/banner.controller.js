import bannerModel from "../model/banner.model.js";
import {
  sendBadRequest,
  sendNotFound,
  sendServerError,
  sendSuccess,
} from "../utils/respose.js";

export const createBanner = async (req, res) => {
  try {
    const {
      tag = "Featured Collection",
      title,
      accent = "",
      description = "",
      imageUrl = "",
      ctaText = "Shop Collection",
      ctaHref = "/store",
      placement = "hero",
      order = 0,
    } = req.body || {};

    const finalImage = req.file?.path || String(imageUrl).trim();
    if (!title || !finalImage) {
      return sendBadRequest(res, "Banner title and image are required");
    }

    const banner = await bannerModel.create({
      tag: String(tag).trim(),
      title: String(title).trim(),
      accent: String(accent).trim(),
      description: String(description).trim(),
      imageUrl: finalImage,
      ctaText: String(ctaText).trim() || "Shop Collection",
      ctaHref: String(ctaHref).trim() || "/store",
      placement,
      order: Number(order || 0),
    });

    return res.status(201).json({
      success: true,
      message: "Banner published successfully",
      banner,
    });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const getBanners = async (req, res) => {
  try {
    const filter = {};
    if (req.query.placement) filter.placement = req.query.placement;
    if (req.query.active === "true") filter.isActive = true;

    const banners = await bannerModel
      .find(filter)
      .sort({ order: 1, createdAt: -1 });

    return res.status(200).json({ success: true, banners });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const toggleBannerStatus = async (req, res) => {
  try {
    const banner = await bannerModel.findById(req.params.id);
    if (!banner) return sendNotFound(res, "Banner not found");
    banner.isActive = !banner.isActive;
    await banner.save();
    return sendSuccess(
      res,
      `Banner ${banner.isActive ? "activated" : "hidden"}`
    );
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const deleteBanner = async (req, res) => {
  try {
    const deleted = await bannerModel.findByIdAndDelete(req.params.id);
    if (!deleted) return sendNotFound(res, "Banner not found");
    return sendSuccess(res, "Banner deleted");
  } catch (error) {
    return sendServerError(res, error.message);
  }
};
