import productModel from "../model/product_model.js";
import categoryModel from "../model/category_model.js";
import room_Model from "../model/room_model.js";
import cloudinary from "../config/cloudinary.js";
import { sendBadRequest, sendConflict, sendCreated, sendNotFound, sendServerError, sendSuccess } from "../utils/respose.js";

function extractCloudinaryPublicId(url) {
    if (!url || typeof url !== "string" || !url.includes("res.cloudinary.com")) {
        return null;
    }
    const uploadMarker = "/upload/";
    const idx = url.indexOf(uploadMarker);
    if (idx === -1) return null;

    let pathPart = url.slice(idx + uploadMarker.length).split("?")[0];
    const versionMatch = pathPart.match(/(?:^|\/)v\d+\/(.+)$/);
    if (versionMatch) {
        pathPart = versionMatch[1];
    }
    pathPart = pathPart.replace(/\.[^./]+$/, "");
    return decodeURIComponent(pathPart);
}

async function deleteCloudinaryImages(urls = []) {
    const publicIds = [...new Set(urls.map(extractCloudinaryPublicId).filter(Boolean))];
    if (publicIds.length === 0) return;

    await Promise.allSettled(
        publicIds.map((publicId) => cloudinary.uploader.destroy(publicId))
    );
}

// create api product

export const create = async (req, res) => {
    try {
        if (!req.file) {
            return sendBadRequest(res, "Product thumbnail image is required");
        }
        const imgUrl = req.file.path
        const product = await productModel.findOne({ name: req.body.name })
        if (product) {
            return sendConflict(res, "product already exist")
        }

        const { width, height, depth, ...rest } = req.body;
        const payload = {
            ...rest,
            thumbnail: imgUrl,
        };
        if (width || height || depth) {
            payload.dimension = {
                width: Number(width) || 0,
                height: Number(height) || 0,
                depth: Number(depth) || 0,
            };
        }

        await productModel.create(payload)

        return sendCreated(res, "add prdouct succesfull")


    } catch (error) {
        console.log(error.message)
        return sendServerError(res, error.message)

    }

}

// product read Apis

export const read = async (req, res) => {
    try {
        const query = req.query;
        const filter = {};
        const sortFilter = { createdAt: -1 };

        if (query.status !== undefined && query.status !== "") {
            filter.status = query.status === "true" ? { $ne: false } : false;
        }
        if (query.bestSeller !== undefined && query.bestSeller !== "") {
            filter.bestSeller = query.bestSeller === "true";
        }
        if (query.best_seller !== undefined && query.best_seller !== "") {
            filter.bestSeller = query.best_seller === "true";
        }
        if (query.featured !== undefined && query.featured !== "") {
            filter.featured = query.featured === "true";
        }
        if (query.newArrival !== undefined && query.newArrival !== "") {
            filter.newArrival = query.newArrival === "true";
        }
        if (query.stock !== undefined && query.stock !== "") {
            if (query.stock === "inStock" || query.stock === "true") {
                filter.stock = true;
            } else if (query.stock === "outOfStock" || query.stock === "false") {
                filter.stock = false;
            }
        }
        if (query.category) {
            const slugs = query.category.split(",").filter(Boolean);
            const categoryDocs = await categoryModel.find({ slug: { $in: slugs } }).select("_id");
            filter.categoryId = { $in: categoryDocs.map((c) => c._id) };
        }
        if (query.room) {
            const slugs = query.room.split(",").filter(Boolean);
            const roomDocs = await room_Model.find({ slug: { $in: slugs } }).select("_id");
            filter.roomId = { $in: roomDocs.map((r) => r._id) };
        }
        if (query.min || query.max) {
            filter.salePrice = {};
            if (query.min) filter.salePrice.$gte = Number(query.min);
            if (query.max) filter.salePrice.$lte = Number(query.max);
        }
        if (query.search) {
            filter.name = { $regex: query.search.trim(), $options: "i" };
        }

        if (query.sort) {
            if (query.sort === "asc") {
                sortFilter.salePrice = 1;
                delete sortFilter.createdAt;
            } else if (query.sort === "desc") {
                sortFilter.salePrice = -1;
                delete sortFilter.createdAt;
            } else if (query.sort === "featured") {
                sortFilter.featured = -1;
            } else if (query.sort === "newest") {
                sortFilter.createdAt = -1;
            }
        }

        const total = await productModel.countDocuments(filter);

        const hasPagination = query.page || query.limit;
        const limit = hasPagination ? (parseInt(query.limit) || 9) : 0;
        const page = parseInt(query.page) || 1;
        const skip = limit > 0 ? limit * (page - 1) : 0;

        let dbQuery = productModel
            .find(filter)
            .populate("categoryId", "_id name slug")
            .populate("roomId", "_id name slug")
            .sort(sortFilter);

        if (limit > 0) {
            dbQuery = dbQuery.limit(limit).skip(skip);
        }

        const products = await dbQuery;

        res.status(200).json({
            message: "Find By Product Nestro",
            success: true,
            products: products,
            total,
            pages: limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1,
        })

    } catch (error) {
        console.log(error.message)
        sendServerError(res)
    }

}


// delete api 

export const deleteid = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await productModel.findByIdAndDelete(id);
        if (!product) {
            return sendNotFound(res);
        }

        const imagesToRemove = [
            product.thumbnail,
            ...(Array.isArray(product.images) ? product.images : []),
        ];
        await deleteCloudinaryImages(imagesToRemove);

        return sendSuccess(res, "Product delete Success")

    } catch (error) {
        sendServerError(res)
    }

}

// status update id

export const statusupdate = async (req, res) => {
    try {

        const { id } = req.params;
        const product = await productModel.findById(id);
        if (!product) return sendNotFound(res, "product not found");
        await productModel.findByIdAndUpdate(
            { _id: id },
            {
                $set: {
                    status: !product.status
                }
            }
        );

        return sendSuccess(res, "status update successfull")

    } catch (error) {
        return sendServerError(res)
    }

}

// read by id product 

const readById = async (req, res) => {
    try {
        const { id } = req.params;
        const productId = await productModel.findById(id).populate("roomId").populate("categoryId")
        if (!productId) {
            return sendNotFound(res, "Product not found")
        }
        res.status(200).json({
            message: "Product find Id",
            success: true,
            productId

        })
    } catch (error) {
        console.log(error.message)
        sendServerError(res)
    }

}

// edit product by id
export const editProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const existing = await productModel.findById(id);
        if (!existing) return sendNotFound(res, "Product not found");

        const { width, height, depth, ...rest } = req.body;
        const updateData = { ...rest };

        if (req.file) {
            updateData.thumbnail = req.file.path;
        }
        if (width !== undefined || height !== undefined || depth !== undefined) {
            updateData.dimension = {
                width: Number(width) || existing.dimension?.width || 0,
                height: Number(height) || existing.dimension?.height || 0,
                depth: Number(depth) || existing.dimension?.depth || 0,
            };
        }

        await productModel.findByIdAndUpdate(id, { $set: updateData }, { new: true });
        if (req.file && existing.thumbnail && existing.thumbnail !== req.file.path) {
            await deleteCloudinaryImages([existing.thumbnail]);
        }
        return sendSuccess(res, "Product updated successfully");
    } catch (error) {
        console.log(error.message);
        return sendServerError(res, error.message);
    }
};

// product other status manage stock bestseller and arrival etc

const productUpdate = async (req, res) => {
    try {
        const { id } = req.params;
        const { flag } = req.body
        const product = await productModel.findById(id);

        await productModel.findByIdAndUpdate(
            { _id: id },

            {
                $set: {
                    [flag]: !product[flag]
                }
            }
        )

        return sendSuccess(res, "status update successfull")

    } catch (error) {
        sendServerError(res)
    }
}



// add image multipal image 

const addImages = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await productModel.findById(id);
        if (!product) return sendBadRequest(res)

        if (!req.files || req.files.length === 0) {
            return sendBadRequest(res, "No images uploaded");
        }

        const imageUrls = req.files.map((file) => file.path);
        product.images.push(...imageUrls)
        await product.save()

       return sendSuccess(res, "Images added successfully");

    } catch (error) {
        console.log(error.message)
       return sendServerError(res,"try again latter")
    }
}

// remove single image from product gallery
const removeImage = async (req, res) => {
    try {
        const { id } = req.params;
        const { imageUrl, index } = req.body || {};
        const product = await productModel.findById(id);
        if (!product) return sendNotFound(res, "Product not found");

        let removedUrl = null;
        if (typeof index === "number" && index >= 0 && index < product.images.length) {
            removedUrl = product.images[index];
            product.images.splice(index, 1);
        } else if (imageUrl) {
            removedUrl = imageUrl;
            product.images = product.images.filter((img) => img !== imageUrl);
        } else {
            return sendBadRequest(res, "Image URL or index is required");
        }

        await product.save();
        if (removedUrl) {
            await deleteCloudinaryImages([removedUrl]);
        }
        return res.status(200).json({
            success: true,
            message: "Image removed from gallery",
            images: product.images,
        });
    } catch (error) {
        console.log(error.message);
        return sendServerError(res, "Failed to remove image");
    }
}

export {
    readById,
    productUpdate,
    addImages,
    removeImage
}