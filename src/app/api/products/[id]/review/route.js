import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";
import mongoose from "mongoose";

export async function POST(req, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const { rating, comment, customerName, orderId } = await req.json();

        if (!rating || !comment) {
            return NextResponse.json({ success: false, error: "Rating and comment are required" }, { status: 400 });
        }

        // Try to find by ID if it's a valid ObjectId, otherwise use slug
        const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };

        const product = await Product.findOneAndUpdate(
            query,
            {
                $push: {
                    reviews: {
                        _id: new mongoose.Types.ObjectId(), // Ensure unique ID
                        rating,
                        comment,
                        customerName,
                        orderId,
                        date: new Date()
                    }
                }
            },
            { new: true }
        );

        if (!product) {
            return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, reviews: product.reviews });
    } catch (error) {
        console.error("POST Review Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
