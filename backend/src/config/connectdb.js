import mongoose from "mongoose"

function connectdb() {
    try {
        mongoose.connect(process.env.DATABASE_URL)
        console.log("db connect successfull")
    } catch (error) {
        process.exit(1)
    }
}

export default connectdb;