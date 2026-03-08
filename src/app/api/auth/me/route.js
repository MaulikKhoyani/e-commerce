import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export const dynamic = "force-dynamic";

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || "default_jwt_secret_aura_fashion_2024"
);

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("aura_token")?.value;

        if (!token) {
            console.log("Auth Check: No token found");
            return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { payload } = await jwtVerify(token, JWT_SECRET);
        console.log("Auth Check: Valid token for user", payload.userId);

        await dbConnect();
        const user = await User.findById(payload.userId).select("-password");

        if (!user) {
            return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, user });
    } catch (error) {
        console.error("Auth Me Error:", error);
        return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 });
    }
}
