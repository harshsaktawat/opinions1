import mongoose from "mongoose";

type ConnectionObject = {
    isConnected?: number
}

const connection: ConnectionObject = {}

async function dbConnect(): Promise<void> {
    if (connection.isConnected) {
        console.log("Already connected to database");
        return  // ✅ Bug 1 fix
    }

    try {
        const db = await mongoose.connect(process.env.MONGODB_URI || '', {})  // ✅ Bug 2 fix
        connection.isConnected = db.connections[0].readyState
        console.log("DB Connected Successfully")

    } catch (error) {
        console.error("Database connection failed", error);
        process.exit(1)
    }
}

export default dbConnect  // ✅ yeh pehle se sahi tha