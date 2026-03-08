"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Edit2, X, Image as ImageIcon, AlertTriangle } from "lucide-react";
import styles from "../admin.module.css";

export default function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [productToDelete, setProductToDelete] = useState(null);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        price: "",
        category: "",
        subCategory: "",
        images: "",
        stock: "",
        sizes: "",
        isFeatured: false,
        seoTitle: "",
        seoDescription: ""
    });

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        const res = await fetch("/api/products");
        const data = await res.json();
        setProducts(data);
    };

    const fetchCategories = async () => {
        const res = await fetch("/api/categories");
        const data = await res.json();
        console.log("Product page categories fetched:", data);
        setCategories(data);
    };

    const handleEdit = (product) => {
        setEditingId(product._id);
        setFormData({
            title: product.title,
            description: product.description || "",
            price: product.price.toString(),
            category: product.category?._id || product.category || "",
            subCategory: product.subCategory || "",
            images: product.images.join(", "),
            stock: product.stock.toString(),
            sizes: product.attributes?.sizes?.join(", ") || "",
            isFeatured: product.isFeatured || false,
            seoTitle: product.seo?.title || "",
            seoDescription: product.seo?.description || ""
        });
        setIsModalOpen(true);
    };

    const handleDeleteClick = (product) => {
        setProductToDelete(product);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!productToDelete) return;
        setLoading(true);
        try {
            const res = await fetch(`/api/products/${productToDelete._id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                setIsDeleteModalOpen(false);
                setProductToDelete(null);
                fetchProducts();
            }
        } catch (error) {
            console.error("Failed to delete product:", error);
        }
        setLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const slug = formData.title.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");

        const productData = {
            ...formData,
            slug,
            price: parseFloat(formData.price),
            stock: parseInt(formData.stock),
            images: formData.images.split(",").map(img => img.trim()),
            seo: {
                title: formData.seoTitle || formData.title,
                description: formData.seoDescription || formData.description
            },
            subCategory: formData.subCategory || null,
            attributes: {
                ...((editingId && products.find(p => p._id === editingId)?.attributes) || {}),
                sizes: formData.sizes.split(",").map(s => s.trim()).filter(Boolean)
            }
        };

        const url = editingId ? `/api/products/${editingId}` : "/api/products";
        const method = editingId ? "PUT" : "POST";

        const res = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(productData),
        });

        if (res.ok) {
            closeModal();
            fetchProducts();
        }
        setLoading(false);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
        resetForm();
    };

    const resetForm = () => {
        setFormData({
            title: "",
            description: "",
            price: "",
            category: "",
            subCategory: "",
            images: "",
            stock: "",
            sizes: "",
            isFeatured: false,
            seoTitle: "",
            seoDescription: ""
        });
    };

    // Find children sub-categories for selected category - ensure ID comparison works with strings
    const activeCategory = categories.find(c => String(c._id) === String(formData.category));
    const subCategories = activeCategory?.subCategories || [];

    return (
        <div className={styles.productsPage}>
            <div className={styles.pageHeader}>
                <h2>Manage Products</h2>
                <button className={styles.addBtn} onClick={() => setIsModalOpen(true)}>
                    <Plus size={18} />
                    <span>Add New Product</span>
                </button>
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Sub Cat</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((prod) => (
                            <tr key={prod._id}>
                                <td className={styles.prodInfo}>
                                    <div className={styles.catThumb}>
                                        {prod.images?.[0] ? <img src={prod.images[0]} alt={prod.title} /> : <ImageIcon size={20} />}
                                    </div>
                                    <span>{prod.title}</span>
                                </td>
                                <td>{prod.category?.name || "Uncategorized"}</td>
                                <td>{prod.subCategory || "-"}</td>
                                <td>${prod.price}</td>
                                <td>{prod.stock}</td>
                                <td>
                                    {prod.isFeatured ? <span className={styles.badgeFeatured}>Featured</span> : <span className={styles.badgeStandard}>Standard</span>}
                                </td>
                                <td>
                                    <div className={styles.actions}>
                                        <button className={styles.editBtn} onClick={() => handleEdit(prod)} title="Edit Product">
                                            <Edit2 size={16} />
                                        </button>
                                        <button className={styles.deleteBtn} onClick={() => handleDeleteClick(prod)} title="Delete Product">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add/Edit Product Modal */}
            {isModalOpen && (
                <div className={styles.modalOverlay}>
                    <div className={`${styles.modal} ${styles.largeModal}`}>
                        <div className={styles.modalHeader}>
                            <h3>{editingId ? "Edit Product" : "Add Product"}</h3>
                            <button onClick={closeModal}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className={styles.formGrid}>
                            <div className={styles.formGroup}>
                                <label>Product Title</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Category</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value, subCategory: "" })}
                                    required
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                                </select>
                            </div>
                            <div className={styles.formGroup}>
                                <label>Sub Category (Optional)</label>
                                <select
                                    value={formData.subCategory}
                                    onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                                    disabled={!formData.category || subCategories.length === 0}
                                >
                                    <option value="">No Sub Category</option>
                                    {subCategories.map((sc, i) => <option key={i} value={sc}>{sc}</option>)}
                                </select>
                            </div>
                            <div className={styles.formGroup}>
                                <label>Price ($)</label>
                                <input
                                    type="number"
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Stock Quantity</label>
                                <input
                                    type="number"
                                    value={formData.stock}
                                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                    required
                                />
                            </div>
                            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                <label>Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={3}
                                />
                            </div>
                            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                <label>Image URLs (comma separated)</label>
                                <input
                                    type="text"
                                    value={formData.images}
                                    onChange={(e) => setFormData({ ...formData, images: e.target.value })}
                                    placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg"
                                />
                            </div>
                            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                <label>Available Sizes (comma separated)</label>
                                <input
                                    type="text"
                                    value={formData.sizes}
                                    onChange={(e) => setFormData({ ...formData, sizes: e.target.value })}
                                    placeholder="S, M, L, XL, XXL"
                                />
                            </div>

                            <div className={styles.formDivider}><span>SEO Settings (AI Visibility)</span></div>

                            <div className={styles.formGroup}>
                                <label>SEO Title</label>
                                <input
                                    type="text"
                                    value={formData.seoTitle}
                                    onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>SEO Description</label>
                                <input
                                    type="text"
                                    value={formData.seoDescription}
                                    onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                                />
                            </div>

                            <div className={styles.formCheckbox}>
                                <input
                                    type="checkbox"
                                    id="isFeatured"
                                    checked={formData.isFeatured}
                                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                />
                                <label htmlFor="isFeatured">Feature on Homepage</label>
                            </div>

                            <div className={styles.fullWidth}>
                                <button type="submit" className={styles.submitBtn} disabled={loading}>
                                    {loading ? "Saving..." : (editingId ? "Update Product" : "Save Product")}
                                </button>
                            </div>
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
                            Are you sure you want to delete <strong>"{productToDelete?.title}"</strong>? This action cannot be undone.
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
