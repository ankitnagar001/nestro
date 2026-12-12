import userModel from "../model/user_model.js"
import { sendBadRequest, sendConflict, sendCreated, sendNotFound, sendServerError, sendSuccess } from "../utils/respose.js"
import Cryptr from "cryptr"
import sendOtpMail from "../utils/sendOtpmail.js";
import { generateToken } from "../utils/helper.js";

//  ye wo jisse passwoed encrpt honge
const cryptr = new Cryptr(process.env.SECRET_KEY);



const create = async (req, res) => {
    try {

        const { name, email, password } = req.body
        if (!name || !email || !password) return sendBadRequest(res)
        const users = await userModel.findOne({ email: email });
        if (users) return sendConflict(res, "email already register")
        const encrypted_password = cryptr.encrypt(password);
        const otp = Math.floor(100000 + Math.random() * 900000)
        const otpExpire = Date.now() + 10 * 60 * 1000;
        const mailResult = await sendOtpMail(email, otp);
        await userModel.create({
            name, email, password: encrypted_password, otp, otpExpire
        })

        return res.status(201).json({
            success: true,
            message: "user register successfull",
            ...(mailResult?.previewUrl ? { previewUrl: mailResult.previewUrl } : {})
        })

    } catch (error) {
        console.log(error.message)
        return sendServerError(res, error.message)
    }

}
// 2 verify otp

const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await userModel.findOne({ email });
        if (!user) return sendBadRequest(res, "user not found");
        if (otp != user.otp) return sendBadRequest(res, "invaild otp");
        if (user.otpExpire < Date.now()) return sendBadRequest(res, "expire otp");
        user.isVerified = true
        user.otp = undefined
        user.otpExpire = undefined
        await user.save();
        return sendSuccess(res, "otp is verify")

    } catch (error) {
        sendServerError(res)
    }
}

// resend otp 

const resendOtp = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await userModel.findOne({ email });
        if (!user) return sendBadRequest(res);
        const otp = Math.floor(100000 + Math.random() * 900000);
        user.otp = otp;
        user.otpExpire = Date.now() + 10 * 60 * 1000;
        const mailResult = await sendOtpMail(email, otp)
        await user.save()
        return res.status(200).json({
            success: true,
            message: "otp send succssfull",
            ...(mailResult?.previewUrl ? { previewUrl: mailResult.previewUrl } : {})
        })

    } catch (error) {
        sendServerError(res)
    }

}

const getCookieOptions = () => {
    const isProd = process.env.NODE_ENV === "production";
    return {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        path: "/",
    };
};

// login api 

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return sendBadRequest(res)
        const user = await userModel.findOne({ email });
        if (!user) return sendNotFound(res, "email not register")
        const decrypted_Password = cryptr.decrypt(user.password);
        if (decrypted_Password != password) {
            return sendBadRequest(res, "invaild password")
        }

        // Check verification
        if (!user.isVerified) {

            const otp = Math.floor(100000 + Math.random() * 900000);

            user.otp = otp;
            user.otpExpire = Date.now() + 10 * 60 * 1000;

            await user.save();

            const mailResult = await sendOtpMail(user.email, otp);

            return res.status(403).json({
                success: false,
                isVerified: false,
                email: user.email,
                message: "Your email is not verified. A new OTP has been sent.",
                ...(mailResult?.previewUrl ? { previewUrl: mailResult.previewUrl } : {})
            });
        }

        const token = generateToken(user.id)

        res.cookie('jwt', token, {
            maxAge: 7 * 24 * 60 * 60 * 1000,
            ...getCookieOptions(),
        });

        const safeUser = user.toObject();
        delete safeUser.password;

        res.status(200).json({
            message: "Login successfull",
            success: true,
            user: safeUser
        })

    } catch (error) {
        return sendServerError(res)
    }

}

// profile get me 

const getProfile = (req, res) => {
    try {
        const user = req.user || []
        res.status(200).json({
            message: "Find User profile",
            success: true,
            user
        })
    } catch (error) {
        sendServerError(res)
    }

}

// user alll user only admin 

const Alluser = async (req, res) => {
    try {
        const user = await userModel.find().select("-password").sort({ createdAt: -1 })

        res.status(200).json({
            message: "find all users",
            success: true,
            data: user
        })

    } catch (error) {
        sendServerError(res)
    }

}

// user id get 

const userid = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await userModel.findById(id).select("-password");
        if (!user) return sendNotFound(res, "user not found")
        return res.status(200).json({
            success: true,
            message: "user find",
            user
        })
    } catch (error) {
        return sendServerError(res)
    }
}

// user status toggle (admin)
const userStatusUpdate = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await userModel.findById(id);
        if (!user) return sendNotFound(res, "user not found");
        await userModel.findByIdAndUpdate(id, { $set: { status: !user.status } });
        return sendSuccess(res, "user status updated");
    } catch (error) {
        return sendServerError(res);
    }
}

// update user profile & address
const updateProfile = async (req, res) => {
    try {
        const { name, mobile, address } = req.body;
        const update = {};
        if (name) update.name = name;
        if (mobile !== undefined) update.mobile = mobile;
        if (Array.isArray(address)) update.address = address;

        const updated = await userModel.findByIdAndUpdate(
            req.user._id,
            { $set: update },
            { new: true }
        ).select("-password");

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updated
        });
    } catch (error) {
        return sendServerError(res);
    }
}

// change password
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword || newPassword.length < 6) {
            return sendBadRequest(res, "Valid current and new password (min 6 chars) required");
        }
        const user = await userModel.findById(req.user._id);
        if (!user) return sendNotFound(res, "User not found");
        const decrypted = cryptr.decrypt(user.password);
        if (decrypted !== currentPassword) {
            return sendBadRequest(res, "Current password is incorrect");
        }
        user.password = cryptr.encrypt(newPassword);
        await user.save();
        return sendSuccess(res, "Password updated successfully");
    } catch (error) {
        return sendServerError(res);
    }
}

// forgot password - send OTP
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return sendBadRequest(res, "Email is required");

        const user = await userModel.findOne({ email: email.toLowerCase().trim() });
        if (!user) return sendNotFound(res, "Email not registered");

        const otp = Math.floor(100000 + Math.random() * 900000);
        user.otp = otp;
        user.otpExpire = Date.now() + 10 * 60 * 1000;
        await user.save();

        const mailResult = await sendOtpMail(user.email, otp);

        return res.status(200).json({
            success: true,
            message: "Password reset OTP sent to your email",
            ...(mailResult?.previewUrl ? { previewUrl: mailResult.previewUrl } : {})
        });
    } catch (error) {
        console.log("forgotPassword error:", error.message);
        return sendServerError(res, error.message || "Failed to send reset OTP");
    }
};

// reset password with OTP
const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        if (!email || !otp || !newPassword) {
            return sendBadRequest(res, "Email, OTP and new password are required");
        }
        if (newPassword.length < 6) {
            return sendBadRequest(res, "Password must be at least 6 characters");
        }

        const user = await userModel.findOne({ email: email.toLowerCase().trim() });
        if (!user) return sendNotFound(res, "User not found");

        if (!user.otp || String(otp).trim() !== String(user.otp)) {
            return sendBadRequest(res, "Invalid OTP");
        }
        if (!user.otpExpire || user.otpExpire < Date.now()) {
            return sendBadRequest(res, "OTP expired. Please request a new one");
        }

        user.password = cryptr.encrypt(newPassword);
        user.otp = undefined;
        user.otpExpire = undefined;
        user.isVerified = true;
        await user.save();

        return sendSuccess(res, "Password reset successfully! You can now login.");
    } catch (error) {
        console.log(error.message);
        return sendServerError(res, "Failed to reset password");
    }
};

//  delete api 

const deleteById = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await userModel.findByIdAndDelete(id);

        if (!user) {
            return sendConflict(res, "data not found");
        }

        return sendSuccess(res, "user delete successful");

    } catch (error) {
        return sendServerError(res);
    }
};

//  logout api 

const logout = (req, res) => {
    try {
<<<<<<< HEAD
        res.clearCookie('jwt', {
            httpOnly: true,
            secure: true, // Must match your initialization setup
            sameSite: 'none',
            path: '/'
        });
=======
        res.clearCookie('jwt', getCookieOptions());
>>>>>>> 19b1f77 (production ready proxy cors and cookies)

        sendSuccess(res, "logout successfull")

    } catch (error) {
        sendServerError(res)
    }
}



export {
    create,
    verifyOtp,
    resendOtp,
    login,
    getProfile,
    Alluser,
    deleteById,
    userid,
    logout,
    userStatusUpdate,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword
}
