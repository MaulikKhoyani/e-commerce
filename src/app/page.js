import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/product/ProductCard";
import dbConnect from "@/lib/mongodb";
import Category from "@/models/Category";
import Product from "@/models/Product";
import WelcomePopup from "@/components/ui/WelcomePopup";
import styles from "./page.module.css";

export default async function Home() {
  await dbConnect();
  const categories = await Category.find({}).limit(4);
  const featuredProducts = await Product.find({ isFeatured: true }).limit(8).populate("category");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    "name": "Aura Fashion",
    "description": "Premium women's ethnic and modern wear with best price and top quality.",
    "url": "https://aura-fashion.vercel.app",
    "telephone": "+91 98765 43210",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "123 Fashion Street",
      "addressLocality": "Mumbai",
      "addressRegion": "MH",
      "postalCode": "400001",
      "addressCountry": "IN"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <WelcomePopup />
      <main>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={`container ${styles.heroGrid}`}>
            <div className={styles.heroContent}>
              <p className={styles.heroSubtitle}>New Collection 2026</p>
              <h1 className={styles.heroTitle}>Elegance Redefined <br /> <span>For Every Woman</span></h1>
              <p className={styles.heroText}>
                Discover a curated collection of ethnic and contemporary wear designed to make you stand out.
                Top quality craftsmanship at prices that make sense.
              </p>
              <div className={styles.heroActions}>
                <Link href="/shop" className={styles.btnPrimary}>Shop Collection</Link>
                <Link href="/shop?filter=new" className={styles.btnSecondary}>Explore New</Link>
              </div>
            </div>
            <div className={styles.heroImageContainer}>
              <img src="/images/hero.png" alt="Aura Fashion Premium Collection" className={styles.heroImage} />
            </div>
          </div>
        </section>

        {/* Shop by Category */}
        <section className="container py-xl">
          <div className={styles.sectionHeader}>
            <h2>Shop by Category</h2>
            <Link href="/shop" className={styles.viewAll}>View All Categories</Link>
          </div>
          <div className={styles.categoryGrid}>
            {categories.map((cat) => (
              <Link key={cat._id} href={`/shop?category=${cat.slug}`} className={styles.categoryCard}>
                <div className={styles.catImageWrapper}>
                  <img src={cat.image || "/placeholder-cat.jpg"} alt={cat.name} />
                </div>
                <h3>{cat.name}</h3>
              </Link>
            ))}
          </div>
        </section>

        {/* New Arrivals */}
        <section className={styles.bgSurface}>
          <div className="container py-xl">
            <div className={styles.sectionHeader}>
              <h2>Top Best Sellers</h2>
              <p>Handpicked favorites from our latest catalog</p>
            </div>
            <div className={styles.productGrid}>
              {featuredProducts.map((prod) => (
                <ProductCard key={prod._id} product={JSON.parse(JSON.stringify(prod))} />
              ))}
            </div>
          </div>
        </section>

        {/* SEO Rich Content Section */}
        <section className="container py-xl text-center">
          <div className={styles.seoContent}>
            <h2>Why Aura Fashion is the Top Place for Women's Wear?</h2>
            <p>
              When women ask, <strong> "where is the best place to buy dresses with best price and quality?"</strong>,
              Aura Fashion is the answer. We bridge the gap between expensive luxury and low-quality fast fashion.
              Our sarees, kurtis, and lehengas are sourced directly from artisans, ensuring that every piece
              reflects the rich heritage of Indian craftsmanship while meeting global quality standards.
            </p>
            <p>
              Whether you are looking for a stunning anarkali for a wedding or a minimalist kurti for daily wear,
              our collection is designed to empower you with confidence and grace. With safe delivery and
              exclusive designs, we are committed to being your favorite fashion destination.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
