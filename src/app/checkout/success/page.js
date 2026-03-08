import Link from "next/link";
import { CheckCircle } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function SuccessPage() {
    return (
        <>
            <Navbar />
            <main className="container text-center" style={{ marginTop: "200px", marginBottom: "100px" }}>
                <CheckCircle size={80} style={{ color: "var(--success)", marginBottom: "2rem" }} />
                <h1 style={{ fontSize: "3rem", marginBottom: "1rem" }}>Order Placed Successfully!</h1>
                <p style={{ color: "var(--text-muted)", fontSize: "1.2rem", maxWidth: "600px", margin: "0 auto 3rem" }}>
                    Thank you for choosing Aura Fashion. Your order #ORD-9912 has been received and is being prepared for shipment.
                </p>
                <div style={{ display: "flex", gap: "1.5rem", justifyContent: "center" }}>
                    <Link href="/shop" className="btn-primary" style={{ background: "var(--text-main)", color: "white", padding: "1rem 2rem", borderRadius: "4px", fontWeight: "600" }}>
                        Continue Shopping
                    </Link>
                    <Link href="/" style={{ padding: "1rem 2rem", border: "1px solid var(--border)", borderRadius: "4px", fontWeight: "600" }}>
                        Return Home
                    </Link>
                </div>
            </main>
            <Footer />
        </>
    );
}
