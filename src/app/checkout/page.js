"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import styles from "./checkout.module.css";

export default function CheckoutPage() {
    const { cartItems, cartCount, subtotal, discount, finalTotal, appliedCoupon, clearCart } = useCart();
    const { user } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        address: "",
        city: "",
        postalCode: "",
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const orderData = {
                user: user?._id || user?.id,
                customer: formData,
                items: cartItems.map(item => ({
                    productId: item._id,
                    title: item.title,
                    price: item.price,
                    quantity: item.quantity,
                    selectedSize: item.selectedSize,
                    image: item.images?.[0]
                })),
                subtotal,
                discount,
                coupon: appliedCoupon,
                total: finalTotal,
                paymentMethod: "COD"
            };

            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(orderData)
            });

            const data = await res.json();

            if (data.success) {
                // Store order ID for tracking
                const existingOrders = JSON.parse(localStorage.getItem("aura_fashion_orders") || "[]");
                localStorage.setItem("aura_fashion_orders", JSON.stringify([...existingOrders, data.orderId]));

                clearCart();
                router.push("/checkout/success");
            } else {
                alert("Failed to place order: " + data.error);
            }
        } catch (error) {
            console.error("Order Error:", error);
            alert("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (cartCount === 0) {
        return (
            <div className={styles.emptyContainer}>
                <h2>Your bag is empty</h2>
                <Link href="/shop" className={styles.backBtn}>Back to Shop</Link>
            </div>
        );
    }

    return (
        <div className={styles.checkoutLayout}>
            <header className={styles.header}>
                <Link href="/" className={styles.logo}>Aura<span>Fashion</span></Link>
                <Link href="/cart" className={styles.backToCart}>Back to Bag</Link>
            </header>

            <main className={styles.main}>
                <form className={styles.checkoutForm} onSubmit={handlePlaceOrder}>
                    <section className={styles.section}>
                        <h2>Shipping Information</h2>
                        <div className={styles.formGrid}>
                            <div className={styles.formGroup}>
                                <label>First Name</label>
                                <input name="firstName" type="text" value={formData.firstName} onChange={handleInputChange} required />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Last Name</label>
                                <input name="lastName" type="text" value={formData.lastName} onChange={handleInputChange} required />
                            </div>
                            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                <label>Address</label>
                                <input name="address" type="text" value={formData.address} onChange={handleInputChange} required />
                            </div>
                            <div className={styles.formGroup}>
                                <label>City</label>
                                <input name="city" type="text" value={formData.city} onChange={handleInputChange} required />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Postal Code</label>
                                <input name="postalCode" type="text" value={formData.postalCode} onChange={handleInputChange} required />
                            </div>
                        </div>
                    </section>

                    <section className={styles.section}>
                        <h2>Payment Method</h2>
                        <div className={styles.paymentOptions}>
                            <div className={styles.paymentItem}>
                                <input type="radio" id="cod" name="payment" defaultChecked />
                                <label htmlFor="cod">Cash on Delivery (COD)</label>
                            </div>
                            <div className={styles.paymentItem}>
                                <input type="radio" id="card" name="payment" disabled />
                                <label htmlFor="card" className={styles.disabled}>Credit/Debit Card (Coming Soon)</label>
                            </div>
                        </div>
                    </section>

                    <button type="submit" className={styles.placeOrderBtn} disabled={loading}>
                        {loading ? "Processing..." : `Place Order • $${finalTotal.toFixed(2)}`}
                    </button>
                </form>

                <aside className={styles.orderSummary}>
                    <div className={styles.summarySticky}>
                        <h3>In Your Bag</h3>
                        <div className={styles.summaryItems}>
                            {cartItems.map(item => (
                                <div key={item._id + item.selectedSize} className={styles.summaryItem}>
                                    <img src={item.images?.[0]} alt={item.title} />
                                    <div>
                                        <p>{item.title}</p>
                                        <span>Qty: {item.quantity} {item.selectedSize && `• Size: ${item.selectedSize}`}</span>
                                    </div>
                                    <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                                </div>
                            ))}
                        </div>
                        <div className={styles.totalBlock}>
                            <div className={styles.row}><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                            {appliedCoupon && (
                                <div className={`${styles.row} ${styles.discountRow}`}>
                                    <span>Discount ({appliedCoupon})</span>
                                    <span>-${discount.toFixed(2)}</span>
                                </div>
                            )}
                            <div className={styles.row}><span>Shipping</span><span>FREE</span></div>
                            <div className={`${styles.row} ${styles.grandTotal}`}>
                                <span>Total</span><span>${finalTotal.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </aside>
            </main>
        </div>
    );
}
