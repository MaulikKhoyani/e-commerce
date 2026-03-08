"use client";

import { useState, useEffect } from "react";
import { Star, Trash2, ExternalLink } from "lucide-react";
import styles from "../admin.module.css";
import Link from "next/link";

export default function AdminReviewsPage() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchReviews = async () => {
        try {
            setError(null);
            const res = await fetch("/api/admin/reviews");
            const data = await res.json();
            if (data.success) {
                setReviews(data.reviews);
            } else {
                setError(data.error || "Failed to fetch reviews");
            }
        } catch (error) {
            console.error("Fetch Reviews Error:", error);
            setError("Could not connect to the server");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const handleDelete = async (productId, reviewId) => {
        if (!productId || !reviewId) {
            alert("This review is missing ID information and cannot be deleted through this interface.");
            return;
        }

        if (!confirm("Are you sure you want to delete this review? This action cannot be undone.")) return;

        try {
            const res = await fetch(`/api/admin/reviews?productId=${productId}&reviewId=${reviewId}`, {
                method: "DELETE"
            });
            const data = await res.json();
            if (data.success) {
                // Use string comparison for IDs to be safe
                setReviews(prev => prev.filter(r => r._id?.toString() !== reviewId.toString()));
            } else {
                alert("Failed to delete review: " + data.error);
            }
        } catch (error) {
            alert("Error deleting review");
        }
    };

    if (loading) return <div className={styles.loading}>Loading reviews...</div>;
    if (error) return <div className={styles.error} style={{ color: 'red', padding: '20px' }}>Error: {error}</div>;

    return (
        <div className={styles.container}>
            <div className={styles.tableHeader}>
                <h2>Customer Feedback ({reviews.length})</h2>
                <p>Manage product reviews and ratings.</p>
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Customer</th>
                            <th>Rating</th>
                            <th>Comment</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reviews.length === 0 ? (
                            <tr>
                                <td colSpan="6" style={{ textAlign: "center", padding: "2rem" }}>No reviews found</td>
                            </tr>
                        ) : (
                            reviews.map((review, idx) => (
                                <tr key={review._id || idx}>
                                    <td className={styles.productCell}>
                                        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                                            <img src={review.productImage} alt="" style={{ width: "40px", height: "40px", borderRadius: "4px", objectFit: "cover" }} />
                                            <span>{review.productTitle}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: "flex", flexDirection: "column" }}>
                                            <strong>{review.customerName}</strong>
                                            <small style={{ color: "var(--text-muted)" }}>Order: #{review.orderId}</small>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: "flex", gap: "2px", color: "#fbbf24" }}>
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} size={14} fill={i < review.rating ? "#fbbf24" : "none"} />
                                            ))}
                                        </div>
                                    </td>
                                    <td style={{ maxWidth: "300px" }}>
                                        <p style={{ fontSize: "0.875rem", overflow: "hidden", textOverflow: "ellipsis" }}>{review.comment}</p>
                                    </td>
                                    <td>{review.date ? new Date(review.date).toLocaleDateString() : "Recently"}</td>
                                    <td>
                                        <div className={styles.actions}>
                                            <Link
                                                href={`/product/${review.productSlug}`}
                                                target="_blank"
                                                className={styles.viewBtn}
                                                title="View Product"
                                                style={{ padding: '6px', color: '#6366f1' }}
                                            >
                                                <ExternalLink size={18} />
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(review.productId, review._id)}
                                                className={styles.deleteBtn}
                                                style={{ padding: '6px', color: '#ef4444', border: 'none', background: 'none', cursor: 'pointer' }}
                                                title="Delete Review"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
