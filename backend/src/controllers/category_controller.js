import categoryModel from "../model/category_model.js";
import { sendConflict, sendNotFound, sendServerError, sendSuccess } from "../utils/respose.js"

// create category Api

export const create = async (req, res) => {
    try {

        const { name, slug } = req.body;
        if (!name || !slug) {
            return res.status(400).json({
                message: "Name and slug are required",
                success: false
            })
        }
        if (!req.file) {
            return res.status(400).json({
                message: "Category image is required",
                success: false
            })
        }
        const img_url = req.file.path;

        const category = await categoryModel.findOne({ name: name });
        if (category) {
            return res.status(409).json({
                message: "category already exist",
                success: false
            })
        }

        await categoryModel.create(
            { name, slug, img: img_url }
        );

        res.status(201).json({
            message: "create category suuccessfull",
            success: true
        })

    } catch (error) {
        console.log(error)
        res.status(500).json({
            message: error.message,
            success: false
        })
    }
}

// 2  All category data Find Api

export const read = async (req, res) => {
    try {

        const query = req.query;
        const limit = query.limit ? parseInt(req.query.limit) : 0;
        const filter = {};
        if (query.status !== undefined && query.status !== "") {
            filter.status = query.status === "true" ? { $ne: false } : false;
        }

        const allcategory = await categoryModel.find(filter).limit(limit);

        res.status(200).json({
            message: "find all category",
            success: true,
            category: allcategory
        })

    } catch (error) {
        return sendServerError(res)
    }
}

// 3. category delete api 

export const categorydelete = async (req, res) => {
    try {

        const { id } = req.params;
        const deleted = await categoryModel.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({
                message: "id not exist",
                success: false
            })
        }

        return res.status(200).json({
            message: "delete category successfull",
            success: true
        })

    } catch (error) {
        return sendServerError(res)
    }
}


// $. update api for category 

// export const categoryupdate = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const categoryupdate = await categoryModel.findByIdAndUpdate(id, req.body);

//         if (!categoryupdate) {
//             return res.status(409).json({
//                 message: "category not found",
//                 success: false
//             })
//         }

//         res.status(201).json({
//             message: "update category succesfull ",
//             success: true
//         })

//     } catch (error) {
//         res.status(500).json({
//             message: "update category not succesfull ",
//             success: false
//         })
//     }
// }

// 5 get id category 

export const readbyid = async (req, res) => {
    try {

        const { id } = req.params
        const categoryID = await categoryModel.findById(id);
        if (!categoryID) {
            return sendNotFound(res)
        }
        res.status(200).json({
            success: true,
            message: "category Id found ",
            categoryID
        })

    } catch (error) {
        sendServerError(res)
    }
}


// category id update 

export const edit = async (req, res) => {
    try {

        const { id } = req.params;
        const { name, slug } = req.body;

        const update = {}
        if (name) {
            const categoryedit = await categoryModel.findOne({ name: name, _id: { $ne: id } });

            if (categoryedit) {
                return sendConflict(res, "category name already exist");
            }

            update.name = name;
            update.slug = slug;
        }

        if (req.file) {
            update.img = req.file.path;
        }

        const updated = await categoryModel.findByIdAndUpdate(
            { _id: id },
            { $set: update },
            { new: true }
        )
        if (!updated) {
            return sendNotFound(res, "category not found");
        }
        return sendSuccess(res, "update category data ")

    } catch (error) {
        console.log(error.message)
        return sendServerError(res)
    }

}


export const updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const category = await categoryModel.findById(id);

        if (!category) return sendNotFound(res, "category not found")

        await categoryModel.findByIdAndUpdate(
            { _id: id },
            {
                $set: {
                    status: !category.status
                }
            },

        )

        return sendSuccess(res, "category status update")


    } catch (error) {
        console.log(error.message);
        return sendServerError(res);
    }
};