import { Star } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/product/ProductCard";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";
import styles from "./product.module.css";
import AddToCartButton from "./AddToCartButton";

export default async function ProductPage({ params }) {
    const { id: slug } = await params;
    await dbConnect();

    const product = await Product.findOne({ slug }).populate("category");
    if (!product) return <div>Product Not Found</div>;

    const relatedProducts = await Product.find({
        category: product.category?._id,
        _id: { $ne: product._id }
    }).limit(4);

    const productJsonLd = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": product.title,
        "image": product.images,
        "description": product.description,
        "brand": {
            "@type": "Brand",
            "name": "Aura Fashion"
        },
        "offers": {
            "@type": "Offer",
            "url": `https://aura-fashion.vercel.app/product/${product.slug}`,
            "priceCurrency": "USD",
            "price": product.price,
            "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
        }
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
            />
            <Navbar />
            <main className="container py-xl" style={{ marginTop: "100px" }}>
                <div className={styles.productLayout}>
                    {/* Gallery */}
                    <div className={styles.gallery}>
                        {product.images?.map((img, idx) => (
                            <div key={idx} className={styles.imageWrapper}>
                                <img src={img} alt={`${product.title} - view ${idx + 1}`} />
                            </div>
                        ))}
                    </div>

                    {/* Details */}
                    <div className={styles.details}>
                        <p className={styles.category}>{product.category?.name}</p>
                        <h1 className={styles.title}>{product.title}</h1>
                        <p className={styles.price}>${product.price.toFixed(2)}</p>

                        <div className={styles.description}>
                            <h3>Product Details</h3>
                            <p>{product.description}</p>
                        </div>



                        <AddToCartButton product={JSON.parse(JSON.stringify(product))} />

                        <div className={styles.benefits}>
                            <div className={styles.benefitItem}><span>Free Shipping in India</span></div>
                            <div className={styles.benefitItem}><span>7 Day Easy Returns</span></div>
                            <div className={styles.benefitItem}><span>100% Authentic Product</span></div>
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <section className={styles.reviewsSection}>
                    <div className={styles.reviewsHeader}>
                        <h2>Customer Reviews</h2>
                        <div className={styles.ratingSummary}>
                            <div className={styles.avgRating}>
                                {product.reviews?.length > 0
                                    ? (product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length).toFixed(1)
                                    : "0"
                                }
                            </div>
                            <div className={styles.ratingInfo}>
                                <div className={styles.starDisplay}>
                                    {[1, 2, 3, 4, 5].map(s => (
                                        <Star
                                            key={s}
                                            size={16}
                                            fill={s <= (product.reviews?.reduce((acc, r) => acc + r.rating, 0) / product.reviews?.length) ? "#fbbf24" : "none"}
                                            color={s <= (product.reviews?.reduce((acc, r) => acc + r.rating, 0) / product.reviews?.length) ? "#fbbf24" : "#d1d5db"}
                                        />
                                    ))}
                                </div>
                                <span>Based on {product.reviews?.length || 0} reviews</span>
                            </div>
                        </div>
                    </div>

                    <div className={styles.reviewsList}>
                        {product.reviews?.length > 0 ? (
                            product.reviews
                                .sort((a, b) => {
                                    const dateA = a.date ? new Date(a.date) : new Date(0);
                                    const dateB = b.date ? new Date(b.date) : new Date(0);
                                    return dateB - dateA;
                                })
                                .map((review, idx) => (
                                    <div key={idx} className={styles.reviewCard}>
                                        <div className={styles.reviewMeta}>
                                            <div className={styles.starDisplay}>
                                                {[1, 2, 3, 4, 5].map(s => (
                                                    <Star
                                                        key={s}
                                                        size={14}
                                                        fill={s <= review.rating ? "#fbbf24" : "none"}
                                                        color={s <= review.rating ? "#fbbf24" : "#d1d5db"}
                                                    />
                                                ))}
                                            </div>
                                            <strong>{review.customerName}</strong>
                                            <span>• {review.date ? new Date(review.date).toLocaleDateString() : "Recently"}</span>
                                        </div>
                                        <p className={styles.comment}>{review.comment}</p>
                                    </div>
                                ))
                        ) : (
                            <p className={styles.noReviews}>No reviews yet. Be the first to review this product!</p>
                        )}
                    </div>
                </section>

                {/* Related Products */}
                <section className={styles.related}>
                    <h2>You May Also Like</h2>
                    <div className={styles.relatedGrid}>
                        {relatedProducts.map(p => (
                            <ProductCard key={p._id} product={JSON.parse(JSON.stringify(p))} />
                        ))}
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
