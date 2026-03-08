import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import dbConnect from "@/lib/mongodb";
import Blog from "@/models/Blog";
import styles from "./blog.module.css";

export default async function BlogPage() {
    await dbConnect();
    const blogs = await Blog.find({}).sort({ createdAt: -1 });

    return (
        <>
            <Navbar />
            <main className="container py-xl" style={{ marginTop: "100px" }}>
                <div className={styles.blogHeader}>
                    <h1>Aura Stories</h1>
                    <p>Style tips, fashion trends, and stories from our workshop.</p>
                </div>

                <div className={styles.blogGrid}>
                    {blogs.length > 0 ? (
                        blogs.map((blog) => (
                            <article key={blog._id} className={styles.blogCard}>
                                <div className={styles.imageWrapper}>
                                    <img src={blog.image || "/placeholder-blog.jpg"} alt={blog.title} />
                                </div>
                                <div className={styles.content}>
                                    <span className={styles.date}>{new Date(blog.createdAt).toLocaleDateString()}</span>
                                    <h2 className={styles.title}>{blog.title}</h2>
                                    <p className={styles.excerpt}>{blog.content.substring(0, 150)}...</p>
                                    <Link href={`/blog/${blog.slug}`} className={styles.readMore}>Read Article</Link>
                                </div>
                            </article>
                        ))
                    ) : (
                        <div className={styles.noResults}>
                            <p>Our stories are being drafted. Check back soon for style inspiration!</p>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </>
    );
}
