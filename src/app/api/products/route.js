import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";

export async function GET(request) {
    await dbConnect();
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search");

        let query = {};
        if (search) {
            query.title = { $regex: search, $options: "i" };
        }

        const products = await Product.find(query).sort({ createdAt: -1 }).populate("category").lean();
        return NextResponse.json(products);
    } catch (error) {
        console.error("GET Products Error:", error);
        return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
    }
}

export async function POST(request) {
    await dbConnect();
    try {
        const body = await request.json();
        const product = await Product.create(body);
        return NextResponse.json(product, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Failed to create product" }, { status: 400 });
    }
}
