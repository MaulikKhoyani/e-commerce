import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Complaint from "@/models/Complaint";

// PATCH update complaint status
export async function PATCH(req, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const { status } = await req.json();

        const updatedComplaint = await Complaint.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        );

        if (!updatedComplaint) {
            return NextResponse.json({ success: false, error: "Complaint not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, complaint: updatedComplaint });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
