"use client";

import { useState, useEffect } from "react";
import { X, Sparkles, Copy, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import styles from "./WelcomePopup.module.css";

export default function WelcomePopup() {
    const [isOpen, setIsOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const router = useRouter();
    const couponCode = "AURA10";

    useEffect(() => {
        // Check if user has already seen the popup in this session
        const hasSeenPopup = sessionStorage.getItem("hasSeenWelcomePopup");

        if (!hasSeenPopup) {
            const timer = setTimeout(() => {
                setIsOpen(true);
            }, 1000); // Show after 1 second

            return () => clearTimeout(timer);
        }
    }, []);

    const handleClose = () => {
        setIsOpen(false);
        sessionStorage.setItem("hasSeenWelcomePopup", "true");
    };

    const handleStartShopping = () => {
        handleClose();
        router.push("/shop");
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(couponCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!isOpen) return null;

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <button className={styles.closeBtn} onClick={handleClose}>
                    <X size={24} />
                </button>

                <div className={styles.content}>
                    <div className={styles.iconWrapper}>
                        <Sparkles size={40} className={styles.icon} />
                    </div>
                    <p className={styles.subtitle}>Welcome to Aura Fashion</p>
                    <h2 className={styles.title}>Elegance Awaits You</h2>
                    <p className={styles.text}>
                        Discover our newest collection of premium ethnic and modern wear.
                        We're thrilled to have you here!
                    </p>

                    <div className={styles.discountBadge}>
                        <span>Your Exclusive Code:</span>
                        <div className={styles.codeRow}>
                            <strong>{couponCode}</strong>
                            <button
                                className={`${styles.copyBtn} ${copied ? styles.copySuccess : ""}`}
                                onClick={copyToClipboard}
                                title="Copy Code"
                            >
                                {copied ? <Check size={18} /> : <Copy size={18} />}
                            </button>
                        </div>
                        <p>Get 10% OFF on your first order</p>
                    </div>

                    <button className={styles.actionBtn} onClick={handleStartShopping}>
                        Start Shopping
                    </button>
                </div>

                <div className={styles.decorLeft}></div>
                <div className={styles.decorRight}></div>
            </div>
        </div>
    );
}
