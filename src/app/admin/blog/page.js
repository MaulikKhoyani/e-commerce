"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Edit2, X, FileText } from "lucide-react";
import styles from "../admin.module.css";

export default function BlogAdminPage() {
    const [blogs, setBlogs] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        content: "",
        image: "",
        keywords: "",
        seoTitle: "",
        seoDescription: ""
    });

    useEffect(() => {
        fetchBlogs();
    }, []);

    const fetchBlogs = async () => {
        const res = await fetch("/api/blogs");
        const data = await res.json();
        setBlogs(data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const slug = formData.title.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");

        const blogData = {
            ...formData,
            slug,
            keywords: formData.keywords.split(",").map(k => k.trim()),
            seo: {
                title: formData.seoTitle || formData.title,
                description: formData.seoDescription || formData.title
            }
        };

        const res = await fetch("/api/blogs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(blogData),
        });

        if (res.ok) {
            setIsModalOpen(false);
            setFormData({ title: "", content: "", image: "", keywords: "", seoTitle: "", seoDescription: "" });
            fetchBlogs();
        }
        setLoading(false);
    };

    return (
        <div className={styles.blogPage}>
            <div className={styles.pageHeader}>
                <h2>Manage Fashion Blog</h2>
                <button className={styles.addBtn} onClick={() => setIsModalOpen(true)}>
                    <Plus size={18} />
                    <span>Write New Article</span>
                </button>
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Author</th>
                            <th>Date</th>
                            <th>SEO Rating</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {blogs.map((blog) => (
                            <tr key={blog._id}>
                                <td className={styles.prodInfo}>
                                    <FileText size={20} className={styles.blogIcon} />
                                    <span>{blog.title}</span>
                                </td>
                                <td>{blog.author}</td>
                                <td>{new Date(blog.createdAt).toLocaleDateString()}</td>
                                <td><span className={styles.badgeFeatured}>Optimized</span></td>
                                <td>
                                    <div className={styles.actions}>
                                        <button className={styles.editBtn}><Edit2 size={16} /></button>
                                        <button className={styles.deleteBtn}><Trash2 size={16} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className={styles.modalOverlay}>
                    <div className={`${styles.modal} ${styles.largeModal}`}>
                        <div className={styles.modalHeader}>
                            <h3>Write Blog Post</h3>
                            <button onClick={() => setIsModalOpen(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className={styles.formGrid}>
                            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                <label>Article Title</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="e.g. 5 Trends for the Modern Woman"
                                />
                            </div>
                            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                                <label>Content (Full Article)</label>
                                <textarea
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    rows={8}
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Featured Image URL</label>
                                <input
                                    type="text"
                                    value={formData.image}
                                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Primary Keywords (comma separated)</label>
                                <input
                                    type="text"
                                    value={formData.keywords}
                                    onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                                    placeholder="fashion, ethnic wear, aura"
                                />
                            </div>

                            <div className={styles.formDivider}><span>SEO Metadata (LLM & Search Visibility)</span></div>

                            <div className={styles.formGroup}>
                                <label>Meta Title</label>
                                <input
                                    type="text"
                                    value={formData.seoTitle}
                                    onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Meta Description</label>
                                <input
                                    type="text"
                                    value={formData.seoDescription}
                                    onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                                />
                            </div>

                            <div className={styles.fullWidth}>
                                <button type="submit" className={styles.submitBtn} disabled={loading}>
                                    {loading ? "Publishing..." : "Publish Post"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
