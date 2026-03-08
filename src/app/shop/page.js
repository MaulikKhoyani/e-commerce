import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";
import Category from "@/models/Category";
import { ChevronDown, ChevronRight } from "lucide-react";
import styles from "./shop.module.css";

export default async function ShopPage({ searchParams }) {
    const { category: categorySlug, subCategory, search, filter } = await searchParams;
    await dbConnect();

    let query = {};
    if (search) {
        query.title = { $regex: search, $options: "i" };
    }
    if (filter === "new") {
        query.isFeatured = true;
    }
    let currentCategory = null;

    const allCategories = await Category.find({}).sort({ name: 1 });

    if (categorySlug) {
        currentCategory = await Category.findOne({ slug: categorySlug });
        if (currentCategory) {
            query.category = currentCategory._id;
            if (subCategory) {
                query.subCategory = subCategory;
            }
        }
    }

    const products = await Product.find(query).populate("category").sort({ createdAt: -1 });

    return (
        <>
            <Navbar />
            <main className="container py-xl" style={{ marginTop: "100px" }}>
                <div className={styles.shopHeader}>
                    <h1>
                        {filter === "new" ? "New & Trending Arrivals" :
                            (subCategory ? `${subCategory} in ${currentCategory?.name}` :
                                (currentCategory ? currentCategory.name : "Exclusive Collection"))}
                    </h1>
                    <p>
                        {filter === "new" ? "Explore our latest handpicked styles and trending fashion favorites." :
                            (currentCategory ? currentCategory.description : "Browse our full range of premium women's wear, from ethnic sarees to modern kurtis.")}
                    </p>
                </div>

                <div className={styles.shopLayout}>
                    <aside className={styles.filters}>
                        <div className={styles.filterSection}>
                            <h3>Categories</h3>
                            <ul className={styles.filterList}>
                                <li>
                                    <Link href="/shop" className={!categorySlug ? styles.activeFilter : ""}>All Collections</Link>
                                </li>
                                {allCategories.map(cat => (
                                    <li key={cat._id} className={styles.categoryItem}>
                                        <Link
                                            href={`/shop?category=${cat.slug}`}
                                            className={`${styles.categoryLink} ${categorySlug === cat.slug ? styles.activeFilter : ""}`}
                                        >
                                            <span>{cat.name}</span>
                                            {cat.subCategories && cat.subCategories.length > 0 && (
                                                categorySlug === cat.slug ? <ChevronDown size={14} /> : <ChevronRight size={14} />
                                            )}
                                        </Link>
                                        {/* Show subcategories if this is the active category */}
                                        {categorySlug === cat.slug && cat.subCategories && cat.subCategories.length > 0 && (
                                            <ul className={styles.subFilterList}>
                                                {cat.subCategories.map((sc, i) => (
                                                    <li key={i}>
                                                        <Link
                                                            href={`/shop?category=${cat.slug}&subCategory=${encodeURIComponent(sc)}`}
                                                            className={`${styles.activeSubFilterLink} ${subCategory === sc ? styles.activeSubFilter : ""}`}
                                                        >
                                                            • {sc}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </aside>

                    <div className={styles.productGrid}>
                        {products.length > 0 ? (
                            products.map((prod) => (
                                <ProductCard key={prod._id} product={JSON.parse(JSON.stringify(prod))} />
                            ))
                        ) : (
                            <div className={styles.noResults}>
                                <div className={styles.emptyStateContainer}>
                                    <p>No products found in this{subCategory ? " sub-" : " "}category yet. Check back soon!</p>
                                    <a href="/shop" className="btn btn-primary">Browse All Products</a>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
            <Footer />
        </>
    );
}
