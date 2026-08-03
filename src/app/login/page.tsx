"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Eye, EyeOff, ChevronDown, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { loginWithMobile, loginWithPassword } from "@/lib/auth-store";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LoginPage() {
  const { user, refresh } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.replace("/");
    }
  }, [user, router]);

  const [mode, setMode] = useState<"otp" | "password">("otp");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Real-time field errors
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function FieldError({ msg }: { msg?: string }) {
    if (!msg) return null;
    return (
      <p style={{
        fontSize: "0.75rem",
        color: "#D32F2F",
        marginTop: "0.25rem",
        display: "flex",
        alignItems: "center",
        gap: "4px",
      }} role="alert">
        <AlertCircle size={12} aria-hidden="true" />
        {msg}
      </p>
    );
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const mobileErr = !mobile ? "Mobile Number is required."
      : mobile.length !== 10 ? "Mobile Number must be exactly 10 digits."
      : "";
    if (mobileErr) {
      setFieldErrors((prev) => ({ ...prev, mobile: mobileErr }));
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setOtpSent(true);
    toast.success(`OTP sent to +91 ${mobile}`);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) { toast.error("Please enter the 6-digit OTP"); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    // For dev: OTP 123456 always works; otherwise check registered mobile
    if (otp !== "123456") {
      const loggedIn = await loginWithMobile(mobile);
      if (!loggedIn) { setLoading(false); toast.error("No account found with this mobile number. Please register first."); return; }
    } else {
      // Demo OTP — try to find user, or allow anyway
      await loginWithMobile(mobile);
    }
    setLoading(false);
    await refresh();
    toast.success("Login successful!");
    router.push("/matches");
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!email) newErrors.email = "Email or mobile number is required.";
    else if (email.includes("@") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Email address is invalid.";
    if (!password) newErrors.password = "Password is required.";
    else if (password.length < 6) newErrors.password = "Password must be at least 6 characters.";
    if (Object.keys(newErrors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...newErrors }));
      return;
    }
    setLoading(true);
    const loggedIn = await loginWithPassword(email, password);
    setLoading(false);
    if (!loggedIn) {
      toast.error("Invalid credentials. Check your mobile number / email and password.");
      return;
    }
    await refresh();
    toast.success("Login successful!");
    router.push("/matches");
  };

  return (
    <>
      <Navbar />
      <main style={{ background: "var(--bg-page)", minHeight: "calc(100vh - 120px)", display: "flex", alignItems: "center", padding: "2.5rem 0" }}>
        <div className="container">
          <div style={{ display: "flex", justifyContent: "center" }}>
            <div style={{ width: "100%", maxWidth: "420px" }}>
              <div style={{ background: "#fff", border: "1px solid var(--border-color)", borderRadius: "var(--radius-xl)", overflow: "hidden", boxShadow: "var(--shadow-md)" }}>
                {/* Green header */}
                <div style={{ background: "var(--bm-green)", padding: "1rem 1.5rem", textAlign: "center" }}>
                  <h1 style={{ color: "#fff", fontWeight: 700, fontSize: "1.0625rem", margin: 0 }}>Login to Tamil Matrimony</h1>
                </div>

                {/* Tabs */}
                <div style={{ display: "flex", borderBottom: "1px solid var(--border-color)" }}>
                  {(["otp", "password"] as const).map((m) => (
                    <button key={m} onClick={() => { setMode(m); setOtpSent(false); }} style={{ flex: 1, padding: "0.75rem", background: "none", border: "none", cursor: "pointer", fontSize: "0.875rem", fontWeight: 700, fontFamily: "var(--font-sans)", color: mode === m ? "var(--bm-orange)" : "var(--text-medium)", borderBottom: mode === m ? "2px solid var(--bm-orange)" : "2px solid transparent" }}>
                      {m === "otp" ? "Login with OTP" : "Login with Password"}
                    </button>
                  ))}
                </div>

                <div style={{ padding: "1.5rem" }}>
                  {mode === "otp" && !otpSent && (
                    <form onSubmit={handleSendOtp}>
                        <div style={{ marginBottom: "1.125rem" }}>
                        <label className="form-label">Mobile Number</label>
                        <div style={{ display: "flex" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "4px", border: "1.5px solid var(--border-color)", borderRight: "none", borderRadius: "var(--radius-md) 0 0 var(--radius-md)", padding: "0.625rem 0.625rem", background: "#F7F7F7", fontSize: "0.875rem", color: "var(--text-dark)", fontWeight: 600, whiteSpace: "nowrap", flexShrink: 0 }}>
                            +91 <ChevronDown size={12} />
                          </div>
                          <input
                            type="tel"
                            className="form-input"
                            placeholder="Enter Mobile Number"
                            maxLength={10}
                            value={mobile}
                            onChange={(e) => {
                              const v = e.target.value.replace(/\D/g, "");
                              setMobile(v);
                              if (!v) setFieldErrors((p) => ({ ...p, mobile: "Mobile Number is required." }));
                              else if (v.length !== 10) setFieldErrors((p) => ({ ...p, mobile: "Mobile Number must be exactly 10 digits." }));
                              else setFieldErrors((p) => { const n = { ...p }; delete n.mobile; return n; });
                            }}
                            style={{
                              borderRadius: "0 var(--radius-md) var(--radius-md) 0",
                              borderColor: fieldErrors.mobile ? "#D32F2F" : undefined,
                            }}
                          />
                        </div>
                        <FieldError msg={fieldErrors.mobile} />
                        {!fieldErrors.mobile && (
                          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>OTP will be sent to this number. Use 123456 to demo.</p>
                        )}
                      </div>
                      <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
                        {loading ? "Sending..." : "Send OTP"}
                      </button>
                    </form>
                  )}

                  {mode === "otp" && otpSent && (
                    <form onSubmit={handleVerifyOtp}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.875rem" }}>
                        <p style={{ fontSize: "0.875rem", color: "var(--text-medium)" }}>OTP sent to <strong>+91 {mobile}</strong></p>
                        <button type="button" onClick={() => setOtpSent(false)} style={{ fontSize: "0.8125rem", color: "var(--bm-orange)", background: "none", border: "none", cursor: "pointer", fontFamily: "var(--font-sans)", fontWeight: 600 }}>Change</button>
                      </div>
                      <div style={{ marginBottom: "1rem" }}>
                        <label className="form-label">Enter 6-digit OTP</label>
                        <input type="text" className="form-input" placeholder="- - - - - -" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} style={{ textAlign: "center", fontSize: "1.125rem", letterSpacing: "0.25em" }} autoFocus />
                      </div>
                      <div style={{ textAlign: "right", marginBottom: "1.125rem" }}>
                        <button type="button" onClick={() => toast.success("OTP resent")} style={{ fontSize: "0.8125rem", color: "var(--bm-orange)", background: "none", border: "none", cursor: "pointer", fontFamily: "var(--font-sans)", fontWeight: 600 }}>Resend OTP</button>
                      </div>
                      <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
                        {loading ? "Verifying..." : "Verify & Login"}
                      </button>
                    </form>
                  )}

                  {mode === "password" && (
                    <form onSubmit={handlePasswordLogin}>
                      <div style={{ marginBottom: "1rem" }}>
                        <label className="form-label">Email ID / Mobile Number</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Enter Email ID or Mobile Number"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            const v = e.target.value;
                            if (!v) setFieldErrors((p) => ({ ...p, email: "Email or mobile is required." }));
                            else if (v.includes("@") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) setFieldErrors((p) => ({ ...p, email: "Email is invalid." }));
                            else setFieldErrors((p) => { const n = { ...p }; delete n.email; return n; });
                          }}
                          style={{ borderColor: fieldErrors.email ? "#D32F2F" : undefined }}
                        />
                        <FieldError msg={fieldErrors.email} />
                      </div>
                      <div style={{ marginBottom: "0.375rem" }}>
                        <label className="form-label">Password</label>
                        <div style={{ position: "relative" }}>
                          <input
                            type={showPassword ? "text" : "password"}
                            className="form-input"
                            placeholder="Enter Password"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              const v = e.target.value;
                              if (!v) setFieldErrors((p) => ({ ...p, password: "Password is required." }));
                              else if (v.length < 6) setFieldErrors((p) => ({ ...p, password: "Password must be at least 6 characters." }));
                              else setFieldErrors((p) => { const n = { ...p }; delete n.password; return n; });
                            }}
                            style={{ paddingRight: "2.5rem", borderColor: fieldErrors.password ? "#D32F2F" : undefined }}
                          />
                          <button type="button" onClick={() => setShowPassword((v) => !v)} style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 0 }}>
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        <FieldError msg={fieldErrors.password} />
                      </div>
                      <div style={{ textAlign: "right", marginBottom: "1.125rem" }}>
                        <Link href="/forgot-password" style={{ fontSize: "0.8125rem", color: "var(--bm-orange)", textDecoration: "none", fontWeight: 600 }}>Forgot Password?</Link>
                      </div>
                      <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
                        {loading ? "Logging in..." : "Login"}
                      </button>
                    </form>
                  )}

                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", margin: "1rem 0" }}>
                    <div style={{ flex: 1, height: "1px", background: "var(--border-color)" }} />
                    <span style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>OR</span>
                    <div style={{ flex: 1, height: "1px", background: "var(--border-color)" }} />
                  </div>

                  <div style={{ textAlign: "center" }}>
                    <p style={{ fontSize: "0.875rem", color: "var(--text-medium)", marginBottom: "0.75rem" }}>Not registered yet?</p>
                    <Link href="/register" className="btn btn-green" style={{ width: "100%", justifyContent: "center", display: "flex" }}>Register Free</Link>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: "1.25rem", textAlign: "center" }}>
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Trusted by 25 Lakh+ Tamil families &nbsp;•&nbsp; 100% Verified Profiles &nbsp;•&nbsp; Secure &amp; Private</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
