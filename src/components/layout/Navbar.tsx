"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  ChevronDown, HelpCircle, Menu, X,
  Home, Heart, Send, MessageSquare, Search, Bell, LogOut, Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

const LANGUAGES = [
  "Assamese", "Bengali", "Bihari", "Gujarati", "Hindi",
  "Kannada", "Kerala", "Marathi", "Marwadi", "Oriya",
  "Parsi", "Punjabi", "Rajasthani", "Sindhi", "Tamil",
  "Telugu", "Urdu",
];

const GUEST_NAV = [
  {
    label: "Search",
    href: "/search",
    children: [
      { label: "Search by Profile ID", href: "/search?tab=profileid" },
      { label: "Advanced Search", href: "/search" },
      { label: "Search by Community", href: "/search" },
    ],
  },
  {
    label: "Matches",
    href: "/matches",
    children: [
      { label: "My Matches", href: "/matches" },
      { label: "New Matches", href: "/matches?filter=new" },
      { label: "Shortlisted", href: "/shortlisted" },
    ],
  },
  {
    label: "Inbox",
    href: "/notifications",
    children: [
      { label: "Notifications", href: "/notifications" },
      { label: "Interests Received", href: "/interests" },
    ],
  },
  {
    label: "Membership",
    href: "/membership",
    children: [
      { label: "View All Plans", href: "/membership" },
      { label: "Upgrade to Gold", href: "/membership#gold" },
    ],
  },
];

// Logged-in top nav icons (matches BharatMatrimony exactly)
const LOGGED_IN_NAV = [
  { label: "Home", href: "/", icon: <Home size={18} /> },
  { label: "Matches", href: "/matches", icon: <Heart size={18} /> },
  { label: "Interests", href: "/interests", icon: <Send size={18} /> },
  { label: "Messages", href: "/messages", icon: <MessageSquare size={18} /> },
  { label: "Search", href: "/search", icon: <Search size={18} /> },
  { label: "Notification", href: "/notifications", icon: <Bell size={18} /> },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/");
    setProfileMenuOpen(false);
  };

  // Is a nav item active?
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  // ── LOGGED-IN NAVBAR ─────────────────────────────────────────────
  if (user) {
    return (
      <header
        style={{
          background: "#fff",
          borderBottom: "1px solid #e0e0e0",
          position: "sticky",
          top: 0,
          zIndex: 100,
          boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
        }}
      >
        <div
          style={{
            maxWidth: "1140px",
            margin: "0 auto",
            padding: "0 1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "56px",
            gap: "1rem",
          }}
        >
          {/* Logo */}
          <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", flexShrink: 0 }}>
            <img
              src="/logo.svg"
              alt="Elite Tamil Matrimony"
              style={{ height: "44px", width: "auto", display: "block" }}
            />
          </Link>

          {/* Icon nav */}
          <nav style={{ display: "flex", alignItems: "center", gap: "0" }}>
            {LOGGED_IN_NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "2px",
                    padding: "0 0.75rem",
                    height: "56px",
                    justifyContent: "center",
                    color: active ? "var(--primary)" : "#555",
                    textDecoration: "none",
                    fontSize: "0.6875rem",
                    fontWeight: active ? 700 : 500,
                    borderBottom: active ? "2px solid var(--primary)" : "2px solid transparent",
                    position: "relative",
                  }}
                >
                  {item.icon}
                  {item.label}
                  {/* Notification badge for specific items */}
                  {item.label === "Interests" && (
                    <span
                      style={{
                        position: "absolute",
                        top: "8px",
                        right: "8px",
                        background: "var(--primary)",
                        color: "#fff",
                        borderRadius: "50%",
                        width: "14px",
                        height: "14px",
                        fontSize: "0.5625rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 700,
                      }}
                    >
                      2
                    </span>
                  )}
                  {item.label === "Notification" && (
                    <span
                      style={{
                        position: "absolute",
                        top: "8px",
                        right: "6px",
                        background: "var(--primary)",
                        color: "#fff",
                        borderRadius: "50%",
                        width: "14px",
                        height: "14px",
                        fontSize: "0.5625rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 700,
                      }}
                    >
                      3
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Switch account + Avatar */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", flexShrink: 0 }}>
            {/* Gold Upgrade CTA */}
            <button
              onClick={() => router.push("/membership")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "5px",
                background: "linear-gradient(135deg, #C8973A 0%, #E8C060 50%, #C8973A 100%)",
                border: "none",
                borderRadius: "20px",
                padding: "0.3rem 0.875rem",
                fontSize: "0.75rem",
                fontWeight: 700,
                color: "#fff",
                cursor: "pointer",
                fontFamily: "var(--font-sans)",
                whiteSpace: "nowrap",
                boxShadow: "0 2px 8px rgba(200,151,58,0.35)",
                letterSpacing: "0.02em",
              }}
            >
              <Sparkles size={12} />
               Upgrade
            </button>

            {/* Avatar dropdown */}
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setProfileMenuOpen((v) => !v)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "2px",
                  fontFamily: "var(--font-sans)",
                }}
              >
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: "#ddd",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#555",
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    overflow: "hidden",
                    border: "1px solid #ccc",
                  }}
                >
                  {user.photoUrl ? (
                    <img
                      src={user.photoUrl}
                      alt={user.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="7" r="4" fill="#888" />
                      <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" fill="#888" />
                    </svg>
                  )}
                </div>
                <ChevronDown size={12} style={{ color: "#777" }} />
              </button>

              {profileMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 8px)",
                    right: 0,
                    background: "#fff",
                    border: "1px solid #e0e0e0",
                    borderRadius: "8px",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
                    minWidth: "210px",
                    zIndex: 300,
                  }}
                >
                  {/* User info header */}
                  <div
                    style={{
                      padding: "0.875rem 1rem",
                      borderBottom: "1px solid #f0f0f0",
                      background: "#fafafa",
                      borderRadius: "8px 8px 0 0",
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: "0.9375rem", color: "#222" }}>{user.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "#888", marginTop: "2px" }}>{user.id}</div>
                  </div>

                  {[
                    { label: "My Profile", href: `/profile/${user.id}` },
                    { label: "Edit Profile", href: "/profile/edit" },
                    { label: "My Matches", href: "/matches" },
                    { label: "Interests", href: "/interests" },
                    { label: "Settings", href: "/settings" },
                  ].map((item) => (
                    <Link
                      key={item.href + item.label}
                      href={item.href}
                      onClick={() => setProfileMenuOpen(false)}
                      style={{
                        display: "block",
                        padding: "0.5rem 1rem",
                        fontSize: "0.875rem",
                        color: "#333",
                        textDecoration: "none",
                        borderBottom: "1px solid #f5f5f5",
                      }}
                    >
                      {item.label}
                    </Link>
                  ))}

                  <button
                    onClick={handleLogout}
                    style={{
                      width: "100%",
                      padding: "0.625rem 1rem",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "0.875rem",
                      color: "var(--primary)",
                      fontFamily: "var(--font-sans)",
                      fontWeight: 700,
                      textAlign: "left",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      borderRadius: "0 0 8px 8px",
                    }}
                  >
                    <LogOut size={14} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
    );
  }

  // ── GUEST NAVBAR ─────────────────────────────────────────────────
  return (
    <header style={{ position: "sticky", top: 0, zIndex: 100, background: "#fff" }}>
      {/* Language bar */}
      <div style={{ background: "#f8f8f8", borderBottom: "1px solid #eee", padding: "4px 0" }}>
        <div
          style={{
            maxWidth: "1140px",
            margin: "0 auto",
            padding: "0 1rem",
            display: "flex",
            alignItems: "center",
            gap: "0.875rem",
            flexWrap: "wrap",
          }}
        >
          {LANGUAGES.map((lang) => (
            <a
              key={lang}
              href="#"
              style={{
                color: lang === "Tamil" ? "var(--primary)" : "#777",
                textDecoration: "none",
                fontWeight: lang === "Tamil" ? 700 : 400,
                fontSize: "0.75rem",
              }}
            >
              {lang}
            </a>
          ))}
        </div>
      </div>

      {/* Main header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e0e0e0", padding: "0.5rem 0" }}>
        <div
          style={{
            maxWidth: "1140px",
            margin: "0 auto",
            padding: "0 1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Logo */}
          <Link href="/" style={{ textDecoration: "none", display: "flex", flexDirection: "column", gap: "2px" }}>
            <span style={{ fontSize: "0.5625rem", color: "#aaa", letterSpacing: "0.03em" }}>Trusted Tamil Matrimony</span>
            <img
              src="/logo.svg"
              alt="Elite Tamil Matrimony"
              style={{ height: "40px", width: "auto", display: "block" }}
            />
          </Link>

          {/* Desktop nav */}
          <nav className="desktop-nav" style={{ alignItems: "center", gap: "0" }}>
            {GUEST_NAV.map((item) => (
              <div
                key={item.label}
                style={{ position: "relative" }}
                onMouseEnter={() => setOpenDropdown(item.label)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <Link
                  href={item.href}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "0.625rem 0.875rem",
                    color: "#333",
                    textDecoration: "none",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    transition: "color 0.15s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--primary)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#333")}
                >
                  {item.label}
                  <ChevronDown size={13} style={{ color: "#999", marginTop: "1px" }} />
                </Link>

                {openDropdown === item.label && item.children && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      background: "#fff",
                      border: "1px solid #e0e0e0",
                      borderRadius: "6px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
                      minWidth: "200px",
                      zIndex: 200,
                      animation: "fadeIn 0.15s ease",
                    }}
                  >
                    {item.children.map((child) => (
                      <Link
                        key={child.href + child.label}
                        href={child.href}
                        style={{
                          display: "block",
                          padding: "0.5rem 1rem",
                          fontSize: "0.8125rem",
                          color: "#333",
                          textDecoration: "none",
                          borderBottom: "1px solid #f5f5f5",
                          transition: "background 0.12s, color 0.12s",
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--primary-light)"; e.currentTarget.style.color = "var(--primary)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#333"; }}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Right */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span className="desktop-nav" style={{ fontSize: "0.8125rem", color: "#777", alignItems: "center" }}>Already a member?</span>
            <Link
              href="/login"
              style={{
                border: "1.5px solid var(--primary)",
                color: "var(--primary)",
                padding: "0.375rem 1.125rem",
                borderRadius: "4px",
                fontWeight: 700,
                fontSize: "0.875rem",
                textDecoration: "none",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                transition: "background 0.15s, color 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--primary)"; e.currentTarget.style.color = "#fff"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--primary)"; }}
            >
              Login
            </Link>
            <a
              href="/faq"
              className="desktop-nav"
              style={{
                alignItems: "center",
                gap: "4px",
                color: "#777",
                textDecoration: "none",
                fontSize: "0.8125rem",
              }}
            >
              <HelpCircle size={15} />
              Help
            </a>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="mobile-menu-btn"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "4px",
                color: "#333",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={{ background: "#fff", borderBottom: "1px solid #e0e0e0" }}>
          <div style={{ maxWidth: "1140px", margin: "0 auto", padding: "0.75rem 1rem" }}>
            {GUEST_NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                style={{
                  display: "block",
                  padding: "0.625rem 0",
                  color: "#333",
                  textDecoration: "none",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  borderBottom: "1px solid #f5f5f5",
                }}
              >
                {item.label}
              </Link>
            ))}
            <div style={{ paddingTop: "0.75rem", display: "flex", gap: "0.75rem" }}>
              <Link
                href="/login"
                style={{
                  padding: "0.4375rem 1rem",
                  border: "1.5px solid var(--bm-orange)",
                  color: "var(--bm-orange)",
                  borderRadius: "4px",
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                Login
              </Link>
              <Link
                href="/register"
                style={{
                  padding: "0.4375rem 1rem",
                  background: "var(--primary)",
                  color: "#fff",
                  borderRadius: "4px",
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                Register Free
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
