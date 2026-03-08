"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Check, Package, Truck, CheckCircle, Clock, X, Star } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useAuth } from "@/context/AuthContext";
import styles from "./orders.module.css";

export default function CustomerOrdersPage() {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Feedback States
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [reviewSubmitted, setReviewSubmitted] = useState(false);

    // Complaint States
    const [showComplaintModal, setShowComplaintModal] = useState(false);
    const [complaintSubject, setComplaintSubject] = useState("");
    const [complaintDesc, setComplaintDesc] = useState("");
    const [complaintSubmitted, setComplaintSubmitted] = useState(false);

    // Details Modal States
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [cancelMode, setCancelMode] = useState(false);
    const [cancelReason, setCancelReason] = useState("");

    const fetchOrders = async () => {
        const storedIds = JSON.parse(localStorage.getItem("aura_fashion_orders") || "[]");
        const userId = user?._id || user?.id;

        // If no user and no stored IDs, nothing to fetch
        if (!userId && storedIds.length === 0) {
            setOrders([]);
            setLoading(false);
            return;
        }

        try {
            // Build query params
            const params = new URLSearchParams();
            if (userId) params.append("userId", userId);
            if (storedIds.length > 0) params.append("ids", storedIds.join(","));

            const res = await fetch(`/api/orders/customer?${params.toString()}`);
            const data = await res.json();
            if (data.success) {
                setOrders(data.orders);
            }
        } catch (error) {
            console.error("Fetch Error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [user]);

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!selectedProduct) return;
        setSubmitting(true);
        try {
            const res = await fetch(`/api/products/${selectedProduct.productId}/review`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    rating,
                    comment,
                    customerName: `${selectedOrder.customer.firstName} ${selectedOrder.customer.lastName}`,
                    orderId: selectedOrder.orderId
                })
            });
            const data = await res.json();
            if (data.success) {
                setReviewSubmitted(true);
                setComment("");
                setRating(5);
            } else {
                alert("Failed to submit feedback: " + data.error);
            }
        } catch (err) {
            alert("Error submitting review");
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmitComplaint = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch("/api/complaints", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    customer: `${selectedOrder.customer.firstName} ${selectedOrder.customer.lastName}`,
                    subject: complaintSubject,
                    description: complaintDesc,
                    orderId: selectedOrder.orderId
                })
            });
            const data = await res.json();
            if (data.success) {
                setComplaintSubmitted(true);
                setComplaintSubject("");
                setComplaintDesc("");
            }
        } catch (err) {
            alert("Error filing complaint");
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancelOrder = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch(`/api/orders/${selectedOrder._id}/cancel`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ cancelReason })
            });
            const data = await res.json();
            if (data.success) {
                // Update local orders list
                setOrders(orders.map(o => o._id === selectedOrder._id ? { ...o, status: "Cancelled", cancelReason } : o));
                setShowDetailsModal(false);
            } else {
                alert("Failed to cancel order: " + data.error);
            }
        } catch (err) {
            alert("Error cancelling order");
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusStep = (status) => {
        switch (status) {
            case "Pending": return 0;
            case "Confirmed": return 1;
            case "Shipped": return 2;
            case "Delivered": return 3;
            case "Done": return 4;
            default: return 0;
        }
    };

    const steps = [
        { name: "Pending", icon: <Clock size={16} /> },
        { name: "Accepted", icon: <Check size={16} /> },
        { name: "Packed", icon: <Package size={16} /> },
        { name: "Delivered", icon: <Truck size={16} /> },
        { name: "Completed", icon: <CheckCircle size={16} /> }
    ];

    if (loading) {
        return (
            <>
                <Navbar />
                <div className={styles.container}>
                    <p>Loading your orders...</p>
                </div>
                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />
            <main className={styles.container}>
                <h1 className={styles.title}>Your Orders</h1>

                {orders.length === 0 ? (
                    <div className={styles.emptyState}>
                        <h2>No orders found</h2>
                        <p>You haven't placed any orders yet or your browser history was cleared.</p>
                        <Link href="/shop" className={styles.shopBtn}>Start Shopping</Link>
                    </div>
                ) : (
                    orders.map(order => {
                        const currentStep = getStatusStep(order.status);
                        const progressWidth = (currentStep / (steps.length - 1)) * 100;

                        return (
                            <div key={order._id} className={styles.orderCard}>
                                <div className={styles.orderHeader}>
                                    <div className={styles.orderMeta}>
                                        <div className={styles.metaItem}>
                                            <label>Order ID</label>
                                            <span>#{order.orderId}</span>
                                        </div>
                                        <div className={styles.metaItem}>
                                            <label>Date Placed</label>
                                            <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <div className={styles.metaItem}>
                                            <label>Total</label>
                                            <span>${order.total.toFixed(2)}</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {order.status === "Done" && (
                                            <>
                                                <button
                                                    className="btn-primary"
                                                    style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                                                    onClick={() => {
                                                        setSelectedOrder(order);
                                                        setSelectedProduct(order.items[0]);
                                                        setShowFeedbackModal(true);
                                                    }}
                                                >
                                                    Give Feedback
                                                </button>
                                                <button
                                                    className="btn-secondary"
                                                    style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                                                    onClick={() => {
                                                        setSelectedOrder(order);
                                                        setShowComplaintModal(true);
                                                    }}
                                                >
                                                    File Complaint
                                                </button>
                                            </>
                                        )}
                                        <button
                                            className="btn-secondary"
                                            style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
                                            onClick={() => {
                                                setSelectedOrder(order);
                                                setShowDetailsModal(true);
                                                setCancelMode(false);
                                                setCancelReason("");
                                            }}
                                        >
                                            View Details
                                        </button>
                                    </div>
                                </div>

                                <div className={styles.orderStatus}>
                                    <p className={styles.statusText}>
                                        Status: {order.status === "Done" ? "Order Completed" :
                                            order.status === "Delivered" ? "Order Delivered" :
                                                order.status === "Shipped" ? "Order is Packed & Shipped" :
                                                    order.status === "Confirmed" ? "Order Accepted" : "Order is Pending"}
                                    </p>

                                    <div className={styles.progressContainer}>
                                        <div className={styles.progressBar}>
                                            <div
                                                className={styles.progressFill}
                                                style={{ width: `${progressWidth}%` }}
                                            />
                                        </div>
                                        {steps.map((step, index) => (
                                            <div
                                                key={step.name}
                                                className={`${styles.step} ${index <= currentStep ? styles.stepActive : styles.stepPending}`}
                                            >
                                                <div className={styles.dot}>
                                                    {index < currentStep ? <Check size={16} /> : step.icon}
                                                </div>
                                                <span className={styles.stepName}>{step.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className={styles.orderItems}>
                                    {order.items.slice(0, 3).map((item, idx) => (
                                        <div key={idx} className={styles.item}>
                                            <img src={item.image} alt={item.title} className={styles.itemImg} />
                                            <div className={styles.itemInfo}>
                                                <h4>{item.title}</h4>
                                                <p>Qty: {item.quantity} • {item.selectedSize && `Size: ${item.selectedSize}`}</p>
                                                <strong>${item.price.toFixed(2)}</strong>
                                            </div>
                                        </div>
                                    ))}
                                    {order.items.length > 3 && (
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                            + {order.items.length - 3} more items
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
                {/* Feedback Modal */}
                {showFeedbackModal && (
                    <div className={styles.modalOverlay}>
                        <div className={styles.modal}>
                            <div className={styles.modalHeader}>
                                <h3>Product Feedback</h3>
                                <button onClick={() => { setShowFeedbackModal(false); setReviewSubmitted(false); }}><X size={20} /></button>
                            </div>
                            {reviewSubmitted ? (
                                <div className={styles.successMessage}>
                                    <div className={styles.successIcon}><CheckCircle size={48} color="#10b981" /></div>
                                    <h4>Feedback Submitted!</h4>
                                    <p>Thank you for sharing your thoughts with us.</p>
                                    <button onClick={() => { setShowFeedbackModal(false); setReviewSubmitted(false); }} className={styles.submitBtn}>
                                        Close
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmitReview} className={styles.modalBody}>
                                    <div className={styles.formGroup}>
                                        <label>Select Product</label>
                                        <select
                                            value={selectedProduct?.productId}
                                            onChange={(e) => setSelectedProduct(selectedOrder.items.find(i => i.productId === e.target.value))}
                                            className={styles.select}
                                        >
                                            {selectedOrder.items.map(item => (
                                                <option key={item.productId} value={item.productId}>{item.title}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>Rating</label>
                                        <div className={styles.stars}>
                                            {[1, 2, 3, 4, 5].map(s => (
                                                <Star
                                                    key={s}
                                                    size={24}
                                                    fill={s <= rating ? "#fbbf24" : "none"}
                                                    color={s <= rating ? "#fbbf24" : "#d1d5db"}
                                                    style={{ cursor: 'pointer' }}
                                                    onClick={() => setRating(s)}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>Your Review</label>
                                        <textarea
                                            rows="4"
                                            required
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                            placeholder="Tell us what you think about the product..."
                                            className={styles.textarea}
                                        />
                                    </div>
                                    <button type="submit" className={styles.submitBtn} disabled={submitting}>
                                        {submitting ? "Submitting..." : "Submit Feedback"}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                )}

                {/* Complaint Modal */}
                {showComplaintModal && (
                    <div className={styles.modalOverlay}>
                        <div className={styles.modal}>
                            <div className={styles.modalHeader}>
                                <h3>File a Complaint</h3>
                                <button onClick={() => { setShowComplaintModal(false); setComplaintSubmitted(false); }}><X size={20} /></button>
                            </div>
                            {complaintSubmitted ? (
                                <div className={styles.successMessage}>
                                    <div className={styles.successIcon}><CheckCircle size={48} color="#10b981" /></div>
                                    <h4>Complaint Received</h4>
                                    <p>Our team has received your complaint and will get back to you soon.</p>
                                    <button onClick={() => { setShowComplaintModal(false); setComplaintSubmitted(false); }} className={styles.submitBtn}>
                                        Close
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmitComplaint} className={styles.modalBody}>
                                    <div className={styles.formGroup}>
                                        <label>Order ID</label>
                                        <input type="text" value={`#${selectedOrder.orderId}`} disabled className={styles.input} />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>Subject</label>
                                        <input
                                            type="text"
                                            required
                                            value={complaintSubject}
                                            onChange={(e) => setComplaintSubject(e.target.value)}
                                            placeholder="e.g., Damaged product, Missing item"
                                            className={styles.input}
                                        />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>Description</label>
                                        <textarea
                                            rows="4"
                                            required
                                            value={complaintDesc}
                                            onChange={(e) => setComplaintDesc(e.target.value)}
                                            placeholder="Provide more details about the issue..."
                                            className={styles.textarea}
                                        />
                                    </div>
                                    <button type="submit" className={styles.submitBtn} disabled={submitting}>
                                        {submitting ? "Sending..." : "Send Complaint"}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                )}

                {/* Order Details Modal */}
                {showDetailsModal && selectedOrder && (
                    <div className={styles.modalOverlay}>
                        <div className={styles.modal} style={{ maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}>
                            <div className={styles.modalHeader}>
                                <h3>Order Details #{selectedOrder.orderId}</h3>
                                <button onClick={() => setShowDetailsModal(false)}><X size={20} /></button>
                            </div>
                            <div className={styles.modalBody} style={{ padding: "0" }}>
                                <div style={{ padding: "1.5rem", borderBottom: "1px solid var(--border-color)" }}>
                                    <h4 style={{ marginBottom: "1rem" }}>Shipping Information</h4>
                                    <p style={{ margin: "0.25rem 0" }}><strong>Name:</strong> {selectedOrder.customer.firstName} {selectedOrder.customer.lastName}</p>
                                    <p style={{ margin: "0.25rem 0" }}><strong>Email:</strong> {user?.email || "Guest"}</p>
                                    <p style={{ margin: "0.25rem 0" }}><strong>Address:</strong> {selectedOrder.customer.address}, {selectedOrder.customer.city}, {selectedOrder.customer.postalCode}</p>
                                    <p style={{ marginTop: "0.5rem" }}><strong>Payment Method:</strong> {selectedOrder.paymentMethod}</p>
                                </div>
                                <div style={{ padding: "1.5rem", borderBottom: "1px solid var(--border-color)" }}>
                                    <h4 style={{ marginBottom: "1rem" }}>Order Summary</h4>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                                        <span>Subtotal</span>
                                        <span>${selectedOrder.subtotal.toFixed(2)}</span>
                                    </div>
                                    {selectedOrder.discount > 0 && (
                                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem", color: "var(--success)" }}>
                                            <span>Discount</span>
                                            <span>-${selectedOrder.discount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                                        <span>Shipping</span>
                                        <span>FREE</span>
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "600", fontSize: "1.125rem", marginTop: "1rem", paddingTop: "1rem", borderTop: "1px dashed var(--border-color)" }}>
                                        <span>Total</span>
                                        <span>${selectedOrder.total.toFixed(2)}</span>
                                    </div>
                                </div>
                                <div style={{ padding: "1.5rem", backgroundColor: "var(--bg-light)", borderTop: "1px solid var(--border-color)" }}>
                                    {(selectedOrder.status === "Pending" || selectedOrder.status === "Confirmed") ? (
                                        cancelMode ? (
                                            <form onSubmit={handleCancelOrder}>
                                                <div className={styles.formGroup}>
                                                    <label>Reason for Cancellation</label>
                                                    <textarea
                                                        rows="3"
                                                        required
                                                        value={cancelReason}
                                                        onChange={(e) => setCancelReason(e.target.value)}
                                                        placeholder="Please tell us why you are cancelling..."
                                                        className={styles.textarea}
                                                    />
                                                </div>
                                                <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                                                    <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setCancelMode(false)}>
                                                        Keep Order
                                                    </button>
                                                    <button type="submit" className="btn-primary" style={{ flex: 1, backgroundColor: "var(--danger)", border: "none" }} disabled={submitting}>
                                                        {submitting ? "Cancelling..." : "Confirm Cancellation"}
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                                                <div style={{ padding: "1rem", backgroundColor: "#fef2f2", borderRadius: "8px", border: "1px solid #fecaca" }}>
                                                    <h4 style={{ color: "#b91c1c", marginBottom: "0.5rem" }}>Need to cancel?</h4>
                                                    <p style={{ fontSize: "0.875rem", color: "#991b1b", marginBottom: "1rem" }}>You can still cancel this order before it ships.</p>
                                                    <button
                                                        className="btn-secondary"
                                                        style={{ width: "100%", color: "#b91c1c", borderColor: "#fca5a5", backgroundColor: "#fff", padding: "0.75rem" }}
                                                        onClick={() => setCancelMode(true)}
                                                    >
                                                        Cancel Order
                                                    </button>
                                                </div>
                                                <button
                                                    style={{ width: "100%", backgroundColor: "#000", color: "#fff", border: "none", padding: "0.875rem", borderRadius: "var(--radius-md)", fontWeight: "500", cursor: "pointer", transition: "background-color 0.2s" }}
                                                    onClick={() => setShowDetailsModal(false)}
                                                >
                                                    Close Details
                                                </button>
                                            </div>
                                        )
                                    ) : (
                                        selectedOrder.status === "Cancelled" ? (
                                            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                                                <div style={{ textAlign: "center", color: "var(--danger)", padding: "1rem", backgroundColor: "rgba(239, 68, 68, 0.1)", borderRadius: "8px" }}>
                                                    <strong>Order Cancelled</strong>
                                                    {selectedOrder.cancelReason && <p style={{ marginTop: "0.5rem", fontSize: "0.875rem" }}>Reason: {selectedOrder.cancelReason}</p>}
                                                </div>
                                                <button
                                                    style={{ width: "100%", backgroundColor: "#000", color: "#fff", border: "none", padding: "0.875rem", borderRadius: "var(--radius-md)", fontWeight: "500", cursor: "pointer", transition: "background-color 0.2s" }}
                                                    onClick={() => setShowDetailsModal(false)}
                                                >
                                                    Close Details
                                                </button>
                                            </div>
                                        ) : (
                                            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                                                <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "0.875rem" }}>This order can no longer be cancelled.</p>
                                                <button
                                                    style={{ width: "100%", backgroundColor: "#000", color: "#fff", border: "none", padding: "0.875rem", borderRadius: "var(--radius-md)", fontWeight: "500", cursor: "pointer", transition: "background-color 0.2s" }}
                                                    onClick={() => setShowDetailsModal(false)}
                                                >
                                                    Close Details
                                                </button>
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
            <Footer />
        </>
    );
}
