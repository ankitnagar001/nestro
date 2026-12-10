import mongoose from "mongoose";


const productSchema = new mongoose.Schema({
    roomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "rooms",
        required: true
    },
    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "category",
        required: "true"
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    slug: {
        type: String,
        unique: true,
        required: true,
        lowercase: true,
    },
    originalPrice: {
        type: Number,
        required: true
    },
    salePrice: {
        type: Number,
        required: true
    },
    shortDescription: {
        type: String
    },
    description: {
        type: String,
    },
    material: {
        type: String,
    },
    dimension: {
        width: Number,
        height: Number,
        depth: Number,
    },
    featured: {
        type: Boolean,
        default: false,
    },
    discount: {
        type: Number,
        required: true
    },
    weight: {
        type: Number
    },
    color: {
        type: String
    },
    bestSeller: {
        type: Boolean,
        default: false
    },
    newArrival: {
        type: Boolean,
        default: false
    },
    thumbnail: {
        type: String
    },
    images: [
        {
            type: String
        }
    ],
    stock: {
        type: Boolean,
        default: true
    },
    status: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });


// product Model Ready \

const productModel = mongoose.model("products", productSchema);

export default productModel;