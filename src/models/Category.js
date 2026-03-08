import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema({
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    image: String,
    description: String,
    subCategories: [String],
    metadata: {
        title: String,
        description: String,
    },
}, {
    timestamps: true,
    strict: false
});

// Force refresh model to handle Next.js hot-reloading schema issues
if (mongoose.models.Category) {
    delete mongoose.models.Category;
}

const Category = mongoose.model("Category", CategorySchema);
export default Category;
