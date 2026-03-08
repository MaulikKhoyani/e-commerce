"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./admin.module.css";

export default function SidebarNav({ menuItems }) {
    const pathname = usePathname();

    return (
        <nav className={styles.nav}>
            {menuItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                    <Link
                        key={item.name}
                        href={item.href}
                        className={`${styles.navItem} ${isActive ? styles.active : ""}`}
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
