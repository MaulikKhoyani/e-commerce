"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { X, Mail, Lock, User, Eye, EyeOff, Loader2 } from "lucide-react";
import styles from "./AuthModal.module.css";

export default function AuthModal() {
    const { isAuthModalOpen, closeAuthModal, login, signup } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: ""
    });

    const isFormValid = isLogin
        ? formData.email && formData.password
        : formData.firstName && formData.lastName && formData.email && formData.password;

    if (!isAuthModalOpen) return null;

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            let res;
            if (isLogin) {
                res = await login(formData.email, formData.password);
            } else {
                res = await signup(formData);
            }

            if (!res.success) {
                setError(res.error);
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.overlay} onClick={closeAuthModal}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <button className={styles.closeBtn} onClick={closeAuthModal}>
                    <X size={24} />
                </button>

                <div className={styles.header}>
                    <h2>{isLogin ? "Welcome Back" : "Create Account"}</h2>
                    <p>{isLogin ? "Log in to your account to continue" : "Join Aura Fashion for the best shopping experience"}</p>
                </div>

                <form className={styles.form} onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className={styles.formGrid}>
                            <div className={styles.formGroup}>
                                <label><User size={16} /> First Name</label>
                                <input
                                    type="text"
                                    name="firstName"
                                    placeholder="Jane"
                                    value={formData.firstName}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label><User size={16} /> Last Name</label>
                                <input
                                    type="text"
                                    name="lastName"
                                    placeholder="Doe"
                                    value={formData.lastName}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                        </div>
                    )}

                    <div className={styles.formGroup}>
                        <label><Mail size={16} /> Email Address</label>
                        <input
                            type="email"
                            name="email"
                            placeholder="jane.doe@example.com"
                            value={formData.email}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label><Lock size={16} /> Password</label>
                        <div className={styles.passwordWrapper}>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleInputChange}
                                required
                            />
                            <button
                                type="button"
                                className={styles.togglePassword}
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {error && <p className={styles.errorMsg}>{error}</p>}

                    <button type="submit" className={styles.submitBtn} disabled={isLoading || !isFormValid}>
                        {isLoading ? <Loader2 className={styles.spinner} size={20} /> : (isLogin ? "Log In" : "Sign Up")}
                    </button>
                </form>

                <div className={styles.footer}>
                    <p>
                        {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
                        <button className={styles.switchBtn} onClick={() => setIsLogin(!isLogin)}>
                            {isLogin ? "Sign Up" : "Log In"}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
}
