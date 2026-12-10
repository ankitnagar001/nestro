import express from "express";
import { Alluser, changePassword, create, deleteById, forgotPassword, getProfile, login, logout, resendOtp, resetPassword, updateProfile, userid, userStatusUpdate, verifyOtp } from "../controllers/users_controllers.js";
import { authorized, protect } from "../middleware/protect.js";

const users = express.Router()

users.post("/create", create);
users.post("/verify-otp", verifyOtp)
users.post("/resend-otp", resendOtp)
users.post("/login", login)
users.post("/logout", logout)
users.post("/forgot-password", forgotPassword)
users.post("/reset-password", resetPassword)


// get api 

users.get("/alluser", Alluser)
users.delete("/delete/:id", protect, authorized("admin", "superAdmin"), deleteById)
users.patch("/status-update/:id", protect, authorized("admin", "superAdmin"), userStatusUpdate)

users.get("/user/:id", protect, userid)
users.get("/get-me", protect, getProfile)
users.put("/update-profile", protect, updateProfile)
users.put("/change-password", protect, changePassword)

export default users