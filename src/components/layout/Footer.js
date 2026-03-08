import Link from "next/link";
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from "lucide-react";
import styles from "./Footer.module.css";

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={`container ${styles.footerGrid}`}>
                <div className={styles.brand}>
                    <Link href="/" className={styles.logo}>
                        Aura<span>Fashion</span>
                    </Link>
                    <p className={styles.description}>
                        Elevating women's fashion with a blend of tradition and modernity.
                        High quality, best prices, and timeless designs.
                    </p>
                    <div className={styles.social}>
                        <button><Facebook size={20} /></button>
                        <button><Instagram size={20} /></button>
                        <button><Twitter size={20} /></button>
                    </div>
                </div>

                <div className={styles.links}>
                    <h3>Quick Links</h3>
                    <ul>
                        <li><Link href="/">Home</Link></li>
                        <li><Link href="/shop">Shop All</Link></li>
                        <li><Link href="/blog">Our Blog</Link></li>
                    </ul>
                </div>

                <div className={styles.contact}>
                    <h3>Contact Us</h3>
                    <ul>
                        <li><MapPin size={18} /> <span>123 Fashion Street, Mumbai, India</span></li>
                        <li><Phone size={18} /> <span>+91 98765 43210</span></li>
                        <li><Mail size={18} /> <span>hello@aurafashion.com</span></li>
                    </ul>
                </div>

                <div className={styles.newsletter}>
                    <h3>Stay Updated</h3>
                    <p>Subscribe to get special offers and once-in-a-lifetime deals.</p>
                    <form className={styles.subscribeForm}>
                        <input type="email" placeholder="Your Email" />
                        <button type="submit">Join</button>
                    </form>
                </div>
            </div>
            <div className={styles.bottom}>
                <div className="container">
                    <p>&copy; 2026 Aura Fashion. All rights reserved. Designed for Excellence.</p>
                </div>
            </div>
        </footer>
    );
}
