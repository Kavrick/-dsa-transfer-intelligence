
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function PlayerProfile() {
  const params = useParams();
  const playerId = params.id;

  const [player, setPlayer] = useState(null);
  const [stats, setStats] = useState([]);
  const [schoolLogo, setSchoolLogo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!playerId) return;

    async function loadProfile() {
      const { data: playerData, error: playerError } = await supabase
        .from("public_player_directory")
        .select("*")
        .eq("id", playerId)
        .single();

      if (playerError || !playerData) {
        setError("Player profile could not be found.");
        setLoading(false);
        return;
      }

      setPlayer(playerData);

      // Look up the school's logo, including common school-name variations.
      if (playerData.current_school) {
        const schoolName = playerData.current_school.trim();

        const schoolNameVariations = [
          schoolName,
          schoolName.replace(/\s+College$/i, ""),
          schoolName.replace(/\s+University$/i, ""),
        ];

        let logoData = null;

        for (const name of schoolNameVariations) {
          const { data } = await supabase
            .from("school_logos")
            .select("logo_url")
            .ilike("school_name", name)
            .maybeSingle();

          if (data?.logo_url) {
            logoData = data;
            break;
          }
        }

        if (logoData?.logo_url) {
          const originalLogo = logoData.logo_url;

          try {
            const parsedUrl = new URL(originalLogo);

            if (parsedUrl.hostname === "ncaa-api.henrygd.me") {
              const slug = parsedUrl.pathname
                .split("/")
                .pop()
                .replace(/\.svg$/i, "");

              setSchoolLogo(
                `/api/logo?slug=${encodeURIComponent(slug)}`
              );
            } else {
              setSchoolLogo(originalLogo);
            }
          } catch {
            setSchoolLogo(originalLogo);
          }
        }
      }

      const { data: statsData, error: statsError } = await supabase
        .from("public_player_stats")
        .select("*")
        .eq("player_id", playerId)
        .order("season", { ascending: false });

      if (statsError) {
        setError("Statistics could not be retrieved.");
      } else {
        setStats(statsData || []);
      }

      setLoading(false);
    }

    loadProfile();
  }, [playerId]);

  const sections = [
    {
      title: "PARTICIPATION",
      fields: [
        ["Games Played", "games_played"],
        ["Games Started", "games_started"],
      ],
    },
    {
      title: "PASSING",
      fields: [
        ["Passing Yards", "passing_yards"],
        ["Passing Touchdowns", "passing_touchdowns"],
        ["Completions", "completions"],
        ["Pass Attempts", "pass_attempts"],
        ["Interceptions Thrown", "interceptions_thrown"],
      ],
    },
    {
      title: "RUSHING",
      fields: [
        ["Rushing Attempts", "rushing_attempts"],
        ["Rushing Yards", "rushing_yards"],
        ["Rushing Touchdowns", "rushing_touchdowns"],
      ],
    },
    {
      title: "RECEIVING",
      fields: [
        ["Receptions", "receptions"],
        ["Receiving Yards", "receiving_yards"],
        ["Receiving Touchdowns", "receiving_touchdowns"],
      ],
    },
    {
      title: "DEFENSE",
      fields: [
        ["Total Tackles", "total_tackles"],
        ["Solo Tackles", "solo_tackles"],
        ["Tackles for Loss", "tackles_for_loss"],
        ["Sacks", "sacks"],
        ["Interceptions", "interceptions"],
        ["Pass Breakups", "pass_breakups"],
        ["Forced Fumbles", "forced_fumbles"],
        ["Fumble Recoveries", "fumble_recoveries"],
      ],
    },
    {
      title: "SPECIAL TEAMS",
      fields: [
        ["Field Goals Made", "field_goals_made"],
        ["Field Goals Attempted", "field_goals_attempted"],
        ["Longest Field Goal", "longest_field_goal"],
        ["Extra Points Made", "extra_points_made"],
        ["Extra Point Attempts", "extra_point_attempts"],
        ["Punts", "punts"],
        ["Total Punt Yards", "punt_yards"],
        ["Average Punt Yards", "average_punt_yards"],
        ["Longest Punt", "longest_punt"],
      ],
    },
  ];

  function getPositionOrder(position) {
    const pos = (position || "").toUpperCase().trim();

    if (pos === "QB") {
      return ["PASSING", "RUSHING", "RECEIVING", "PARTICIPATION", "DEFENSE", "SPECIAL TEAMS"];
    }

    if (pos === "RB") {
      return ["RUSHING", "RECEIVING", "PARTICIPATION", "PASSING", "DEFENSE", "SPECIAL TEAMS"];
    }

    if (pos === "WR" || pos === "TE") {
      return ["RECEIVING", "RUSHING", "PARTICIPATION", "PASSING", "DEFENSE", "SPECIAL TEAMS"];
    }

    if (["OL", "OT", "OG", "C", "G"].includes(pos)) {
      return ["PARTICIPATION", "DEFENSE", "RUSHING", "RECEIVING", "PASSING", "SPECIAL TEAMS"];
    }

    if (["DL", "DT", "DE", "EDGE", "LB", "ILB", "OLB", "CB", "S", "DB", "FS", "SS"].includes(pos)) {
      return ["DEFENSE", "PARTICIPATION", "RUSHING", "RECEIVING", "PASSING", "SPECIAL TEAMS"];
    }

    if (pos === "K" || pos === "P") {
      return ["SPECIAL TEAMS", "PARTICIPATION", "PASSING", "RUSHING", "RECEIVING", "DEFENSE"];
    }

    if (pos === "LS") {
      return ["PARTICIPATION", "SPECIAL TEAMS", "DEFENSE", "PASSING", "RUSHING", "RECEIVING"];
    }

    return [
      "PARTICIPATION",
      "PASSING",
      "RUSHING",
      "RECEIVING",
      "DEFENSE",
      "SPECIAL TEAMS",
    ];
  }

  const cardStyle = {
    background: "#171717",
    border: "1px solid #383838",
    borderRadius: "8px",
    padding: "22px",
  };

  const labelStyle = {
    color: "#888",
    fontSize: "12px",
    letterSpacing: "1px",
  };

  const valueStyle = {
    fontSize: "17px",
    fontWeight: "bold",
    marginTop: "6px",
  };

  if (loading) {
    return (
      <main style={{ padding: "80px 8%", color: "white" }}>
        Loading player profile...
      </main>
    );
  }

  if (error && !player) {
    return (
      <main style={{ padding: "80px 8%", color: "white" }}>
        <p>{error}</p>
        <Link href="/#directory" style={{ color: "#d4ad61" }}>
          ← Back to Player Directory
        </Link>
      </main>
    );
  }

  const orderedSections = getPositionOrder(player.position);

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
          href="/#directory"
          style={{
            color: "#d4ad61",
            textDecoration: "none",
            fontSize: "13px",
            fontWeight: "bold",
          }}
        >
          ← PLAYER DIRECTORY
        </Link>
      </nav>

      <section style={{ marginBottom: "45px" }}>
        <p style={labelStyle}>
          {player.division || "COLLEGE FOOTBALL"}
          {player.position ? ` • ${player.position}` : ""}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            flexWrap: "wrap",
            marginTop: "15px",
          }}
        >
          {schoolLogo ? (
            <img
              src={schoolLogo}
              alt={`${player.current_school} logo`}
              style={{
                width: "90px",
                height: "90px",
                objectFit: "contain",
                background: "#fff",
                borderRadius: "8px",
                padding: "8px",
              }}
              onError={() => setSchoolLogo("")}
            />
          ) : (
            <div
              style={{
                width: "90px",
                height: "90px",
                border: "1px solid #383838",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#d4ad61",
                fontSize: "26px",
                fontWeight: "bold",
              }}
            >
              {(player.current_school || "C").substring(0, 2).toUpperCase()}
            </div>
          )}

          <div>
            <h1
              style={{
                fontSize: "clamp(32px, 6vw, 54px)",
                margin: "0 0 8px",
              }}
            >
              {player.first_name} {player.last_name}
            </h1>

            <p style={{ color: "#aaa", fontSize: "18px" }}>
              {player.current_school}
              {player.conference ? ` • ${player.conference}` : ""}
            </p>
          </div>
        </div>

        {player.verification_status === "verified" && (
          <p style={{ color: "#7bc99a", marginTop: "15px" }}>
            ✓ VERIFIED PLAYER
          </p>
        )}
      </section>

      <section style={{ marginBottom: "50px" }}>
        <h2 style={{ fontSize: "21px", marginBottom: "20px" }}>
          PLAYER INFORMATION
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "15px",
          }}
        >
          {[
            ["HEIGHT", player.height],
            ["WEIGHT", player.weight],
            ["ELIGIBILITY", player.eligibility_years],
            ["GPA", player.gpa],
          ].map(([label, value]) => (
            <div key={label} style={cardStyle}>
              <p style={labelStyle}>{label}</p>
              <p style={valueStyle}>
                {value !== null && value !== undefined && value !== ""
                  ? value
                  : "N/A"}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: "50px" }}>
        <h2 style={{ fontSize: "21px", marginBottom: "20px" }}>
          SEASON STATISTICS
        </h2>

        {stats.length === 0 ? (
          <div style={cardStyle}>
            <p style={{ color: "#aaa" }}>
              No season statistics have been submitted yet.
            </p>
          </div>
        ) : (
          stats.map((seasonStats) => (
            <div key={seasonStats.id} style={{ marginBottom: "35px" }}>
              <h3
                style={{
                  color: "#d4ad61",
                  fontSize: "19px",
                  marginBottom: "18px",
                }}
              >
                {seasonStats.season} SEASON
              </h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "16px",
                }}
              >
                {orderedSections.map((sectionTitle) => {
                  const section = sections.find(
                    (item) => item.title === sectionTitle
                  );

                  if (!section) return null;

                  const populatedFields = section.fields.filter(
                    ([, key]) =>
                      seasonStats[key] !== null &&
                      seasonStats[key] !== undefined
                  );

                  if (populatedFields.length === 0) return null;

                  return (
                    <div key={section.title} style={cardStyle}>
                      <h4
                        style={{
                          color: "#d4ad61",
                          fontSize: "13px",
                          letterSpacing: "1px",
                          marginBottom: "18px",
                        }}
                      >
                        {section.title}
                      </h4>

                      {populatedFields.map(([label, key]) => (
                        <div
                          key={key}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "12px",
                            borderBottom: "1px solid #333",
                            padding: "10px 0",
                            fontSize: "13px",
                          }}
                        >
                          <span style={{ color: "#aaa" }}>{label}</span>
                          <strong>{seasonStats[key]}</strong>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>

              <p
                style={{
                  color: "#888",
                  fontSize: "12px",
                  marginTop: "15px",
                }}
              >
                Statistics verification status:{" "}
                {seasonStats.verification_status || "Pending"}
              </p>
            </div>
          ))
        )}
      </section>

      {error && (
        <p style={{ color: "#ff9999", marginBottom: "20px" }}>
          {error}
        </p>
      )}

      {player.film_url && (
        <section style={{ marginBottom: "45px" }}>
          <a
            href={player.film_url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-block",
              background: "#d4ad61",
              color: "#111",
              padding: "15px 25px",
              borderRadius: "5px",
              textDecoration: "none",
              fontWeight: "bold",
            }}
          >
            WATCH HIGHLIGHT FILM →
          </a>
        </section>
      )}

      <footer
        style={{
          borderTop: "1px solid #333",
          paddingTop: "25px",
          color: "#777",
          fontSize: "12px",
        }}
      >
        © 2026 KAVRICK ATHLETE PARTNERS. ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
}
