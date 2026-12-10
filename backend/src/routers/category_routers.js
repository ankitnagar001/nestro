import express from "express";
import { categorydelete, create, edit, read, readbyid, updateStatus } from "../controllers/category_controller.js";
import upload from "../middleware/multer.js";
import { protect } from "../middleware/protect.js";

const router = express.Router()


router.post("/create", upload.single("image"), create);
router.get("/", read)
router.delete("/delete/:id", categorydelete)
// router.patch("/update/:id", protect, categoryupdate)
router.get("/:id", readbyid)
router.put("/edit/:id",protect, upload.single("image"), edit)
router.patch("/status-update/:id",protect ,updateStatus)



export default router;