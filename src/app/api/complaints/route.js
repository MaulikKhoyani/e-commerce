import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Complaint from "@/models/Complaint";

// GET all complaints
export async function GET() {
    try {
        await dbConnect();
        const complaints = await Complaint.find({}).sort({ createdAt: -1 });
        return NextResponse.json({ success: true, complaints });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// POST new complaint (for reference, though not requested yet)
export async function POST(req) {
    try {
        await dbConnect();
        const body = await req.json();
        const complaintId = `CMP-${Math.floor(1000 + Math.random() * 9000)}`;
        const newComplaint = new Complaint({
            ...body,
            complaintId
        });
        await newComplaint.save();
        return NextResponse.json({ success: true, complaintId: newComplaint.complaintId });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
