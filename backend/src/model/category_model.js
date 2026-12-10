import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        minLength: 3,
        maxLenth: 20,
    },
    slug: {
        type: String,
        required: true,
        trim: true
    },
    img: {
        type: String,
    },
    status: {
        type: Boolean,
        default: true
    }
},
    {
        timestamps: true
    }
)


const categoryModel = mongoose.model("category", categorySchema);

export default categoryModel;
