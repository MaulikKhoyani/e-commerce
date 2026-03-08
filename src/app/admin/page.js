"use client";

import { useState, useEffect } from "react";
import { TrendingUp, Users, ShoppingBag, DollarSign, FolderTree, RefreshCw } from "lucide-react";
import styles from "./admin.module.css";

export default function AdminPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/admin/stats");
            const result = await res.json();
            if (res.ok) {
                setData(result);
            } else {
                throw new Error(result.error || "Failed to fetch stats");
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const getIcon = (iconName) => {
        switch (iconName) {
            case "DollarSign": return <DollarSign />;
            case "ShoppingBag": return <ShoppingBag />;
            case "FolderTree": return <FolderTree />;
            case "TrendingUp": return <TrendingUp />;
            default: return <ShoppingBag />;
        }
    };

    if (loading && !data) {
        return (
            <div className={styles.loadingWrapper}>
                <div className={styles.loader}></div>
                <p>Loading Dashboard Analytics...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.errorCard}>
                <h3>Error Loading Dashboard</h3>
                <p>{error}</p>
                <button onClick={fetchStats} className={styles.retryBtn}>
                    <RefreshCw size={16} /> Retry
                </button>
            </div>
        );
    }

    const stats = data?.stats || [];
    const recentOrders = data?.recentOrders || [];

    return (
        <div className={styles.dashboard}>
            <div className={styles.statsGrid}>
                {stats.map((stat) => (
                    <div key={stat.name} className={styles.statCard}>
                        <div className={styles.statIcon} style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                            {getIcon(stat.icon)}
                        </div>
                        <div className={styles.statInfo}>
                            <h3>{stat.value}</h3>
                            <p>{stat.name}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className={styles.recentActivity}>
                <div className={styles.sectionHeader}>
                    <h2>Recent Orders</h2>
                    <button onClick={fetchStats} className={styles.refreshBtn} title="Refresh Data">
                        <RefreshCw size={18} className={loading ? styles.spinning : ""} />
                    </button>
                </div>
                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.length > 0 ? (
                                recentOrders.map((order) => (
                                    <tr key={order._id}>
                                        <td>#{order.orderId}</td>
                                        <td>{order.customer.firstName} {order.customer.lastName}</td>
                                        <td>${order.total.toFixed(2)}</td>
                                        <td>
                                            <span className={`${styles.statusBadge} ${styles["status" + order.status]}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className={styles.emptyTable}>No recent orders found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

