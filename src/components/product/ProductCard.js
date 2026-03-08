"use client";

import Link from "next/link";
import styles from "./ProductCard.module.css";

export default function ProductCard({ product }) {
    return (
        <Link href={`/product/${product.slug}`} className={styles.card}>
            <div className={styles.imageWrapper}>
                <img
                    src={product.images?.[0] || "/placeholder-dress.jpg"}
                    alt={product.title}
                    className={styles.image}
                />
                {product.isFeatured && <span className={styles.badge}>Trending</span>}
            </div>
            <div className={styles.info}>
                <p className={styles.category}>{product.category?.name}</p>
                <h3 className={styles.title}>{product.title}</h3>
                <p className={styles.price}>${product.price.toFixed(2)}</p>
            </div>
        </Link>
    );
}
