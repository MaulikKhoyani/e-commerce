"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, ShoppingBag, Heart, Menu, X, ArrowRight, ClipboardList, User, LogOut } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import AuthModal from "@/components/auth/AuthModal";
import styles from "./Navbar.module.css";

export default function Navbar() {
    const [categories, setCategories] = useState([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const { cartCount } = useCart();
    const { wishlistCount } = useWishlist();
    const { user, logout, openAuthModal, isLoading } = useAuth();

    useEffect(() => {
        fetch("/api/categories")
            .then(res => res.json())
            .then(data => setCategories(data));

        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        if (searchQuery.trim().length > 0) {
            setIsSearching(true);
            const debounce = setTimeout(() => {
                fetch(`/api/products?search=${searchQuery}`)
                    .then(res => res.json())
                    .then(data => {
                        setSearchResults(data.slice(0, 5)); // Show top 5 results
                        setIsSearching(false);
                    })
                    .catch(() => setIsSearching(false));
            }, 300);
            return () => clearTimeout(debounce);
        } else {
            setSearchResults([]);
        }
    }, [searchQuery]);

    return (
        <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
            <div className={`container ${styles.navContainer}`}>
                <button className={styles.mobileMenuBtn} onClick={() => setIsMenuOpen(!isMenuOpen)}>
                    {isMenuOpen ? <X /> : <Menu />}
                </button>

                <Link href="/" className={styles.logo}>
                    Aura<span>Fashion</span>
                </Link>

                <nav className={`${styles.nav} ${isMenuOpen ? styles.navOpen : ""}`}>
                    <Link href="/" className={styles.navLink}>Home</Link>

                    {categories.length <= 4 ? (
                        categories.map(cat => (
                            <Link key={cat._id} href={`/shop?category=${cat.slug}`} className={styles.navLink}>
                                {cat.name}
                            </Link>
                        ))
                    ) : (
                        <div className={styles.dropdown}>
                            <button className={styles.dropdownBtn}>
                                Categories
                                <span className={styles.arrow}>▾</span>
                            </button>
                            <div className={styles.dropdownContent}>
                                {categories.map(cat => (
                                    <Link key={cat._id} href={`/shop?category=${cat.slug}`} className={styles.dropdownLink}>
                                        {cat.name}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    <Link href="/blog" className={styles.navLink}>Blog</Link>
                </nav>

                <div className={styles.actions}>
                    <div className={`${styles.searchWrapper} ${isSearchOpen ? styles.searchActive : ""}`}>
                        <button
                            className={styles.actionIcon}
                            onClick={() => setIsSearchOpen(!isSearchOpen)}
                        >
                            {isSearchOpen ? <X size={22} /> : <Search size={22} />}
                        </button>

                        {isSearchOpen && (
                            <div className={styles.searchContainer}>
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    className={styles.searchInput}
                                    autoFocus
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                {searchResults.length > 0 && (
                                    <div className={styles.searchResults}>
                                        {searchResults.map(product => (
                                            <Link
                                                key={product._id}
                                                href={`/product/${product.slug}`}
                                                className={styles.searchResultItem}
                                                onClick={() => {
                                                    setIsSearchOpen(false);
                                                    setSearchQuery("");
                                                }}
                                            >
                                                <img src={product.images[0]} alt={product.title} className={styles.searchResultImg} />
                                                <div className={styles.searchResultInfo}>
                                                    <p className={styles.searchResultTitle}>{product.title}</p>
                                                    <p className={styles.searchResultPrice}>${product.price}</p>
                                                </div>
                                                <ArrowRight size={14} className={styles.searchResultArrow} />
                                            </Link>
                                        ))}
                                        <Link
                                            href={`/shop?search=${searchQuery}`}
                                            className={styles.viewAllResults}
                                            onClick={() => {
                                                setIsSearchOpen(false);
                                                setSearchQuery("");
                                            }}
                                        >
                                            View all results
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <Link href="/wishlist" className={styles.wishlistIcon}>
                        <Heart size={22} />
                        {wishlistCount > 0 && <span className={styles.badge}>{wishlistCount}</span>}
                    </Link>
                    <Link href="/cart" className={styles.cartIcon}>
                        <ShoppingBag size={22} />
                        {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
                    </Link>

                    <div className={styles.authWrapper}>
                        {isLoading ? null : user ? (
                            <div className={styles.userProfile}>
                                <button className={styles.actionIcon} title="Profile">
                                    <User size={22} />
                                </button>
                                <div className={styles.userDropdown}>
                                    <div className={styles.userInfo}>
                                        <p>{user.firstName} {user.lastName}</p>
                                        <span>{user.email}</span>
                                    </div>
                                    <Link href="/orders" className={styles.dropdownItem}>
                                        <ClipboardList size={16} /> My Orders
                                    </Link>
                                    <button onClick={logout} className={`${styles.dropdownItem} ${styles.logoutBtn}`}>
                                        <LogOut size={16} /> Logout
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button onClick={openAuthModal} className={styles.loginBtn}>
                                Login
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <AuthModal />
        </header>
    );
}
