import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: String,
    price: { type: Number, required: true },
    images: [String],
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    subCategory: String,
    attributes: {
        sizes: [String],
        colors: [String],
    },
    stock: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    seo: {
        title: String,
        description: String,
    },
    reviews: [{
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String, required: true },
        customerName: String,
        orderId: String,
        date: { type: Date, default: Date.now }
    }]
}, {
    timestamps: true,
    strict: false
});

const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);
export default Product;
