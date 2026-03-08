"use client";

import Link from "next/link";
import { Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { Ticket, CheckCircle2 } from "lucide-react";
import styles from "./cart.module.css";

export default function CartPage() {
    const {
        cartItems,
        removeFromCart,
        cartCount,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        subtotal,
        discount,
        finalTotal
    } = useCart();

    const { user, openAuthModal } = useAuth();

    const [couponInput, setCouponInput] = useState("");
    const [error, setError] = useState("");

    const handleApplyCoupon = (e) => {
        e.preventDefault();
        setError("");
        const success = applyCoupon(couponInput);
        if (success) {
            setCouponInput("");
        } else {
            setError("Invalid coupon code");
        }
    };

    return (
        <>
            <Navbar />
            <main className="container py-xl" style={{ marginTop: "100px" }}>
                <div className={styles.cartHeader}>
                    <h1>Your Shopping Bag</h1>
                    <p>{cartCount} {cartCount === 1 ? "Item" : "Items"}</p>
                </div>

                {cartItems.length > 0 ? (
                    <div className={styles.cartLayout}>
                        <div className={styles.itemList}>
                            {cartItems.map((item) => (
                                <div key={item._id + (item.selectedSize || "")} className={styles.cartItem}>
                                    <div className={styles.itemImage}>
                                        <img src={item.images?.[0]} alt={item.title} />
                                    </div>
                                    <div className={styles.itemInfo}>
                                        <h3>{item.title}</h3>
                                        <p className={styles.itemCategory}>{item.category?.name}</p>
                                        {item.selectedSize && (
                                            <p className={styles.itemSize}>Size: {item.selectedSize}</p>
                                        )}
                                        <div className={styles.itemActions}>
                                            <button onClick={() => removeFromCart(item._id, item.selectedSize)} className={styles.removeBtn}>
                                                <Trash2 size={16} /> Remove
                                            </button>
                                        </div>
                                    </div>
                                    <div className={styles.itemPrice}>
                                        <p>Qty: {item.quantity}</p>
                                        <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                                    </div>
                                </div>
                            ))}
                            <Link href="/shop" className={styles.continueLink}>
                                <ArrowLeft size={16} /> Continue Shopping
                            </Link>
                        </div>

                        <aside className={styles.summary}>
                            <div className={styles.summaryCard}>
                                <h3>Order Summary</h3>
                                <div className={styles.summaryRow}>
                                    <span>Subtotal</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>
                                {appliedCoupon && (
                                    <div className={`${styles.summaryRow} ${styles.discountRow}`}>
                                        <span>Discount (10% - {appliedCoupon})</span>
                                        <span>-${discount.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className={styles.summaryRow}>
                                    <span>Shipping</span>
                                    <span>FREE</span>
                                </div>
                                <div className={`${styles.summaryRow} ${styles.totalRow}`}>
                                    <span>Grand Total</span>
                                    <span>${finalTotal.toFixed(2)}</span>
                                </div>

                                <div className={styles.couponSection}>
                                    {!appliedCoupon ? (
                                        <form onSubmit={handleApplyCoupon} className={styles.couponForm}>
                                            <input
                                                type="text"
                                                placeholder="Enter coupon code"
                                                value={couponInput}
                                                onChange={(e) => setCouponInput(e.target.value)}
                                            />
                                            <button type="submit">Apply</button>
                                        </form>
                                    ) : (
                                        <div className={styles.couponApplied}>
                                            <CheckCircle2 size={16} color="var(--success)" />
                                            <span>Coupon Applied Successfully!</span>
                                        </div>
                                    )}
                                    {error && <p className={styles.errorText}>{error}</p>}
                                </div>

                                {user ? (
                                    <Link href="/checkout" className={styles.checkoutBtn}>
                                        Proceed to Checkout
                                    </Link>
                                ) : (
                                    <button onClick={openAuthModal} className={styles.checkoutBtn}>
                                        Login to Checkout
                                    </button>
                                )}
                                <p className={styles.safeNote}>Secure checkout powered by Aura Payments</p>
                            </div>
                        </aside>
                    </div>
                ) : (
                    <div className={styles.emptyCart}>
                        <ShoppingBag size={80} className={styles.emptyIcon} />
                        <h2>Your bag is empty</h2>
                        <p>Looks like you haven't added anything to your cart yet.</p>
                        <Link href="/shop" className={styles.btnPrimary}>Start Shopping</Link>
                    </div>
                )}
            </main>
            <Footer />
        </>
    );
}
