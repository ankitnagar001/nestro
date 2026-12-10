import express from "express"
import { create, deletebyid, read, roomfindid, statusupdate, updateroom } from "../controllers/room.controller.js"
import { authorized, protect } from "../middleware/protect.js"

const router = express.Router()

router.post("/create", protect, authorized("admin", "superadmin"), create)
router.get("/", read)
router.delete("/delete/:id",protect, authorized("admin", "superadmin"), deletebyid)
router.patch("/update/:id", protect, authorized("admin", "superadmin"), updateroom)
router.get("/:id",protect, authorized("admin", "superadmin"), roomfindid)
router.patch("/status-update/:id", protect, authorized("admin", "superadmin"), statusupdate)

export default router