import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema({
    orderId: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    customer: {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        address: { type: String, required: true },
        city: { type: String, required: true },
        postalCode: { type: String, required: true },
    },
    items: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        title: String,
        price: Number,
        quantity: Number,
        selectedSize: String,
        image: String
    }],
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    coupon: String,
    total: { type: Number, required: true },
    status: {
        type: String,
        enum: ["Pending", "Confirmed", "Shipped", "Delivered", "Done", "Cancelled"],
        default: "Pending"
    },
    cancelReason: { type: String },
    cancelledAt: { type: Date },
    paymentMethod: { type: String, default: "COD" },
}, {
    timestamps: true
});

const Order = mongoose.models.Order || mongoose.model("Order", OrderSchema);
export default Order;
