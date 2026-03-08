import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

// GET all orders (for admin)
export async function GET() {
    try {
        await dbConnect();
        const orders = await Order.find({}).sort({ createdAt: -1 });
        return NextResponse.json({ success: true, orders });
    } catch (error) {
        console.error("GET Orders Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// POST new order
export async function POST(req) {
    try {
        await dbConnect();
        const body = await req.json();
        console.log("Incoming Order Body:", JSON.stringify(body, null, 2));

        // Generate a simple Order ID
        const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

        const newOrder = new Order({
            ...body,
            orderId,
            status: "Pending"
        });

        await newOrder.save();

        return NextResponse.json({
            success: true,
            message: "Order placed successfully",
            orderId: newOrder.orderId
        });
    } catch (error) {
        console.error("POST Order Error details:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
