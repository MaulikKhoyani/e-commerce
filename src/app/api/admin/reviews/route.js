import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";
import mongoose from "mongoose";

export async function GET() {
    try {
        await dbConnect();

        // Fetch all products to ensure we don't miss any reviews
        const products = await Product.find({}).select("title images reviews slug");

        let allReviews = [];

        products.forEach(product => {
            if (product.reviews && product.reviews.length > 0) {
                product.reviews.forEach(review => {
                    const reviewObj = review.toObject ? review.toObject() : review;
                    allReviews.push({
                        ...reviewObj,
                        _id: reviewObj._id ? reviewObj._id.toString() : null,
                        productTitle: product.title,
                        productImage: product.images?.[0],
                        productId: product._id ? product._id.toString() : null,
                        productSlug: product.slug
                    });
                });
            }
        });

        // Sort by date descending
        allReviews.sort((a, b) => {
            const dateA = a.date ? new Date(a.date) : new Date(0);
            const dateB = b.date ? new Date(b.date) : new Date(0);
            return dateB - dateA;
        });

        return NextResponse.json({ success: true, reviews: allReviews });
    } catch (error) {
        console.error("GET Admin Reviews Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function DELETE(req) {
    try {
        await dbConnect();
        const { searchParams } = new URL(req.url);
        const productId = searchParams.get("productId");
        const reviewId = searchParams.get("reviewId");

        if (!productId || !reviewId) {
            return NextResponse.json({ success: false, error: "Missing productId or reviewId" }, { status: 400 });
        }

        // Validate IDs before casting to avoid runtime errors
        if (!mongoose.Types.ObjectId.isValid(productId) || !mongoose.Types.ObjectId.isValid(reviewId)) {
            return NextResponse.json({ success: false, error: "Invalid ID format" }, { status: 400 });
        }

        const product = await Product.findByIdAndUpdate(
            productId,
            { $pull: { reviews: { _id: new mongoose.Types.ObjectId(reviewId) } } },
            { new: true }
        );

        if (!product) {
            return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("DELETE Admin Review Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
