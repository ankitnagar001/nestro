import mongoose from "mongoose";

async function connectdb() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("db connect successfull");
    } catch (error) {
        console.error("db connection error:", error.message);
        process.exit(1);
    }
}

export default connectdb;
