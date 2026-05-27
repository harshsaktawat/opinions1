import NextAuth from "next-auth";
import { authOptions } from "./options";  // ✅ yahi sahi hai

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }