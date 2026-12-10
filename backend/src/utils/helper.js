import jwt from "jsonwebtoken"

function generateToken(id) {
    const token = jwt.sign({
        id:id
    }, process.env.TOKEN_SECRET, { expiresIn: "7d" });

    return token

}

export {generateToken}