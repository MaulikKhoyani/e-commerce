import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Category from "@/models/Category";

export async function GET() {
    try {
        await dbConnect();

        // Total Revenue calculation from Delivered orders
        const revenueResult = await Order.aggregate([
            { $match: { status: "Delivered" } },
            { $group: { _id: null, totalRevenue: { $sum: "$total" } } }
        ]);
        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

        // Total Orders count
        const totalOrders = await Order.countDocuments();

        // Active Categories count
        const totalCategories = await Category.countDocuments();

        // New Customers (simplified as unique orders count for now, or just total orders if user table isn't clear)
        // In this schema, we don't have a separate user model yet, so let's use Total Products as an alternative stat
        const totalProducts = await Product.countDocuments();

        // Recent Orders (last 5)
        const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5);

        return NextResponse.json({
            stats: [
                { name: "Total Revenue", value: `$${totalRevenue.toLocaleString()}`, icon: "DollarSign", color: "#10b981" },
                { name: "Total Orders", value: totalOrders.toString(), icon: "ShoppingBag", color: "#3b82f6" },
                { name: "Active Categories", value: totalCategories.toString(), icon: "FolderTree", color: "#f59e0b" },
                { name: "Total Products", value: totalProducts.toString(), icon: "TrendingUp", color: "#8b5cf6" },
            ],
            recentOrders
        });
    } catch (error) {
        console.error("Dashboard Stats API Error:", error);
        return NextResponse.json({ error: "Failed to fetch dashboard statistics" }, { status: 500 });
    }
}
