"use client";

import { useState, useEffect } from "react";
import styles from "../admin.module.css";
import { CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";

export default function ComplaintsPage() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/complaints");
            const data = await res.json();
            if (data.success) {
                setComplaints(data.complaints);
            } else {
                setError(data.error);
            }
        } catch (err) {
            setError("Failed to fetch complaints");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            setUpdatingId(id);
            const res = await fetch(`/api/complaints/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus })
            });
            const data = await res.json();
            if (data.success) {
                setComplaints(complaints.map(comp => comp._id === id ? { ...comp, status: newStatus } : comp));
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
            case "Open": return styles.statusPending;
            case "In Progress": return styles.statusConfirmed;
            case "Resolved": return styles.statusDelivered;
            case "Rejected": return styles.statusCancelled;
            default: return "";
        }
    };

    const renderActionButtons = (comp) => {
        if (updatingId === comp._id) {
            return <span className={styles.updatingText}>Updating...</span>;
        }

        return (
            <div className={styles.actionGroup}>
                {comp.status !== "In Progress" && comp.status !== "Resolved" && comp.status !== "Rejected" && (
                    <button
                        onClick={() => handleStatusUpdate(comp._id, "In Progress")}
                        className={`${styles.statusActionBtn} ${styles.packageBtn}`}
                        title="Mark as In Progress"
                    >
                        <Clock size={16} /> Progress
                    </button>
                )}
                {comp.status !== "Resolved" && (
                    <button
                        onClick={() => handleStatusUpdate(comp._id, "Resolved")}
                        className={`${styles.statusActionBtn} ${styles.confirmBtn}`}
                        title="Mark as Resolved"
                    >
                        <CheckCircle size={16} /> Resolve
                    </button>
                )}
                {comp.status !== "Rejected" && comp.status !== "Resolved" && (
                    <button
                        onClick={() => handleStatusUpdate(comp._id, "Rejected")}
                        className={`${styles.statusActionBtn} ${styles.cancelBtn}`}
                        title="Reject Complaint"
                    >
                        <XCircle size={16} /> Reject
                    </button>
                )}
                {comp.status === "Resolved" && <span className={styles.noAction}>Closed</span>}
            </div>
        );
    };

    return (
        <div className={styles.adminPage}>
            <div className={styles.pageHeader}>
                <h2>Customer Complaints</h2>
                <div className={styles.headerStats}>
                    <span>Total Complaints: {complaints.length}</span>
                </div>
            </div>
            <div className={styles.tableWrapper}>
                {loading ? (
                    <div className={styles.loading}>Loading complaints...</div>
                ) : error ? (
                    <div className={styles.error}>{error}</div>
                ) : complaints.length === 0 ? (
                    <div className={styles.empty}>No complaints found.</div>
                ) : (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Customer</th>
                                <th>Order ID</th>
                                <th>Subject</th>
                                <th>Status</th>
                                <th>Manage Status</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {complaints.map((comp) => (
                                <tr key={comp._id}>
                                    <td>{comp.complaintId}</td>
                                    <td>{comp.customer}</td>
                                    <td>{comp.orderId ? <span style={{ fontFamily: 'monospace', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>#{comp.orderId}</span> : "-"}</td>
                                    <td>{comp.subject}</td>
                                    <td>
                                        <span className={`${styles.statusBadge} ${getStatusStyle(comp.status)}`}>
                                            {comp.status}
                                        </span>
                                    </td>
                                    <td>{renderActionButtons(comp)}</td>
                                    <td>{new Date(comp.createdAt).toLocaleDateString()}</td>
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

