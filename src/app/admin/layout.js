import Link from "next/link";
import { LayoutDashboard, Tag, ShoppingBag, FolderTree, MessageSquare, LogOut, Star } from "lucide-react";
import styles from "./admin.module.css";
import SidebarNav from "./SidebarNav";

export default function AdminLayout({ children }) {
    const menuItems = [
        { name: "Dashboard", icon: <LayoutDashboard size={20} />, href: "/admin" },
        { name: "Categories", icon: <FolderTree size={20} />, href: "/admin/categories" },
        { name: "Products", icon: <ShoppingBag size={20} />, href: "/admin/products" },
        { name: "Orders", icon: <Tag size={20} />, href: "/admin/orders" },
        { name: "Feedback", icon: <Star size={20} />, href: "/admin/reviews" },
        { name: "Complaints", icon: <MessageSquare size={20} />, href: "/admin/complaints" },
    ];

    return (
        <div className={styles.adminLayout}>
            <aside className={styles.sidebar}>
                <div className={styles.logo}>
                    <h2>Aura<span>Admin</span></h2>
                </div>
                <SidebarNav menuItems={menuItems} />
                <div className={styles.footer}>
                    <Link href="/" className={styles.logoutBtn} style={{ textDecoration: 'none' }}>
                        <LogOut size={20} />
                        <span>Logout</span>
                    </Link>
                </div>
            </aside>
            <main className={styles.mainContent}>
                <header className={styles.header}>
                    <h1>Admin Control Center</h1>
                    <div className={styles.userProfile}>
                        <span>Welcome, Admin</span>
                    </div>
                </header>
                <section className={styles.pageContent}>
                    {children}
                </section>
            </main>
        </div>
    );
}
