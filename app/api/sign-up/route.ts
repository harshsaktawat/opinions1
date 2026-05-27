import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import bcrypt from "bcryptjs";
import { sendVerificationEmail } from "@/helpers/sendVerificationEmail";

export async function POST(request: Request) {
    await dbConnect()

    try {
        // Step 1 — Data nikalo request se
        const { username, email, password } = await request.json()

        // Step 2 — Username pehle se verified user mein hai?
        const existingUserVerifiedByUsername = await UserModel.findOne({
            username,
            isVerified: true
        })

        if (existingUserVerifiedByUsername) {
            return Response.json({
                success: false,
                message: "Username already exists"
            }, { status: 400 })
        }

        // Step 3 — Email se dhundho
        const existingUserByEmail = await UserModel.findOne({ email })

        // Step 4 — 6 digit OTP banao
        const verifyCode = Math.floor(100000 + Math.random() * 900000).toString()

        if (existingUserByEmail) {

            // Case 1 — Email mila AUR verified hai
            if (existingUserByEmail.isVerified) {
                return Response.json({
                    success: false,
                    message: "User already exists with this email"
                }, { status: 400 })

            // Case 2 — Email mila lekin verified NAHI
            } else {
                const hashedPassword = await bcrypt.hash(password, 10)
                existingUserByEmail.password = hashedPassword        // ✅ lowercase p
                existingUserByEmail.verifyCode = verifyCode
                existingUserByEmail.verifyCodeExpiry = new Date(Date.now() + 3600000)
                await existingUserByEmail.save()
            }

        // Case 3 — Bilkul naya user
        } else {
            const hashedPassword = await bcrypt.hash(password, 10)
            const expiryDate = new Date()
            expiryDate.setHours(expiryDate.getHours() + 1)

            const newUser = new UserModel({
                username,
                email,
                password: hashedPassword,
                verifyCode,
                verifyCodeExpiry: expiryDate,
                isVerified: false,
                isAcceptingMessage: true,
                messages: []
            })

            await newUser.save()
        }

        // Step 5 — Verification email bhejo
        const emailResponse = await sendVerificationEmail(
            email,
            username,
            verifyCode
        )

        if (!emailResponse.success) {
            return Response.json({
                success: false,
                message: emailResponse.message
            }, { status: 500 })
        }

        // Step 6 — Success!
        return Response.json({
            success: true,
            message: "User registered successfully, please verify your email"
        }, { status: 201 })

    } catch (error) {
        console.error('Error registering user', error)
        return Response.json({
            success: false,
            message: "Error registering user"
        }, { status: 500 })
    }
}