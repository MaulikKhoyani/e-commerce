"use client";

import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
    const [cartItems, setCartItems] = useState([]);
    const [appliedCoupon, setAppliedCoupon] = useState(null);

    // Load cart and coupon from sessionStorage on mount
    useEffect(() => {
        const savedCart = sessionStorage.getItem("cart");
        if (savedCart) setCartItems(JSON.parse(savedCart));

        const savedCoupon = sessionStorage.getItem("appliedCoupon");
        if (savedCoupon) setAppliedCoupon(savedCoupon);
    }, []);

    // Save cart to sessionStorage on change
    useEffect(() => {
        sessionStorage.setItem("cart", JSON.stringify(cartItems));
    }, [cartItems]);

    // Save coupon to sessionStorage on change
    useEffect(() => {
        if (appliedCoupon) {
            sessionStorage.setItem("appliedCoupon", appliedCoupon);
        } else {
            sessionStorage.removeItem("appliedCoupon");
        }
    }, [appliedCoupon]);

    // Reset coupon if cart becomes empty
    useEffect(() => {
        if (cartItems.length === 0 && appliedCoupon) {
            setAppliedCoupon(null);
        }
    }, [cartItems, appliedCoupon]);

    const addToCart = (product, quantity = 1) => {
        setCartItems(prev => {
            const existing = prev.find(item =>
                item._id === product._id && item.selectedSize === product.selectedSize
            );
            if (existing) {
                return prev.map(item =>
                    (item._id === product._id && item.selectedSize === product.selectedSize)
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            }
            return [...prev, { ...product, quantity }];
        });
    };

    const removeFromCart = (id, selectedSize = "") => {
        setCartItems(prev => prev.filter(item =>
            !(item._id === id && (item.selectedSize || "") === (selectedSize || ""))
        ));
    };

    const applyCoupon = (code) => {
        if (code.toUpperCase() === "AURA10") {
            setAppliedCoupon("AURA10");
            return true;
        }
        return false;
    };

    const removeCoupon = () => {
        setAppliedCoupon(null);
    };

    const clearCart = () => {
        setCartItems([]);
        setAppliedCoupon(null);
    };

    const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    const discount = appliedCoupon ? subtotal * 0.1 : 0;
    const finalTotal = subtotal - discount;

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            cartCount,
            appliedCoupon,
            applyCoupon,
            removeCoupon,
            clearCart,
            subtotal,
            discount,
            finalTotal
        }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
