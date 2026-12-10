import couponModel from "../model/coupon.model.js";
import {
  sendBadRequest,
  sendConflict,
  sendNotFound,
  sendServerError,
  sendSuccess,
} from "../utils/respose.js";

export const createCoupon = async (req, res) => {
  try {
    const {
      code,
      title,
      discountType = "percentage",
      discountValue,
      minOrderAmount = 0,
      maxDiscount = 0,
      usageLimit = 100,
      expiresAt = null,
    } = req.body || {};

    if (!code || !title || !discountValue) {
      return sendBadRequest(res, "Coupon code, title and discount value are required");
    }

    const normalizedCode = String(code).trim().toUpperCase();
    const exists = await couponModel.findOne({ code: normalizedCode });
    if (exists) {
      return sendConflict(res, `Coupon code ${normalizedCode} already exists`);
    }

    const coupon = await couponModel.create({
      code: normalizedCode,
      title: String(title).trim(),
      discountType,
      discountValue: Number(discountValue),
      minOrderAmount: Number(minOrderAmount || 0),
      maxDiscount: Number(maxDiscount || 0),
      usageLimit: Number(usageLimit || 100),
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    });

    return res.status(201).json({
      success: true,
      message: "Coupon created successfully",
      coupon,
    });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const getCoupons = async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === "true") {
      filter.isActive = true;
    }
    const coupons = await couponModel.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, coupons });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const applyCoupon = async (req, res) => {
  try {
    const { code, orderAmount = 0 } = req.body || {};
    if (!code) return sendBadRequest(res, "Please enter a coupon code");

    const coupon = await couponModel.findOne({
      code: String(code).trim().toUpperCase(),
    });
    if (!coupon || !coupon.isActive) {
      return sendNotFound(res, "Invalid or inactive coupon code");
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return sendBadRequest(res, "This coupon has expired");
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return sendBadRequest(res, "Coupon usage limit reached");
    }
    if (Number(orderAmount) < coupon.minOrderAmount) {
      return sendBadRequest(
        res,
        `Minimum order of ₹${coupon.minOrderAmount.toLocaleString("en-IN")} required`
      );
    }

    let discount =
      coupon.discountType === "percentage"
        ? Math.round((Number(orderAmount) * coupon.discountValue) / 100)
        : coupon.discountValue;

    if (coupon.discountType === "percentage" && coupon.maxDiscount > 0) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
    discount = Math.min(discount, Number(orderAmount));

    return res.status(200).json({
      success: true,
      message: `Coupon ${coupon.code} applied! Saved ₹${discount.toLocaleString("en-IN")}`,
      discount,
      coupon,
    });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const toggleCouponStatus = async (req, res) => {
  try {
    const coupon = await couponModel.findById(req.params.id);
    if (!coupon) return sendNotFound(res, "Coupon not found");
    coupon.isActive = !coupon.isActive;
    await coupon.save();
    return sendSuccess(
      res,
      `Coupon ${coupon.isActive ? "activated" : "paused"}`
    );
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const deleteCoupon = async (req, res) => {
  try {
    const deleted = await couponModel.findByIdAndDelete(req.params.id);
    if (!deleted) return sendNotFound(res, "Coupon not found");
    return sendSuccess(res, "Coupon deleted");
  } catch (error) {
    return sendServerError(res, error.message);
  }
};
