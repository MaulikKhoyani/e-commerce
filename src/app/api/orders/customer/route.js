import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

export async function GET(req) {
    try {
        await dbConnect();
        const { searchParams } = new URL(req.url);
        const ids = searchParams.get("ids");
        const userId = searchParams.get("userId");

        if (!ids && !userId) {
            return NextResponse.json({ success: true, orders: [] });
        }

        let query = { $or: [] };

        if (userId && mongoose.Types.ObjectId.isValid(userId)) {
            // Priority 1: Orders explicitly owned by this user
            query.$or.push({ user: new mongoose.Types.ObjectId(userId) });

            // Priority 2: Orders in the guest list that are NOT claimed by anyone else yet
            if (ids) {
                query.$or.push({
                    orderId: { $in: ids.split(",") },
                    user: { $exists: false }
                });
            }
        } else if (ids) {
            // Guest mode: Only return orders in the list that are NOT claimed by any user
            query.$or.push({
                orderId: { $in: ids.split(",") },
                user: { $exists: false }
            });
        }

        // If no valid conditions were added to $or, return empty
        if (query.$or.length === 0) {
            return NextResponse.json({ success: true, orders: [] });
        }

        const orders = await Order.find(query).sort({ createdAt: -1 });

        return NextResponse.json({ success: true, orders });
    } catch (error) {
        console.error("GET Customer Orders Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
