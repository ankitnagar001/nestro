import jwt from "jsonwebtoken"
import { sendServerError } from "../utils/respose.js"
import userModel from "../model/user_model.js"

async function protect(req, res, next) {
    try {

        let token = null
        if (req.cookies && req.cookies.jwt) {
            token = req.cookies.jwt
        }

        if (!token && req.headers.authorization) {
            token = req.headers.authorization.startsWith("Bearer ")
                ? req.headers.authorization.split(" ")[1]
                : req.headers.authorization
        }

        if (!token) {
            return res.status(401).json({
                message: "unauthorized",
                success: false
            })
        }

        let decoded = jwt.verify(token, process.env.TOKEN_SECRET)
        const user = await userModel.findById(decoded.id).select("-password")
        if (!user) {
            return res.status(401).json({
                message: "unauthorized",
                success: false
            })
        }
        req.user = user

        next()
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token",
            success: false
        })
    }
}


const authorized = (...roles) => {
    const allowed = roles.map((r) => r.toLowerCase())
    return (req, res, next) => {
        if (!req.user || !allowed.includes(req.user.role?.toLowerCase())) {
            return res.status(403).json({
                message: "Forbidden",
                success: false
            })
        }
        next()
    }
}

export { protect, authorized }