"use client";

import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { MOCK_PROFILES, MOCK_GROOM_PROFILES } from "@/data/mock-profiles";
import { SlidersHorizontal, MoreVertical, Phone, MessageSquare } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

const ALL_PROFILES = [...MOCK_PROFILES, ...MOCK_GROOM_PROFILES];

// ── MOCK INTERESTS DATA ──────────────────────────────────────────────
const INTERESTS_RECEIVED = [
  { ...ALL_PROFILES[0], sentDate: "18 Jul 26", status: "pending" },
  { ...ALL_PROFILES[1], sentDate: "17 Jul 26", status: "pending" },
  { ...ALL_PROFILES[2], sentDate: "15 Jul 26", status: "accepted" },
  { ...ALL_PROFILES[3], sentDate: "12 Jul 26", status: "declined" },
];

const INTERESTS_SENT = [
  { ...ALL_PROFILES[4], sentDate: "18 Jul 26", status: "pending" },
  { ...ALL_PROFILES[5], sentDate: "16 Jul 26", status: "accepted" },
];

const PhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 014.69 12 19.79 19.79 0 011.73 5.35a2 2 0 012-1.73h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L7.91 9.59a16 16 0 006.5 6.5l.95-.95a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
  </svg>
);

function InterestCard({
  profile,
  direction,
  sentDate,
  status,
}: {
  profile: (typeof ALL_PROFILES)[0];
  direction: "sent" | "received";
  sentDate: string;
  status: string;
}) {
  const photo =
    profile.photoUrl ||
    (profile.gender === "male"
      ? "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=300"
      : "https://images.pexels.com/photos/1587009/pexels-photo-1587009.jpeg?auto=compress&cs=tinysrgb&w=300");

  const attrs = [
    `${profile.age} yrs`,
    profile.height || "5'7\"",
    profile.community,
    profile.education,
    profile.occupation,
    profile.income ? `₹ ${profile.income}` : "₹0 - 1 lakh per annum",
    profile.location,
  ].filter(Boolean);

  // Deterministic newly-joined flag based on profile id to avoid hydration mismatch
  const numericId = parseInt(profile.id.replace(/\D/g, "") || "0", 10);
  const isNewlyJoined = numericId % 3 === 0;

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        display: "flex",
        gap: "1rem",
        padding: "0",
        overflow: "hidden",
        marginBottom: "1rem",
        position: "relative",
      }}
    >
      {/* Photo */}
      <div style={{ width: "140px", flexShrink: 0, position: "relative" }}>
        <Link href={`/profile/${profile.id}`}>
          <img
            src={photo}
            alt={profile.name}
            style={{ width: "100%", height: "180px", objectFit: "cover", objectPosition: "top", display: "block" }}
          />
        </Link>
        {/* Newly Joined ribbon */}
        {isNewlyJoined && (
          <div
            style={{
              position: "absolute",
              top: "12px",
              left: "-2px",
              background: "#E8401A",
              color: "#fff",
              fontSize: "0.5625rem",
              fontWeight: 900,
              padding: "3px 10px 3px 8px",
              lineHeight: 1.3,
              clipPath: "polygon(0 0, 100% 0, 88% 50%, 100% 100%, 0 100%)",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              zIndex: 2,
            }}
          >
            NEWLY<br />JOINED
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: "1rem 1rem 1rem 0", display: "flex", flexDirection: "column", gap: "0.375rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <Link
              href={`/profile/${profile.id}`}
              style={{ fontWeight: 700, fontSize: "1rem", color: "#222", textDecoration: "none" }}
            >
              {profile.name}
            </Link>
            <div style={{ fontSize: "0.75rem", color: "#888", marginTop: "1px" }}>
              {profile.id}
            </div>
          </div>
          {/* Three-dot menu */}
          <button style={{ background: "none", border: "none", cursor: "pointer", color: "#888", padding: "4px" }}>
            <MoreVertical size={16} />
          </button>
        </div>

        {/* Attributes */}
        <div style={{ fontSize: "0.8125rem", color: "#444", lineHeight: 1.6 }}>
          {attrs.map((a, i) => (
            <span key={`${a}-${i}`}>
              {a}
              {i < attrs.length - 1 && <span style={{ margin: "0 4px", color: "#ccc" }}>•</span>}
            </span>
          ))}
        </div>

        {/* Sent info */}
        <div style={{ fontSize: "0.8125rem", color: "#555", marginTop: "4px" }}>
          {direction === "sent"
            ? `You sent him an interest - ${sentDate}`
            : `Sent you an interest - ${sentDate}`}
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.25rem" }}>
          {direction === "received" ? (
            <>
              <button
                onClick={() => toast.success("Interest Accepted!")}
                style={{
                  padding: "0.375rem 1rem",
                  border: "1.5px solid #ddd",
                  borderRadius: "20px",
                  background: "#fff",
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                  color: "#333",
                }}
              >
                Accept
              </button>
              <button
                onClick={() => toast("Interest Declined")}
                style={{
                  padding: "0.375rem 1rem",
                  border: "1.5px solid #ddd",
                  borderRadius: "20px",
                  background: "#fff",
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                  color: "#E8401A",
                }}
              >
                Decline
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => toast("Calling feature requires premium")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  padding: "0.375rem 1rem",
                  border: "1.5px solid #ddd",
                  borderRadius: "20px",
                  background: "#fff",
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                  color: "#333",
                }}
              >
                <PhoneIcon />
                Call Now
              </button>
              <button
                onClick={() => toast.success(`Message sent to ${profile.name}!`)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  padding: "0.375rem 1.125rem",
                  border: "none",
                  borderRadius: "20px",
                  background: "var(--bm-orange)",
                  color: "#fff",
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                }}
              >
                <MessageSquare size={14} />
                Send Message
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InterestsPage() {
  const [tab, setTab] = useState<"regular" | "prime">("regular");
  const [sideSection, setSideSection] = useState<"received" | "sent">("sent");
  const [receivedFilter, setReceivedFilter] = useState<"all" | "pending" | "accepted" | "declined">("all");
  const [sentFilter, setSentFilter] = useState<"all" | "pending" | "accepted" | "declined">("all");

  const receivedCounts = {
    all: INTERESTS_RECEIVED.length,
    pending: INTERESTS_RECEIVED.filter((i) => i.status === "pending").length,
    accepted: INTERESTS_RECEIVED.filter((i) => i.status === "accepted").length,
    declined: INTERESTS_RECEIVED.filter((i) => i.status === "declined").length,
  };

  const sentCounts = {
    all: INTERESTS_SENT.length,
    pending: INTERESTS_SENT.filter((i) => i.status === "pending").length,
    accepted: INTERESTS_SENT.filter((i) => i.status === "accepted").length,
    declined: INTERESTS_SENT.filter((i) => i.status === "declined").length,
  };

  const displayedReceived =
    receivedFilter === "all"
      ? INTERESTS_RECEIVED
      : INTERESTS_RECEIVED.filter((i) => i.status === receivedFilter);

  const displayedSent =
    sentFilter === "all"
      ? INTERESTS_SENT
      : INTERESTS_SENT.filter((i) => i.status === sentFilter);

  return (
    <>
      <Navbar />
      <main style={{ background: "#f2f2f2", minHeight: "100vh" }}>
        {/* Regular / PRIME + search bar row */}
        <div
          style={{
            background: "#fff",
            borderBottom: "1px solid #e0e0e0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0 1.5rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0" }}>
            {(["regular", "prime"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: "0.75rem 2rem",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.9375rem",
                  fontWeight: tab === t ? 700 : 400,
                  color: tab === t ? "var(--bm-orange)" : "#555",
                  borderBottom: tab === t ? "2px solid var(--bm-orange)" : "2px solid transparent",
                  textTransform: "capitalize",
                }}
              >
                {t === "prime" ? "PRIME" : "Regular"}
                {t === "prime" && (
                  <span style={{ color: "var(--bm-orange)", fontSize: "0.5625rem", verticalAlign: "super" }}>*</span>
                )}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#777" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <span style={{ fontSize: "0.8125rem", color: "#555", fontFamily: "var(--font-sans)" }}>Search in Interests</span>
          </div>
        </div>

        {/* Body */}
        <div
          style={{
            maxWidth: "1140px",
            margin: "0 auto",
            padding: "1.25rem 1rem",
            display: "flex",
            gap: "1.25rem",
            alignItems: "flex-start",
          }}
        >
          {/* ── SIDEBAR ── */}
          <aside
            style={{
              width: "200px",
              flexShrink: 0,
              background: "#fff",
              border: "1px solid #e0e0e0",
              borderRadius: "8px",
              overflow: "hidden",
            }}
          >
            {/* Interests Received */}
            <div style={{ padding: "0.75rem 1rem 0.5rem", borderBottom: "1px solid #eee" }}>
              <div
                style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--bm-orange)", marginBottom: "0.5rem" }}
              >
                Interests Received
              </div>
              {(["all", "pending", "accepted", "declined"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => { setSideSection("received"); setReceivedFilter(f); }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "0.3125rem 0",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "0.8125rem",
                    fontFamily: "var(--font-sans)",
                    color:
                      sideSection === "received" && receivedFilter === f
                        ? "var(--bm-orange)"
                        : f === "pending"
                        ? "#E8B400"
                        : f === "accepted"
                        ? "var(--bm-green)"
                        : f === "declined"
                        ? "#E8401A"
                        : "#333",
                    fontWeight: sideSection === "received" && receivedFilter === f ? 700 : 400,
                  }}
                >
                  {f === "all"
                    ? "All"
                    : f === "accepted"
                    ? "Accepted/Replied"
                    : f.charAt(0).toUpperCase() + f.slice(1)}
                  {f !== "all" && receivedCounts[f] > 0 && (
                    <span style={{ color: "#999", fontWeight: 400 }}> ({receivedCounts[f]})</span>
                  )}
                </button>
              ))}
            </div>

            {/* Interests Sent */}
            <div style={{ padding: "0.75rem 1rem 0.75rem" }}>
              <div
                style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--bm-orange)", marginBottom: "0.5rem" }}
              >
                Interests Sent
              </div>
              {(["all", "pending", "accepted", "declined"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => { setSideSection("sent"); setSentFilter(f); }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "0.3125rem 0",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "0.8125rem",
                    fontFamily: "var(--font-sans)",
                    color:
                      sideSection === "sent" && sentFilter === f
                        ? "var(--bm-orange)"
                        : f === "pending"
                        ? "#E8B400"
                        : f === "accepted"
                        ? "var(--bm-green)"
                        : f === "declined"
                        ? "#E8401A"
                        : "#333",
                    fontWeight: sideSection === "sent" && sentFilter === f ? 700 : 400,
                  }}
                >
                  {f === "all"
                    ? `All (${sentCounts.all})`
                    : f === "accepted"
                    ? "Accepted/Replied"
                    : f.charAt(0).toUpperCase() + f.slice(1)}
                  {f !== "all" && sentCounts[f] > 0 && (
                    <span style={{ color: "#999", fontWeight: 400 }}> ({sentCounts[f]})</span>
                  )}
                </button>
              ))}
            </div>
          </aside>

          {/* ── MAIN CONTENT ── */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Content header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
              <h1 style={{ fontSize: "1rem", fontWeight: 700, color: "#222", margin: 0 }}>
                {sideSection === "sent"
                  ? `Interests sent by you (${sentCounts.all})`
                  : `Interests received (${receivedCounts.all})`}
              </h1>
              <button
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  padding: "0.3125rem 0.75rem",
                  border: "1px solid #ccc",
                  borderRadius: "6px",
                  background: "#fff",
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                  color: "#333",
                }}
              >
                <SlidersHorizontal size={13} />
                Filter
              </button>
            </div>

            {/* Profile list */}
            {sideSection === "sent" ? (
              displayedSent.length === 0 ? (
                <div style={{ background: "#fff", borderRadius: "8px", padding: "3rem", textAlign: "center", border: "1px solid #e0e0e0" }}>
                  <p style={{ color: "#777" }}>No interests in this category</p>
                </div>
              ) : (
                displayedSent.map((p) => (
                  <InterestCard key={p.id} profile={p} direction="sent" sentDate={p.sentDate} status={p.status} />
                ))
              )
            ) : displayedReceived.length === 0 ? (
              <div style={{ background: "#fff", borderRadius: "8px", padding: "3rem", textAlign: "center", border: "1px solid #e0e0e0" }}>
                <p style={{ color: "#777" }}>No interests in this category</p>
              </div>
            ) : (
              displayedReceived.map((p) => (
                <InterestCard key={p.id} profile={p} direction="received" sentDate={p.sentDate} status={p.status} />
              ))
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
