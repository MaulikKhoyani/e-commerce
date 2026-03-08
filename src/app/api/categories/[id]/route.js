import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Category from "@/models/Category";

export async function PUT(request, { params }) {
    await dbConnect();
    const { id } = await params;
    try {
        const body = await request.json();
        console.log("Updating category", id, "with body:", body);
        const category = await Category.findByIdAndUpdate(id, { $set: body }, { new: true }).lean();
        if (!category) {
            return NextResponse.json({ error: "Category not found" }, { status: 404 });
        }
        console.log("Category updated successfully:", category);
        return NextResponse.json(category);
    } catch (error) {
        console.error("PUT Category Error:", error);
        return NextResponse.json({ error: "Failed to update category" }, { status: 400 });
    }
}

export async function DELETE(request, { params }) {
    await dbConnect();
    const { id } = await params;
    try {
        const category = await Category.findByIdAndDelete(id);
        if (!category) {
            return NextResponse.json({ error: "Category not found" }, { status: 404 });
        }
        return NextResponse.json({ message: "Category deleted successfully" });
    } catch (error) {
        return NextResponse.json({ error: "Failed to delete category" }, { status: 400 });
    }
}
