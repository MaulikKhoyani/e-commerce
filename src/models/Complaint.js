import mongoose from "mongoose";

const ComplaintSchema = new mongoose.Schema({
    complaintId: { type: String, required: true, unique: true },
    customer: { type: String, required: true },
    subject: { type: String, required: true },
    description: String,
    orderId: String,
    status: {
        type: String,
        enum: ["Open", "In Progress", "Resolved", "Rejected"],
        default: "Open"
    },
}, {
    timestamps: true
});

const Complaint = mongoose.models.Complaint || mongoose.model("Complaint", ComplaintSchema);
export default Complaint;
