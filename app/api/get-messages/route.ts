import { getServerSession } from "next-auth";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { User } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import mongoose from "mongoose";

export async function GET(request: Request) {
    await dbConnect()

    const session = await getServerSession(authOptions)

    console.log("SESSION:", JSON.stringify(session))  // debug ke liye

    if (!session || !session.user) {
        return Response.json({
            success: false,
            message: "Not Authenticated"
        }, { status: 401 })
    }

    const user = session.user as User
    const userId = new mongoose.Types.ObjectId(user._id)

    try {
        const userWithMessages = await UserModel.aggregate([
            { $match: { _id: userId } },          // ye mongodb kin aggeragate pipline he 
            { $unwind: { 
                path: '$messages', 
                preserveNullAndEmptyArrays: true 
            }},
            { $sort: { 'messages.createdAt': -1 } },
            { $group: { _id: '$_id', messages: { $push: '$messages' } } }
        ])

        if (!userWithMessages || userWithMessages.length === 0) {
            return Response.json({
                success: true,
                messages: []                     
            }, { status: 200 })
        }

        return Response.json({
            success: true,
            messages: userWithMessages[0].messages ?? []  
        }, { status: 200 })

    } catch (error) {
        console.error("Error getting messages:", error)
        return Response.json({
            success: false,
            message: "Error getting messages"
        }, { status: 500 })
    }
}