"use client";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/product/ProductCard";
import { useWishlist } from "@/context/WishlistContext";
import { Heart } from "lucide-react";
import styles from "./wishlist.module.css";
import Link from "next/link";

export default function WishlistPage() {
    const { wishlist, wishlistCount } = useWishlist();

    return (
        <>
            <Navbar />
            <main className="container py-xl" style={{ marginTop: "100px" }}>
                <div className={styles.header}>
                    <h1>Your Wishlist</h1>
                    <p>{wishlistCount} {wishlistCount === 1 ? 'item' : 'items'} saved for later</p>
                </div>

                {wishlist.length > 0 ? (
                    <div className={styles.grid}>
                        {wishlist.map(product => (
                            <div key={product._id} className={styles.itemWrapper}>
                                <ProductCard product={product} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className={styles.empty}>
                        <div className={styles.emptyIcon}>
                            <Heart size={64} strokeWidth={1} />
                        </div>
                        <h2>Your wishlist is empty</h2>
                        <p>Keep track of items you love by clicking the heart icon on any product page.</p>
                        <Link href="/shop" className="btn btn-primary">
                            Explore Collections
                        </Link>
                    </div>
                )}
            </main>
            <Footer />
        </>
    );
}
