"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { ShoppingCart, Heart } from "lucide-react";
import styles from "./product.module.css";

export default function AddToCartButton({ product }) {
    const [quantity, setQuantity] = useState(1);
    const [chosenSize, setChosenSize] = useState("");
    const { addToCart } = useCart();
    const [added, setAdded] = useState(false);
    const [error, setError] = useState("");

    const sizes = product.attributes?.sizes || [];

    const handleAdd = () => {
        if (sizes.length > 0 && !chosenSize) {
            setError("Please select a size");
            return;
        }
        setError("");
        addToCart({ ...product, selectedSize: chosenSize }, quantity);
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    return (
        <div className={styles.purchaseFlow}>
            {sizes.length > 0 && (
                <div className={styles.optionGroup}>
                    <label>Select Size</label>
                    <div className={styles.options}>
                        {sizes.map(size => (
                            <button
                                key={size}
                                className={`${styles.optionBtn} ${chosenSize === size ? styles.optionActive : ""}`}
                                onClick={() => {
                                    setChosenSize(size);
                                    setError("");
                                }}
                            >
                                {size}
                            </button>
                        ))}
                    </div>
                    {error && <p className={styles.errorText}>{error}</p>}
                </div>
            )}

            <div className={styles.purchaseActions}>
                <div className={styles.quantity}>
                    <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>-</button>
                    <span>{quantity}</span>
                    <button onClick={() => setQuantity(q => q + 1)}>+</button>
                </div>
                <button
                    className={`${styles.addBtn} ${added ? styles.added : ""}`}
                    onClick={handleAdd}
                >
                    <ShoppingCart size={20} />
                    <span>{added ? "Added to Cart" : "Add to Cart"}</span>
                </button>
                <WishlistToggleButton product={product} />
            </div>
        </div>
    );
}

function WishlistToggleButton({ product }) {
    const { toggleWishlist, isInWishlist } = useWishlist();
    const active = isInWishlist(product._id);

    return (
        <button
            className={`${styles.wishlistBtn} ${active ? styles.wishlistActive : ""}`}
            onClick={() => toggleWishlist(product)}
            title={active ? "Remove from Wishlist" : "Add to Wishlist"}
        >
            <Heart size={20} fill={active ? "currentColor" : "none"} />
        </button>
    );
}
