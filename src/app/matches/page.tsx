"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { MOCK_PROFILES, MOCK_GROOM_PROFILES } from "@/data/mock-profiles";
import { ProfileCardSkeleton } from "@/components/ui/Skeleton";
import { SlidersHorizontal, ChevronRight, X, Heart, ChevronDown } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import Link from "next/link";
import { HEIGHTS } from "@/data/matrimony-data";
import { fetchMatchProfiles, shortlistProfile, sendInterest, type RegisteredUser } from "@/lib/auth-store";


const MOCK_FALLBACK = [...MOCK_PROFILES, ...MOCK_GROOM_PROFILES];

// ---- Sidebar nav items (matches BharatMatrimony exactly) ----
const SIDEBAR_SECTIONS = [
  {
    group: null,
    items: [
      {
        id: "your_matches",
        icon: "📋",
        label: "Your Matches",
        subtext: "View all the profiles that match your preferences",
        active: true,
      },
    ],
  },
  {
    group: "Based on activity",
    items: [
      {
        id: "shortlisted_by_you",
        icon: "⭐",
        label: "Shortlisted by you",
        subtext: "Matches you have shortlisted",
      },
      {
        id: "viewed_you",
        icon: "👁",
        label: "Viewed you",
        subtext: "Matches who have viewed your profile",
      },
      {
        id: "shortlisted_you",
        icon: "🔖",
        label: "Shortlisted you",
        subtext: "Matches who have shortlisted your profile",
      },
      {
        id: "viewed_by_you",
        icon: "👁",
        label: "Viewed by you",
        subtext: "Matches you have viewed",
      },
    ],
  },
  {
    group: "Recently joined & nearby matches",
    items: [
      {
        id: "newly_joined",
        icon: "🆕",
        label: "Newly Joined",
        subtext: "Matches who joined within the last 30 days",
      },
      {
        id: "nearby_matches",
        icon: "📍",
        label: "Nearby matches",
        subtext: "Matches near your location",
      },
    ],
  },
  {
    group: "Based on profile details",
    items: [
      {
        id: "with_photos",
        icon: "📷",
        label: "Matches with photos",
        subtext: "Matches that have added photos",
      },
      {
        id: "with_horoscope",
        icon: "🔮",
        label: "Matches with horoscope",
        subtext: "Matches that have added horoscope",
      },
      {
        id: "similar_hobbies",
        icon: "🎭",
        label: "Matches with similar hobbies",
        subtext: "Matches who have hobbies similar to you",
      },
    ],
  },
  {
    group: "Based on astrological compatibility",
    items: [
      {
        id: "star_matches",
        icon: "⭐",
        label: "Star matches",
        subtext: "Matches with compatible star sign",
      },
      {
        id: "horoscope_matches",
        icon: "🔯",
        label: "Horoscope matches",
        subtext: "Matches with horoscope matching yours",
      },
    ],
  },
  {
    group: "Members who are looking for someone like you",
    items: [
      {
        id: "mutual_matches",
        icon: "💑",
        label: "Mutual matches",
        subtext: "Matches whose profile match your preferences and vice versa",
      },
      {
        id: "looking_for_you",
        icon: "🔍",
        label: "Looking for you",
        subtext: "Matches whose preferences match your profile",
      },
    ],
  },
  {
    group: "Matches based on preferences",
    items: [
      {
        id: "education_pref",
        icon: "🎓",
        label: "Education preference",
        subtext: "Matches based on your preferred education",
      },
      {
        id: "professional_pref",
        icon: "💼",
        label: "Professional preference",
        subtext: "Matches based on your preferred profession",
      },
      {
        id: "location_pref",
        icon: "🏙️",
        label: "City/location preference",
        subtext: "Matches based on your preferred city/location",
      },
      {
        id: "nri_matches",
        icon: "✈️",
        label: "NRI matches",
        subtext: "Matches from outside India",
      },
    ],
  },
];

// WhatsApp SVG
const WhatsAppIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"
      fill="#25D366"
    />
    <path
      d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.978-1.402A9.96 9.96 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2z"
      stroke="#25D366"
      strokeWidth="1.5"
      fill="none"
    />
  </svg>
);

const PhoneSVGIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E8401A" strokeWidth="1.8">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 014.69 12 19.79 19.79 0 011.73 5.35a2 2 0 012-1.73h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L7.91 9.59a16 16 0 006.5 6.5l.95-.95a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
  </svg>
);

function MatchProfileCard({ profile, onShortlist, onSendInterest }: {
  profile: typeof MOCK_PROFILES[0];
  onShortlist?: () => void;
  onSendInterest?: () => void;
}) {
  const photo =
    profile.photoUrl ||
    (profile.gender === "male"
      ? "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400"
      : "https://images.pexels.com/photos/1587009/pexels-photo-1587009.jpeg?auto=compress&cs=tinysrgb&w=400");

  const attrs = [
    `${profile.age} yrs`,
    profile.height ? `${profile.height}` : "5'5\"",
    profile.community,
    profile.education,
    profile.occupation,
    profile.income ? `₹ ${profile.income}` : "₹7 - 8 lakhs per annum",
    profile.location,
  ].filter(Boolean);

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid var(--border-color)",
        borderRadius: "8px",
        overflow: "hidden",
        display: "flex",
        marginBottom: "12px",
        position: "relative",
      }}
    >
      {/* Photo */}
      <div style={{ width: "160px", flexShrink: 0, position: "relative" }}>
        <Link href={`/profile/${profile.id}`}>
          <img
            src={photo}
            alt={profile.name}
            style={{ width: "100%", height: "180px", objectFit: "cover", objectPosition: "top", display: "block" }}
          />
        </Link>
        {/* Shortlist overlay */}
        <button
          onClick={() => onShortlist ? onShortlist() : toast("Added to shortlist")}
          style={{
            position: "absolute",
            top: "8px",
            left: "8px",
            background: "rgba(0,0,0,0.55)",
            border: "none",
            borderRadius: "4px",
            padding: "3px 8px",
            color: "#fff",
            fontSize: "0.6875rem",
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "3px",
            fontFamily: "var(--font-sans)",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
          </svg>
          Shortlist
        </button>
        {/* Photo count */}
        <div
          style={{
            position: "absolute",
            bottom: "6px",
            right: "6px",
            background: "rgba(0,0,0,0.55)",
            color: "#fff",
            fontSize: "0.625rem",
            borderRadius: "4px",
            padding: "1px 5px",
            display: "flex",
            alignItems: "center",
            gap: "3px",
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
            <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
            <circle cx="12" cy="13" r="4" fill="white" />
          </svg>
          1/3
        </div>
      </div>

      {/* Info */}
      <div style={{ flex: 1, padding: "1rem 1.125rem", display: "flex", flexDirection: "column", gap: "0.375rem" }}>
        {/* Top row */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            {/* Verified badge */}
            <div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "4px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "3px",
                  color: "#1A73E8",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#1A73E8">
                  <path d="M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#1A73E8" strokeWidth="2" fill="none" />
                  <polyline points="9 12 11 14 15 10" stroke="white" strokeWidth="2" fill="none" />
                  <circle cx="12" cy="12" r="9" fill="#1A73E8" />
                  <polyline points="9 12 11 14 15 10" stroke="white" strokeWidth="2.5" fill="none" />
                </svg>
                Verified
              </div>
            </div>
            <Link
              href={`/profile/${profile.id}`}
              style={{ fontWeight: 700, fontSize: "1.0625rem", color: "var(--text-dark)", textDecoration: "none" }}
            >
              {profile.name}
            </Link>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "1px" }}>
              {profile.id} | Last seen few hour ago
            </div>
          </div>
          {/* Phone + WhatsApp icons */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
            <button
              onClick={() => toast("Connect your phone to call")}
              style={{ background: "none", border: "none", cursor: "pointer", padding: "4px" }}
            >
              <PhoneSVGIcon />
            </button>
            <button
              onClick={() => toast("Connect WhatsApp")}
              style={{ background: "none", border: "none", cursor: "pointer", padding: "4px" }}
            >
              <WhatsAppIcon />
            </button>
          </div>
        </div>

        {/* Attributes */}
        <div style={{ fontSize: "0.8125rem", color: "#444", lineHeight: 1.6 }}>
          {attrs.map((a) => (
            <span key={a}>
              {a}
              {attrs.indexOf(a) < attrs.length - 1 && (
                <span style={{ margin: "0 4px", color: "#bbb" }}>•</span>
              )}
            </span>
          ))}
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "auto", paddingTop: "0.5rem" }}>
          <button
            onClick={() => toast("Profile hidden")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "0.4375rem 0.875rem",
              border: "1.5px solid #ddd",
              borderRadius: "20px",
              background: "#fff",
              color: "#555",
              fontWeight: 600,
              fontSize: "0.8125rem",
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
            }}
          >
            <X size={13} />
            Don&apos;t Show
          </button>
          <button
            onClick={() => onSendInterest ? onSendInterest() : toast.success(`Interest sent to ${profile.name}!`)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "0.4375rem 1.125rem",
              border: "none",
              borderRadius: "20px",
              background: "var(--primary)",
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.8125rem",
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
            }}
          >
            <Heart size={13} fill="white" />
            Send Interest
          </button>
        </div>
      </div>
    </div>
  );
}

// Quick filter chips (top row)
const QUICK_FILTERS = ["Newly joined", "Not seen", "Profiles with photo", "Matches with horoscope"];

export default function MatchesPage() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState("your_matches");
  const [sortOpen, setSortOpen] = useState(false);
  const [sort, setSort] = useState("Best Match");
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeChips, setActiveChips] = useState<string[]>([]);
  const [profiles, setProfiles] = useState<RegisteredUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchMatchProfiles(user?.id, user?.gender as 'male' | 'female' | undefined);
        // Fall back to mock profiles if DB is empty
        if (data.length > 0) {
          setProfiles(data);
        } else {
          // Show mock data while DB is empty
          setProfiles([]);
        }
      } catch {
        setProfiles([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  // For mock fallback, filter by opposite gender
  const mockFallback = user?.gender === 'male'
    ? MOCK_PROFILES  // MOCK_PROFILES are female profiles
    : user?.gender === 'female'
    ? MOCK_GROOM_PROFILES  // MOCK_GROOM_PROFILES are male profiles
    : MOCK_FALLBACK;

  const displayProfiles = profiles.length > 0
    ? profiles.slice(0, 20)
    : mockFallback.slice(0, user ? 12 : 6);

  const toggleChip = (chip: string) =>
    setActiveChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );

  const handleShortlist = async (targetId: string, name: string) => {
    if (!user) { toast.error("Please login to shortlist"); return; }
    await shortlistProfile(user.id, targetId);
    toast.success(`Added ${name} to shortlist!`);
  };

  const handleSendInterest = async (targetId: string, name: string) => {
    if (!user) { toast.error("Please login to send interest"); return; }
    await sendInterest(user.id, targetId);
    toast.success(`Interest sent to ${name}!`);
  };

  return (
    <>
      <Navbar />
      <main style={{ background: "#f2f2f2", minHeight: "100vh" }}>
        <div
          className="matches-layout"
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
            className="matches-sidebar"
            style={{
              width: "260px",
              flexShrink: 0,
              background: "#fff",
              border: "1px solid #e0e0e0",
              borderRadius: "8px",
              overflow: "hidden",
            }}
          >
            {/* All Matches header */}
            <div
              style={{
                padding: "0.875rem 1rem",
                background: "#fff",
                borderBottom: "1px solid #eee",
              }}
            >
              <span style={{ fontWeight: 700, fontSize: "1rem", color: "#222" }}>
                All Matches
              </span>
            </div>

            {SIDEBAR_SECTIONS.map((section, sIdx) => (
              <div key={section.group ?? 'root'}>
                {section.group && (
                  <div
                    style={{
                      padding: "0.625rem 1rem 0.25rem",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      color: "#777",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {section.group}
                  </div>
                )}
                {section.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.625rem 1rem",
                      background: activeSection === item.id ? "var(--primary-light)" : "transparent",
                      border: "none",
                      borderLeft: activeSection === item.id ? `3px solid var(--primary)` : "3px solid transparent",
                      cursor: "pointer",
                      textAlign: "left",
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.875rem", color: activeSection === item.id ? "var(--primary)" : "#222" }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "#888", marginTop: "2px", lineHeight: 1.4 }}>
                        {item.subtext}
                      </div>
                    </div>
                    <ChevronRight size={14} style={{ color: "#bbb", flexShrink: 0 }} />
                  </button>
                ))}
                {sIdx < SIDEBAR_SECTIONS.length - 1 && (
                  <div style={{ height: "1px", background: "#eee" }} />
                )}
              </div>
            ))}
          </aside>

          {/* ── MAIN CONTENT ── */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Header */}
            <div style={{ marginBottom: "0.875rem" }}>
              <h1 style={{ fontSize: "1.0625rem", fontWeight: 700, color: "#222", margin: 0 }}>
                {displayProfiles.length} Matches based on your{" "}
                <a href="/settings" style={{ color: "var(--primary)", textDecoration: "underline" }}>
                  preferences
                </a>
              </h1>
            </div>

            {/* Filter chips row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                flexWrap: "wrap",
                marginBottom: "1rem",
              }}
            >
              {/* Filter button */}
              <button
                onClick={() => setFilterOpen((v) => !v)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  padding: "0.3125rem 0.75rem",
                  border: "1px solid #ccc",
                  borderRadius: "20px",
                  background: "#fff",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                  color: "#333",
                }}
              >
                <SlidersHorizontal size={13} />
                Filter
              </button>

              {/* Sort by */}
              <div style={{ position: "relative" }}>
                <button
                  onClick={() => setSortOpen((v) => !v)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "0.3125rem 0.75rem",
                    border: "1px solid #ccc",
                    borderRadius: "20px",
                    background: "#fff",
                    fontWeight: 600,
                    fontSize: "0.8125rem",
                    cursor: "pointer",
                    fontFamily: "var(--font-sans)",
                    color: "#333",
                  }}
                >
                  Sort by
                  <ChevronDown size={12} />
                </button>
                {sortOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: "calc(100% + 4px)",
                      left: 0,
                      background: "#fff",
                      border: "1px solid #ddd",
                      borderRadius: "8px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
                      zIndex: 100,
                      minWidth: "160px",
                    }}
                  >
                    {["Best Match", "Newly Joined", "Profile with Photo", "Profile with Horoscope"].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => { setSort(opt); setSortOpen(false); }}
                        style={{
                          display: "block",
                          width: "100%",
                          padding: "0.5rem 0.875rem",
                          background: sort === opt ? "#EBF5FB" : "transparent",
                          border: "none",
                          textAlign: "left",
                          fontSize: "0.8125rem",
                          fontWeight: sort === opt ? 700 : 400,
                          color: sort === opt ? "#1A73E8" : "#333",
                          cursor: "pointer",
                          fontFamily: "var(--font-sans)",
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick filter chips */}
              {QUICK_FILTERS.map((chip) => (
                <button
                  key={chip}
                  onClick={() => toggleChip(chip)}
                  style={{
                    padding: "0.3125rem 0.75rem",
                    border: activeChips.includes(chip) ? "1.5px solid var(--primary)" : "1px solid #ccc",
                    borderRadius: "20px",
                    background: activeChips.includes(chip) ? "#FFF5F0" : "#fff",
                    fontWeight: activeChips.includes(chip) ? 700 : 400,
                    fontSize: "0.8125rem",
                    cursor: "pointer",
                    fontFamily: "var(--font-sans)",
                    color: activeChips.includes(chip) ? "var(--primary)" : "#333",
                  }}
                >
                  {chip}
                </button>
              ))}

              {/* Arrow */}
              <button
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  border: "1px solid #ccc",
                  background: "#fff",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ChevronRight size={14} style={{ color: "#555" }} />
              </button>
            </div>

            {/* Filter panel */}
            {filterOpen && (
              <div
                style={{
                  background: "#fff",
                  border: "1px solid #e0e0e0",
                  borderRadius: "8px",
                  padding: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#555", marginBottom: "4px" }}>Age From</label>
                    <select className="form-select" style={{ fontSize: "0.8125rem" }}>
                      {Array.from({ length: 35 }, (_, i) => 18 + i).map((a) => <option key={a}>{a} Yrs</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#555", marginBottom: "4px" }}>Age To</label>
                    <select className="form-select" style={{ fontSize: "0.8125rem" }}>
                      {Array.from({ length: 35 }, (_, i) => 18 + i).map((a) => <option key={a}>{a} Yrs</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#555", marginBottom: "4px" }}>Height From</label>
                    <select className="form-select" style={{ fontSize: "0.8125rem" }}>
                      {HEIGHTS.map((h) => <option key={h.value} value={String(h.value)}>{h.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#555", marginBottom: "4px" }}>Height To</label>
                    <select className="form-select" style={{ fontSize: "0.8125rem" }}>
                      {HEIGHTS.map((h) => <option key={h.value} value={String(h.value)}>{h.label}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Profile list */}
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <ProfileCardSkeleton key={i} />
              ))
            ) : (
              displayProfiles.map((profile) => (
                <MatchProfileCard
                  key={profile.id}
                  profile={profile as typeof MOCK_PROFILES[0]}
                  onShortlist={() => handleShortlist(profile.id, profile.name)}
                  onSendInterest={() => handleSendInterest(profile.id, profile.name)}
                />
              ))
            )}

            {/* Load more */}
            <div style={{ textAlign: "center", marginTop: "1rem" }}>
              <button
                style={{
                  padding: "0.625rem 2rem",
                  border: "1.5px solid var(--primary)",
                  borderRadius: "20px",
                  background: "#fff",
                  color: "var(--primary)",
                  fontWeight: 700,
                  fontSize: "0.875rem",
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                }}
              >
                Load More Matches
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
