import crypto from "crypto";
import jwt from "jsonwebtoken";
import contactModel from "../model/contact.model.js";
import {
  sendBadRequest,
  sendNotFound,
  sendServerError,
  sendSuccess,
} from "../utils/respose.js";

const generateTicketId = () =>
  `NST-${crypto.randomInt(100000, 999999)}`;

const getOptionalUserId = (req) => {
  try {
    let token = req.cookies?.jwt || null;
    if (!token && req.headers?.authorization) {
      token = req.headers.authorization.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : req.headers.authorization;
    }
    if (!token) return null;
    const decoded = jwt.verify(token, process.env.TOKEN_SECRET);
    return decoded?.id || null;
  } catch {
    return null;
  }
};

export const createContact = async (req, res) => {
  try {
    const { firstName, lastName, email, subject, message } = req.body;
    if (!firstName || !email || !message) {
      return sendBadRequest(res, "First name, email and message are required");
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const userId = getOptionalUserId(req);

    let ticketId = generateTicketId();
    // Avoid rare collision on ticketId
    const existing = await contactModel.exists({ ticketId });
    if (existing) ticketId = `${generateTicketId()}`;

    const contact = await contactModel.create({
      ticketId,
      userId,
      firstName: String(firstName).trim(),
      lastName: lastName ? String(lastName).trim() : "",
      email: normalizedEmail,
      subject: subject || "General Enquiry",
      message: String(message).trim(),
    });

    return res.status(201).json({
      success: true,
      message: `Message sent! Your enquiry reference is ${contact.ticketId}.`,
      contact,
    });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const trackEnquiry = async (req, res) => {
  try {
    const { ticketId, email, tickets } = req.body || {};

    if (Array.isArray(tickets) && tickets.length > 0) {
      const pairs = tickets
        .slice(0, 10)
        .filter((t) => t?.ticketId && t?.email)
        .map((t) => ({
          ticketId: String(t.ticketId).trim().toUpperCase(),
          email: String(t.email).trim().toLowerCase(),
        }));

      if (pairs.length === 0) {
        return res.status(200).json({ success: true, contacts: [] });
      }

      const contacts = await contactModel
        .find({ $or: pairs })
        .sort({ createdAt: -1 })
        .select("-userId -__v");

      return res.status(200).json({ success: true, contacts });
    }

    if (!ticketId || !email) {
      return sendBadRequest(
        res,
        "Please enter both your Ticket ID and Email address"
      );
    }

    const contact = await contactModel
      .findOne({
        ticketId: String(ticketId).trim().toUpperCase(),
        email: String(email).trim().toLowerCase(),
      })
      .select("-userId -__v");

    if (!contact) {
      return sendNotFound(
        res,
        "No enquiry found matching that Ticket ID and Email"
      );
    }

    return res.status(200).json({
      success: true,
      contacts: [contact],
    });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const getMyEnquiries = async (req, res) => {
  try {
    const email = req.user?.email?.toLowerCase();
    const query = email
      ? { $or: [{ userId: req.user._id }, { email }] }
      : { userId: req.user._id };

    const contacts = await contactModel
      .find(query)
      .sort({ createdAt: -1 })
      .select("-__v");

    return res.status(200).json({
      success: true,
      contacts,
    });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const getAllContacts = async (req, res) => {
  try {
    const contacts = await contactModel.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      contacts,
    });
  } catch (error) {
    return sendServerError(res);
  }
};

export const updateContactStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await contactModel.findById(id);
    if (!item) return sendNotFound(res, "Enquiry not found");
    item.status = item.status === "New" ? "Resolved" : "New";
    await item.save();
    return sendSuccess(res, "Enquiry status updated");
  } catch (error) {
    return sendServerError(res);
  }
};

export const replyToContact = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminReply, status } = req.body || {};
    if (!adminReply || !String(adminReply).trim()) {
      return sendBadRequest(res, "Reply message is required");
    }

    const item = await contactModel.findById(id);
    if (!item) return sendNotFound(res, "Enquiry not found");

    item.adminReply = String(adminReply).trim();
    item.repliedAt = new Date();
    item.status = status === "New" ? "New" : "Resolved";
    await item.save();

    return res.status(200).json({
      success: true,
      message: "Reply saved and enquiry marked resolved",
      contact: item,
    });
  } catch (error) {
    return sendServerError(res, error.message);
  }
};

export const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await contactModel.findByIdAndDelete(id);
    if (!deleted) return sendNotFound(res, "Enquiry not found");
    return sendSuccess(res, "Enquiry deleted");
  } catch (error) {
    return sendServerError(res);
  }
};
