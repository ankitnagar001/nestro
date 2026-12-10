import mongoose from "mongoose"

const cartSchema = new mongoose.Schema({
    pid: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "products",
        required: true
    },
    qty: {
        type: Number,
        required: true,
        min: 1,
        default:1
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },
},
    {
        timestamps: true
    }
)

const cartModel = mongoose.model("cart", cartSchema)

export default cartModel