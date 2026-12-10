import room_Model from "../model/room_model.js";
import { sendBadRequest, sendConflict, sendCreated, sendNotFound, sendServerError, sendSuccess } from "../utils/respose.js"


// create room type category

export const create = async (req, res) => {
    try {
        console.log(req.body);
        const { name, slug } = req.body;


        const roomtype = await room_Model.findOne({ name: name })

        if (roomtype) {
            return sendConflict(res, "room already exist")
        }

        await room_Model.create({
            name, slug
        })

        return sendCreated(res, "Room created successfully")

    } catch (error) {
        console.log(error.message)
        sendServerError(res)
    }
}


//  read all documents for room type

export const read = async (req, res) => {
    try {

        const roomtype = await room_Model.find()
        res.status(200).json({
            message: "all room type find",
            success: true,
            room: roomtype
        })
    } catch (error) {
        return sendServerError(res)
    }
}

// delete by id room-type

export const deletebyid = async (req, res) => {
    try {
        const { id } = req.params
        const deletroom = await room_Model.findByIdAndDelete(id)
        if (!deletroom) {
            return sendConflict(res, "data not found")
        }
        return sendSuccess(res, "delete room types")

    } catch (error) {

        return sendServerError(res)
    }
}

// patch api room types 

export const updateroom = async (req, res) => {
    try {
        const { id } = req.params
        const { name, slug } = req.body
        const update = {}
        if (name) {
            const roomtype = await room_Model.findOne({ name: name, _id: { $ne: id } })
            if (roomtype) {
                return sendConflict(res, "room allready exist")
            }
            update.name = name;
            update.slug = slug;
        }
        const updated = await room_Model.findByIdAndUpdate(
            { _id: id },
            { $set: update },
            { new: true }
        )
        if (!updated) return sendNotFound(res, "Room not found")

        return sendSuccess(res, "update room data")

    } catch (error) {
        console.log(error.message)
        sendServerError(res)
    }
}


// find by id 

export const roomfindid = async (req, res) => {
    try {

        const { id } = req.params
        const roomfind = await room_Model.findById(id)
        if (!roomfind) {
            return sendNotFound(res)
        }

        res.status(200).json({
            success: true,
            message: "data find",
            data: roomfind
        })

    } catch (error) {
        sendServerError(res)
    }
}


export const statusupdate = async (req, res) => {
    try {
        const { id } = req.params;
        const roomtype = await room_Model.findById(id);
        if (!roomtype) return sendNotFound(res, "Not found room");
        await room_Model.findByIdAndUpdate(
            { _id: id },
            {
                $set: {
                    status: !roomtype.status
                }
            }
        )
        return sendSuccess(res, "status update room type ")
    } catch (error) {

        return sendServerError(res)
    }
}


// 