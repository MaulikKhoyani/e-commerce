"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Edit2, X, AlertTriangle } from "lucide-react";
import styles from "../admin.module.css";

export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: "", description: "", image: "", subCategories: "" });
    const [editingId, setEditingId] = useState(null);
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        const res = await fetch("/api/categories");
        const data = await res.json();
        console.log("Admin side categories fetched:", data);
        setCategories(data);
    };

    const handleEdit = (category) => {
        setEditingId(category._id);
        setFormData({
            name: category.name,
            description: category.description || "",
            image: category.image || "",
            subCategories: category.subCategories ? category.subCategories.join(", ") : "",
        });
        setIsModalOpen(true);
    };

    const handleDeleteClick = (category) => {
        setCategoryToDelete(category);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!categoryToDelete) return;
        setLoading(true);
        try {
            const res = await fetch(`/api/categories/${categoryToDelete._id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                setIsDeleteModalOpen(false);
                setCategoryToDelete(null);
                fetchCategories();
            }
        } catch (error) {
            console.error("Failed to delete category:", error);
        }
        setLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const slug = formData.name.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");
        const subCategories = formData.subCategories
            ? formData.subCategories.split(",").map(s => s.trim()).filter(Boolean)
            : [];

        const url = editingId ? `/api/categories/${editingId}` : "/api/categories";
        const method = editingId ? "PUT" : "POST";

        const categoryData = {
            name: formData.name,
            description: formData.description,
            image: formData.image,
            slug,
            subCategories
        };

        // Debugging alert
        alert("Sending to API: " + JSON.stringify(categoryData));

        const res = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(categoryData),
        });

        if (res.ok) {
            closeModal();
            fetchCategories();
        }
        setLoading(false);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
        setFormData({ name: "", description: "", image: "", subCategories: "" });
    };

    return (
        <div className={styles.categoriesPage}>
            <div className={styles.pageHeader}>
                <h2>Manage Categories</h2>
                <button className={styles.addBtn} onClick={() => setIsModalOpen(true)}>
                    <Plus size={18} />
                    <span>Add New Category</span>
                </button>
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Sub Categories</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.map((cat) => (
                            <tr key={cat._id}>
                                <td>
                                    <div className={styles.catThumb}>
                                        {cat.image ? <img src={cat.image} alt={cat.name} /> : <div className={styles.placeholder} />}
                                    </div>
                                </td>
                                <td>
                                    <div className={styles.nameBlock}>
                                        <strong>{cat.name}</strong>
                                        <p>{cat.description || "No description"}</p>
                                    </div>
                                </td>
                                <td>
                                    <div className={styles.subCatTags}>
                                        {cat.subCategories && cat.subCategories.length > 0 ? (
                                            cat.subCategories.map((sc, i) => <span key={i} className={styles.tag}>{sc}</span>)
                                        ) : "-"}
                                    </div>
                                </td>
                                <td>
                                    <div className={styles.actions}>
                                        <button
                                            className={styles.editBtn}
                                            onClick={() => handleEdit(cat)}
                                            title="Edit Category"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            className={styles.deleteBtn}
                                            onClick={() => handleDeleteClick(cat)}
                                            title="Delete Category"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <div className={styles.modalHeader}>
                            <h3>{editingId ? "Edit Category" : "Add Category"}</h3>
                            <button onClick={closeModal}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formGroup}>
                                <label>Category Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="e.g. Silk Sarees"
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Tell something about this collection..."
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Sub Categories (Comma separated)</label>
                                <input
                                    type="text"
                                    value={formData.subCategories}
                                    onChange={(e) => setFormData({ ...formData, subCategories: e.target.value })}
                                    placeholder="e.g. Cotton, Silk, Party Wear"
                                />
                                <small style={{ color: '#6b7280', marginTop: '4px' }}>
                                    Optional: Add sub-categories like Fabric, Type, or Style.
                                </small>
                            </div>
                            <div className={styles.formGroup}>
                                <label>Image URL</label>
                                <input
                                    type="text"
                                    value={formData.image}
                                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                    placeholder="Link to image..."
                                />
                            </div>
                            <button type="submit" className={styles.submitBtn} disabled={loading}>
                                {loading ? (editingId ? "Updating..." : "Adding...") : (editingId ? "Update Category" : "Add Category")}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal} style={{ maxWidth: '400px', textAlign: 'center' }}>
                        <div style={{ color: '#ef4444', marginBottom: '1rem' }}>
                            <AlertTriangle size={48} style={{ margin: '0 auto' }} />
                        </div>
                        <h3 style={{ marginBottom: '0.5rem' }}>Confirm Deletion</h3>
                        <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '2rem' }}>
                            Are you sure you want to delete <strong>"{categoryToDelete?.name}"</strong>? This action cannot be undone.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                style={{
                                    flex: 1,
                                    padding: '0.75rem',
                                    borderRadius: '6px',
                                    border: '1px solid #d1d5db',
                                    background: 'white',
                                    fontWeight: '500'
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                disabled={loading}
                                style={{
                                    flex: 1,
                                    padding: '0.75rem',
                                    borderRadius: '6px',
                                    background: '#ef4444',
                                    color: 'white',
                                    fontWeight: '500'
                                }}
                            >
                                {loading ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
