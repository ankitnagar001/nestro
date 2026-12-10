import mongoose from "mongoose";


// room model aur schemaaa


const room_Schema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    slug: {
        type: String,
        required: true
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

const room_Model = mongoose.model("rooms", room_Schema);

export default room_Model