
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";

function normalizeSchoolName(name) {
  return (name || "")
    .trim()
    .toLowerCase()
    .replace(/\s+(college|university)$/i, "")
    .replace(/[^a-z0-9]/g, "");
}

function getLogoSource(logoUrl) {
  if (!logoUrl) return "";

  try {
    const parsedUrl = new URL(logoUrl);

    if (parsedUrl.hostname === "ncaa-api.henrygd.me") {
      const slug = parsedUrl.pathname
        .split("/")
        .pop()
        .replace(/\.svg$/i, "");

      return `/api/logo?slug=${encodeURIComponent(slug)}`;
    }

    return logoUrl;
  } catch {
    return logoUrl;
  }
}

export default function SchoolProfile() {
  const params = useParams();
  const schoolId = params.id;

  const [school, setSchool] = useState(null);
  const [players, setPlayers] = useState([]);
  const [schoolLogo, setSchoolLogo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [playerError, setPlayerError] = useState("");

  useEffect(() => {
    if (!schoolId) return;

    async function loadSchoolProfile() {
      setLoading(true);
      setError("");
      setPlayerError("");

      // Retrieve the school.
      const { data: schoolData, error: schoolFetchError } =
        await supabase
          .from("public_school_directory")
          .select("id, school_name, division, conference, location")
          .eq("id", schoolId)
          .single();

      if (schoolFetchError || !schoolData) {
        setError("School profile could not be found.");
        setLoading(false);
        return;
      }

      setSchool(schoolData);

      // Retrieve the school's logo and all player records.
      const [logoResult, playerResult] = await Promise.all([
        supabase
          .from("school_logos")
          .select("school_name, logo_url"),

        supabase
          .from("public_player_directory")
          .select("*")
          .order("last_name", { ascending: true }),
      ]);

      // Match the school logo, allowing common name variations.
      if (!logoResult.error && logoResult.data) {
        const schoolKey = normalizeSchoolName(
          schoolData.school_name
        );

        const matchingLogo = logoResult.data.find(
          (logo) =>
            normalizeSchoolName(logo.school_name) === schoolKey
        );

        if (matchingLogo?.logo_url) {
          setSchoolLogo(getLogoSource(matchingLogo.logo_url));
        }
      }

      // Every player in the directory is treated as a portal player.
      // Only show players whose current school matches this school.
      if (playerResult.error) {
        setPlayerError("Could not retrieve this school's players.");
      } else {
        const schoolKey = normalizeSchoolName(
          schoolData.school_name
        );

        const schoolPlayers = (playerResult.data || []).filter(
          (player) =>
            normalizeSchoolName(player.current_school) === schoolKey
        );

        setPlayers(schoolPlayers);
      }

      setLoading(false);
    }

    loadSchoolProfile();
  }, [schoolId]);

  if (loading) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "#0d0d0d",
          color: "white",
          padding: "80px 8%",
        }}
      >
        Loading school profile...
      </main>
    );
  }

  if (error || !school) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "#0d0d0d",
          color: "white",
          padding: "80px 8%",
        }}
      >
        <p>{error || "School profile could not be found."}</p>

        <Link
          href="/schools"
          style={{ color: "#d4ad61" }}
        >
          ← Back to School Directory
        </Link>
      </main>
    );
  }

  const cardStyle = {
    background: "#171717",
    border: "1px solid #383838",
    borderRadius: "8px",
    padding: "22px",
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#0d0d0d",
        color: "white",
        padding: "35px 8% 80px",
      }}
    >
      <nav
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          borderBottom: "1px solid #333",
          paddingBottom: "22px",
          marginBottom: "45px",
        }}
      >
        <Link
          href="/"
          style={{
            color: "white",
            textDecoration: "none",
            fontSize: "22px",
            fontWeight: "bold",
            letterSpacing: "2px",
          }}
        >
          KAVRICK
          <span
            style={{
              display: "block",
              fontSize: "10px",
              color: "#d4ad61",
              letterSpacing: "3px",
            }}
          >
            ATHLETE PARTNERS
          </span>
        </Link>

        <Link
          href="/schools"
          style={{
            color: "#d4ad61",
            textDecoration: "none",
            fontSize: "13px",
            fontWeight: "bold",
          }}
        >
          ← SCHOOL DIRECTORY
        </Link>
      </nav>

      {/* SCHOOL HEADER */}
      <section style={{ marginBottom: "50px" }}>
        <p
          style={{
            color: "#d4ad61",
            fontSize: "12px",
            fontWeight: "bold",
            letterSpacing: "2px",
          }}
        >
          {school.division || "COLLEGE FOOTBALL"}
          {school.conference ? ` • ${school.conference}` : ""}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "22px",
            flexWrap: "wrap",
            marginTop: "18px",
          }}
        >
          {schoolLogo ? (
            <img
              src={schoolLogo}
              alt={`${school.school_name} logo`}
              style={{
                width: "105px",
                height: "105px",
                objectFit: "contain",
                background: "#fff",
                borderRadius: "8px",
                padding: "10px",
              }}
              onError={() => setSchoolLogo("")}
            />
          ) : (
            <div
              style={{
                width: "105px",
                height: "105px",
                border: "1px solid #383838",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#d4ad61",
                fontSize: "28px",
                fontWeight: "bold",
              }}
            >
              {school.school_name
                .split(" ")
                .slice(0, 2)
                .map((word) => word[0])
                .join("")
                .toUpperCase()}
            </div>
          )}

          <div>
            <h1
              style={{
                fontSize: "clamp(30px, 5vw, 48px)",
                margin: "0 0 10px",
              }}
            >
              {school.school_name}
            </h1>

            <p style={{ color: "#aaa", fontSize: "16px" }}>
              {school.location || "Location not listed"}
            </p>

            {school.conference && (
              <p style={{ color: "#aaa", fontSize: "14px" }}>
                {school.conference}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* TRANSFER PORTAL SUMMARY */}
      <section style={{ marginBottom: "40px" }}>
        <div
          style={{
            ...cardStyle,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
          }}
        >
          <div>
            <p
              style={{
                color: "#d4ad61",
                fontSize: "12px",
                fontWeight: "bold",
                letterSpacing: "2px",
                marginBottom: "8px",
              }}
            >
              KAVRICK TRANSFER PORTAL
            </p>

            <h2 style={{ fontSize: "23px", margin: 0 }}>
              Transfer Portal Players
            </h2>
          </div>

          <div style={{ textAlign: "right" }}>
            <div
              style={{
                color: "#d4ad61",
                fontSize: "34px",
                fontWeight: "bold",
              }}
            >
              {players.length}
            </div>

            <p style={{ color: "#aaa", fontSize: "12px" }}>
              Players listed
            </p>
          </div>
        </div>
      </section>

      {/* TRANSFER PORTAL PLAYER LIST */}
      <section>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "22px",
          }}
        >
          <h2 style={{ fontSize: "22px", margin: 0 }}>
            PLAYERS IN THE PORTAL
          </h2>

          <span style={{ color: "#aaa", fontSize: "13px" }}>
            {players.length} players
          </span>
        </div>

        {playerError && (
          <p style={{ color: "#ff7777" }}>
            {playerError}
          </p>
        )}

        {!playerError && players.length === 0 && (
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>
              No Players Currently Listed
            </h3>

            <p style={{ color: "#aaa", lineHeight: 1.6 }}>
              There are currently no players from this school
              listed in the Kavrick player directory.
            </p>
          </div>
        )}

        {!playerError && players.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "18px",
            }}
          >
            {players.map((player) => (
              <Link
                key={player.id}
                href={`/players/${player.id}`}
                style={{
                  display: "block",
                  color: "inherit",
                  textDecoration: "none",
                  background: "#171717",
                  border: "1px solid #383838",
                  borderRadius: "8px",
                  padding: "22px",
                  transition: "border-color 0.2s",
                }}
              >
                <p
                  style={{
                    color: "#d4ad61",
                    fontSize: "12px",
                    fontWeight: "bold",
                    letterSpacing: "1px",
                  }}
                >
                  {player.division || school.division || "COLLEGE FOOTBALL"}
                  {player.position ? ` • ${player.position}` : ""}
                </p>

                <h3
                  style={{
                    fontSize: "21px",
                    margin: "14px 0 8px",
                  }}
                >
                  {player.first_name} {player.last_name}
                </h3>

                <p
                  style={{
                    color: "#aaa",
                    fontSize: "13px",
                    marginBottom: "20px",
                  }}
                >
                  {player.current_school}
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "15px",
                    fontSize: "13px",
                  }}
                >
                  <div>
                    <span style={{ color: "#888" }}>HEIGHT</span>
                    <p style={{ marginTop: "5px" }}>
                      {player.height || "N/A"}
                    </p>
                  </div>

                  <div>
                    <span style={{ color: "#888" }}>WEIGHT</span>
                    <p style={{ marginTop: "5px" }}>
                      {player.weight || "N/A"}
                    </p>
                  </div>

                  <div>
                    <span style={{ color: "#888" }}>GPA</span>
                    <p style={{ marginTop: "5px" }}>
                      {player.gpa ?? "N/A"}
                    </p>
                  </div>

                  <div>
                    <span style={{ color: "#888" }}>ELIGIBILITY</span>
                    <p style={{ marginTop: "5px" }}>
                      {player.eligibility_years || "N/A"}
                    </p>
                  </div>
                </div>

                <p
                  style={{
                    marginTop: "22px",
                    color: "#d4ad61",
                    fontWeight: "bold",
                    fontSize: "13px",
                  }}
                >
                  VIEW PLAYER PROFILE →
                </p>

                {player.verification_status === "verified" && (
                  <p
                    style={{
                      color: "#7bc99a",
                      fontSize: "12px",
                      marginTop: "12px",
                    }}
                  >
                    ✓ VERIFIED PLAYER
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      <footer
        style={{
          borderTop: "1px solid #333",
          paddingTop: "25px",
          marginTop: "65px",
          color: "#777",
          fontSize: "12px",
        }}
      >
        © 2026 KAVRICK ATHLETE PARTNERS. ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
}
