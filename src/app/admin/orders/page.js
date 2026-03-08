"use client";

import { useState, useEffect } from "react";
import styles from "../admin.module.css";
import { Check, X, Package, Truck, CheckCircle2 } from "lucide-react";

export default function OrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/orders");
            const data = await res.json();
            if (data.success) {
                setOrders(data.orders);
            } else {
                setError(data.error);
            }
        } catch (err) {
            setError("Failed to fetch orders");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            setUpdatingId(id);
            const res = await fetch(`/api/orders/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus })
            });
            const data = await res.json();
            if (data.success) {
                setOrders(orders.map(order => order._id === id ? { ...order, status: newStatus } : order));
            } else {
                alert("Failed to update status: " + data.error);
            }
        } catch (err) {
            console.error(err);
            alert("Error updating status");
        } finally {
            setUpdatingId(null);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case "Pending": return styles.statusPending;
            case "Confirmed": return styles.statusConfirmed;
            case "Shipped": return styles.statusShipped;
            case "Delivered": return styles.statusDelivered;
            case "Done": return styles.statusDone;
            case "Cancelled": return styles.statusCancelled;
            default: return "";
        }
    };

    const renderActionButtons = (order) => {
        if (updatingId === order._id) {
            return <span className={styles.updatingText}>Updating...</span>;
        }

        switch (order.status) {
            case "Pending":
                return (
                    <div className={styles.actionGroup}>
                        <button
                            onClick={() => handleStatusUpdate(order._id, "Confirmed")}
                            className={`${styles.statusActionBtn} ${styles.confirmBtn}`}
                            title="Confirm Order"
                        >
                            <Check size={16} /> Confirm
                        </button>
                        <button
                            onClick={() => handleStatusUpdate(order._id, "Cancelled")}
                            className={`${styles.statusActionBtn} ${styles.cancelBtn}`}
                            title="Cancel Order"
                        >
                            <X size={16} /> Cancel
                        </button>
                    </div>
                );
            case "Confirmed":
                return (
                    <button
                        onClick={() => handleStatusUpdate(order._id, "Shipped")}
                        className={`${styles.statusActionBtn} ${styles.packageBtn}`}
                        title="Mark as Packaged & Shipped"
                    >
                        <Package size={16} /> Package
                    </button>
                );
            case "Shipped":
                return (
                    <button
                        onClick={() => handleStatusUpdate(order._id, "Delivered")}
                        className={`${styles.statusActionBtn} ${styles.deliverBtn}`}
                        title="Mark as Delivered"
                    >
                        <Truck size={16} /> Delivered
                    </button>
                );
            case "Delivered":
                return (
                    <button
                        onClick={() => handleStatusUpdate(order._id, "Done")}
                        className={`${styles.statusActionBtn} ${styles.doneBtn}`}
                        title="Mark as Done"
                    >
                        <CheckCircle2 size={16} /> Done
                    </button>
                );
            default:
                return <span className={styles.noAction}>Completed</span>;
        }
    };

    return (
        <div className={styles.adminPage}>
            <div className={styles.pageHeader}>
                <h2>Order Management</h2>
                <div className={styles.headerStats}>
                    <span>Total Orders: {orders.length}</span>
                </div>
            </div>
            <div className={styles.tableWrapper}>
                {loading ? (
                    <div className={styles.loading}>Loading orders...</div>
                ) : error ? (
                    <div className={styles.error}>{error}</div>
                ) : orders.length === 0 ? (
                    <div className={styles.empty}>No orders found.</div>
                ) : (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Manage Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr key={order._id}>
                                    <td>{order.orderId}</td>
                                    <td>{order.customer.firstName} {order.customer.lastName}</td>
                                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                    <td>${order.total.toFixed(2)}</td>
                                    <td><span className={`${styles.statusBadge} ${getStatusStyle(order.status)}`}>{order.status}</span></td>
                                    <td>{renderActionButtons(order)}</td>
                                    <td>
                                        <button className={styles.viewBtn}>Details</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

