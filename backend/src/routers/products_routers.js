import express from "express"
import { addImages, create, deleteid, editProduct, productUpdate, read, readById, removeImage, statusupdate } from "../controllers/products_controller.js"
import upload from "../middleware/multer.js"
const product = express.Router();

product.post("/create", upload.single("thumbnail"), create);
product.get("/", read);
product.delete("/delete/:id", deleteid)
product.patch("/status-update/:id", statusupdate)
product.get("/:id", readById)
product.put("/edit/:id", upload.single("thumbnail"), editProduct)
product.put("/status/:id", productUpdate)
product.post("/add-images/:id", upload.array("image"), addImages)
product.patch("/remove-image/:id", removeImage)

export default product