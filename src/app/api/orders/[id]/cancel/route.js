import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

export async function PUT(req, { params }) {
    try {
        await dbConnect();

        const { cancelReason } = await req.json();

        if (!cancelReason) {
            return NextResponse.json({ success: false, error: "Cancellation reason is required" }, { status: 400 });
        }

        const id = await params.id;
        const order = await Order.findById(id);

        if (!order) {
            return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
        }

        // Only allow cancellation if the order is Pending or Confirmed
        if (order.status !== "Pending" && order.status !== "Confirmed") {
            return NextResponse.json({ success: false, error: "Order cannot be cancelled at this stage" }, { status: 400 });
        }

        order.status = "Cancelled";
        order.cancelReason = cancelReason;
        order.cancelledAt = new Date();

        await order.save();

        return NextResponse.json({ success: true, message: "Order cancelled successfully", order });

    } catch (error) {
        console.error("Order Cancellation Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
