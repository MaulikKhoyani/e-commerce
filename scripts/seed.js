const mongoose = require('mongoose');

// We'll use a local requirement for models to avoid Next.js import issues in a standalone script
const CategorySchema = new mongoose.Schema({
    name: String,
    slug: String,
    image: String,
    description: String,
    metaTitle: String,
    metaDescription: String
}, { timestamps: true });

const ProductSchema = new mongoose.Schema({
    title: String,
    slug: String,
    description: String,
    price: Number,
    images: [String],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    attributes: {
        sizes: [String],
        colors: [String]
    },
    stock: Number,
    isFeatured: Boolean,
    seo: {
        title: String,
        description: String
    }
}, { timestamps: true });

const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);

const MONGODB_URI = "mongodb+srv://admin_ecommerce:Maulik%401010%24@cluster0.xrs49gf.mongodb.net/aura_fashion?retryWrites=true&w=majority&appName=Cluster0";

async function seed() {
    if (MONGODB_URI.includes('<db_password>')) {
        console.error("ERROR: Please replace <db_password> in the script or .env.local first!");
        process.exit(1);
    }

    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to MongoDB for seeding...");

        // Clear existing
        await Category.deleteMany({});
        await Product.deleteMany({});

        // Create Categories
        const categories = await Category.insertMany([
            {
                name: "Designer Sarees",
                slug: "designer-sarees",
                image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
                description: "Elegant silk and georgette sarees for every occasion.",
                metaTitle: "Buy Designer Sarees Online | Aura Fashion",
                metaDescription: "Explore our premium collection of designer sarees."
            },
            {
                name: "Premium Kurtas",
                slug: "premium-kurtas",
                image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
                description: "Handcrafted kurtas with intricate embroidery.",
                metaTitle: "Latest Women Kurtas Online | Best Price & Quality",
                metaDescription: "Shop the best quality women's kurtas at Aura Fashion."
            },
            {
                name: "Bridal Lehengas",
                slug: "bridal-lehengas",
                image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80",
                description: "Exquisite lehengas for your special day.",
                metaTitle: "Bridal Lehengas Collection 2026 | Aura Fashion",
                metaDescription: "Find your dream wedding lehenga here."
            }
        ]);

        // Create Products
        await Product.insertMany([
            {
                title: "Midnight Blue Silk Saree",
                slug: "midnight-blue-silk-saree",
                description: "A luxurious pure silk saree featuring gold zari borders. Perfect for weddings and gala events.",
                price: 129.99,
                images: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"],
                category: categories[0]._id,
                attributes: { sizes: ["One Size"], colors: ["Blue", "Gold"] },
                stock: 15,
                isFeatured: true,
                seo: { title: "Midnight Blue Silk Saree | Best Ethnic Wear", description: "The best quality silk saree at an unbeatable price." }
            },
            {
                title: "Embroidered Cotton Kurta",
                slug: "embroidered-cotton-kurta",
                description: "Breathable cotton kurta with floral hand embroidery. Ideal for summer afternoons.",
                price: 45.00,
                images: ["https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80"],
                category: categories[1]._id,
                attributes: { sizes: ["S", "M", "L", "XL"], colors: ["Peach", "White"] },
                stock: 50,
                isFeatured: true,
                seo: { title: "Women's Embroidered Cotton Kurta | Aura Fashion", description: "Lightweight and stylish cotton kurta." }
            },
            {
                title: "Royal Crimson Bridal Lehenga",
                slug: "royal-crimson-bridal-lehenga",
                description: "A heavy velvet lehenga with royal motifs and mirror work. The masterpiece of our collection.",
                price: 899.00,
                images: ["https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80"],
                category: categories[2]._id,
                attributes: { sizes: ["M", "L"], colors: ["Crimson Red"] },
                stock: 5,
                isFeatured: true,
                seo: { title: "Buy Royal Crimson Bridal Lehenga | Aura Fashion", description: "Top quality bridal wear for your big day." }
            }
        ]);

        console.log("Database seeded successfully with 3 categories and 3 products!");
        process.exit(0);
    } catch (err) {
        console.error("Seeding failed:", err);
        process.exit(1);
    }
}

seed();
