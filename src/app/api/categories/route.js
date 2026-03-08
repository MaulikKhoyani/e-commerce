import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Category from "@/models/Category";

export async function GET() {
    await dbConnect();
    try {
        const categories = await Category.find({}).lean().sort({ createdAt: -1 });
        console.log("DB RAW CATEGORIES:", JSON.stringify(categories));
        return NextResponse.json(categories);
    } catch (error) {
        console.error("GET Categories Error:", error);
        return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
    }
}

export async function POST(request) {
    await dbConnect();
    try {
        const body = await request.json();
        console.log("Creating category with body:", body);
        const category = new Category(body);
        await category.save();
        console.log("Category created successfully:", category);
        return NextResponse.json(category, { status: 201 });
    } catch (error) {
        console.error("Category creation error:", error);
        return NextResponse.json({ error: "Failed to create category" }, { status: 400 });
    }
}
