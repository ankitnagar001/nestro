import reviewModel from "../model/review.model.js";
import {
  sendBadRequest,
  sendNotFound,
  sendServerError,
  sendSuccess,
} from "../utils/respose.js";

export const createReview = async (req, res) => {
  try {
    const {
      productId,
      reviewerName,
      reviewerEmail = "",
      rating,
      title = "",
      comment,
      status = "Approved",
    } = req.body || {};

    if (!productId || !reviewerName || !rating || !comment) {
      return sendBadRequest(
        res,
        "Product, reviewer name, rating and comment are required"
      );
    }

    const numRating = Math.min(5, Math.max(1, Number(rating)));
    const review = await reviewModel.create({
      productId,
      userId: req.user?._id || null,
      reviewerName: String(reviewerName).trim(),
      reviewerEmail: String(reviewerEmail).trim().toLowerCase(),
      rating: numRating,
      title: String(title).trim(),
      comment: String(comment).trim(),
      status,
    });

    const populated = await review.populate("productId", "name thumbnail slug");

    return res.status(201).json({
      success: true,
      message: "Review added successfully",
      review: populated,
    });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const getReviews = async (req, res) => {
  try {
    const filter = {};
    if (req.query.productId) filter.productId = req.query.productId;
    if (req.query.status) filter.status = req.query.status;

    const reviews = await reviewModel
      .find(filter)
      .populate("productId", "name thumbnail slug")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, reviews });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const updateReviewStatus = async (req, res) => {
  try {
    const review = await reviewModel.findById(req.params.id);
    if (!review) return sendNotFound(res, "Review not found");

    const { status } = req.body || {};
    if (status && ["Approved", "Pending", "Hidden"].includes(status)) {
      review.status = status;
    } else {
      review.status = review.status === "Approved" ? "Hidden" : "Approved";
    }
    await review.save();
    return sendSuccess(res, `Review marked as ${review.status}`);
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const deleteReview = async (req, res) => {
  try {
    const deleted = await reviewModel.findByIdAndDelete(req.params.id);
    if (!deleted) return sendNotFound(res, "Review not found");
    return sendSuccess(res, "Review deleted");
  } catch (error) {
    return sendServerError(res, error.message);
  }
};
