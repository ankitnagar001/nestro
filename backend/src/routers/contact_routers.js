import express from "express";
import {
  createContact,
  deleteContact,
  getAllContacts,
  getMyEnquiries,
  replyToContact,
  trackEnquiry,
  updateContactStatus,
} from "../controllers/contact.controller.js";
import { authorized, protect } from "../middleware/protect.js";

const contactRouter = express.Router();

contactRouter.post("/create", createContact);
contactRouter.post("/track", trackEnquiry);
contactRouter.get("/my-enquiries", protect, getMyEnquiries);
contactRouter.get("/", getAllContacts);
contactRouter.patch(
  "/status-update/:id",
  protect,
  authorized("admin", "superAdmin"),
  updateContactStatus
);
contactRouter.patch(
  "/reply/:id",
  protect,
  authorized("admin", "superAdmin"),
  replyToContact
);
contactRouter.delete(
  "/delete/:id",
  protect,
  authorized("admin", "superAdmin"),
  deleteContact
);

export default contactRouter;
