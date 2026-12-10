import cartModel from "../model/cart.model.js"
import { sendBadRequest, sendServerError, sendSuccess } from "../utils/respose.js";

const formatCart = async (userId) => {
    const latest_cart = await cartModel
        .find({ userId })
        .populate("pid", "name salePrice originalPrice thumbnail");
    return latest_cart.filter((item) => item.pid !== null);
};

const create = async (req, res) => {
    try {
        const { cartItem, userId } = req.body
        if (!userId) return sendBadRequest(res, "userId is required");

        if (Array.isArray(cartItem)) {
            for (let cartItems of cartItem) {
                if (!cartItems?.id) continue;
                const cart = await cartModel.findOne({
                    userId: userId,
                    pid: cartItems.id
                });
                if (cart) {
                    cart.qty += Number(cartItems.qty) || 1;
                    await cart.save();
                } else {
                    await cartModel.create({
                        userId: userId,
                        pid: cartItems.id,
                        qty: Number(cartItems.qty) || 1
                    })
                }
            }
        }

        const latest_cart = await formatCart(userId);

        res.status(200).json({
            message: "Cart synced",
            success: true,
            latest_cart
        })

    } catch (error) {
        console.log(error.message)
        sendServerError(res)
    }
}

export const addToCart = async (req, res) => {
    try {
        const { userId, pid, qty } = req.body;
        if (!userId || !pid) return sendBadRequest(res, "userId and pid are required");

        const cart = await cartModel.findOne({ userId, pid });
        if (cart) {
            cart.qty += Number(qty) || 1;
            await cart.save();
        } else {
            await cartModel.create({ userId, pid, qty: Number(qty) || 1 });
        }

        const latest_cart = await formatCart(userId);

        res.status(200).json({
            success: true,
            message: "Product added to cart",
            latest_cart
        });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateCartQty = async (req, res) => {
    try {
        const { userId, pid, qty } = req.body;
        if (!userId || !pid) return sendBadRequest(res, "userId and pid are required");

        if (Number(qty) <= 0) {
            await cartModel.findOneAndDelete({ userId, pid });
        } else {
            await cartModel.findOneAndUpdate({ userId, pid }, { $set: { qty: Number(qty) } });
        }

        const latest_cart = await formatCart(userId);
        return res.status(200).json({ success: true, message: "Cart updated", latest_cart });
    } catch (error) {
        return sendServerError(res);
    }
};

export const removeFromCartDb = async (req, res) => {
    try {
        const { userId, pid } = req.body;
        if (!userId || !pid) return sendBadRequest(res, "userId and pid are required");
        await cartModel.findOneAndDelete({ userId, pid });
        const latest_cart = await formatCart(userId);
        return res.status(200).json({ success: true, message: "Item removed", latest_cart });
    } catch (error) {
        return sendServerError(res);
    }
};

export const clearCartDb = async (req, res) => {
    try {
        const { userId } = req.params;
        await cartModel.deleteMany({ userId });
        return sendSuccess(res, "Cart cleared");
    } catch (error) {
        return sendServerError(res);
    }
};

export {
    create,
}