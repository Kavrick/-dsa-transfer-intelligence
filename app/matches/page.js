
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "../../lib/supabase";

const statFields = {
  "Passing yards": "passing_yards",
  "Passing touchdowns": "passing_touchdowns",
  "Completions": "completions",
  "Pass attempts": "pass_attempts",
  "Interceptions thrown": "interceptions_thrown",
  "Rushing yards": "rushing_yards",
  "Rushing touchdowns": "rushing_touchdowns",
  "Rushing attempts": "rushing_attempts",
  "Receiving yards": "receiving_yards",
  "Receptions": "receptions",
  "Receiving touchdowns": "receiving_touchdowns",
  "Games played": "games_played",
  "Games started": "games_started",
  "Sacks": "sacks",
  "Tackles for loss": "tackles_for_loss",
  "Total tackles": "total_tackles",
  "Interceptions": "interceptions",
  "Solo tackles": "solo_tackles",
  "Pass breakups": "pass_breakups",
  "Forced fumbles": "forced_fumbles",
  "Field goals made": "field_goals_made",
  "Longest field goal": "longest_field_goal",
  "Average punt yards": "average_punt_yards",
  "Total punt yards": "punt_yards",
};

function getStatValue(stat, stats) {
  if (!stats) return null;

  if (stat === "Completion percentage") {
    if (!stats.pass_attempts || stats.pass_attempts === 0) {
      return null;
    }

    return (
      (Number(stats.completions || 0) /
        Number(stats.pass_attempts)) * 100
    );
  }

  if (stat === "Field goal percentage") {
    if (
      !stats.field_goals_attempted ||
      stats.field_goals_attempted === 0
    ) {
      return null;
    }

    return (
      (Number(stats.field_goals_made || 0) /
        Number(stats.field_goals_attempted)) * 100
    );
  }

  const field = statFields[stat];

  if (
    !field ||
    stats[field] === null ||
    stats[field] === undefined
  ) {
    return null;
  }

  return Number(stats[field]);
}

function formatStat(value, stat) {
  if (value === null) return "Not available";

  if (
    stat === "Completion percentage" ||
    stat === "Field goal percentage"
  ) {
    return `${value.toFixed(1)}%`;
  }

  if (stat === "Average punt yards") {
    return value.toFixed(1);
  }

  return Number.isInteger(value)
    ? value
    : value.toFixed(1);
}

function MatchesContent() {
  const searchParams = useSearchParams();

  const position = searchParams.get("position") || "QB";
  const division = searchParams.get("division") || "Any Division";
  const stat = searchParams.get("stat") || "Passing yards";
  const minimum = searchParams.get("minimum") || "";

  const [players, setPlayers] = useState([]);
  const [statsByPlayer, setStatsByPlayer] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMatches() {
      setLoading(true);
      setError("");

      const [playerResult, statsResult] = await Promise.all([
        supabase
          .from("public_player_directory")
          .select("*"),

        supabase
          .from("public_player_stats")
          .select("*")
          .order("season", { ascending: false }),
      ]);

      if (playerResult.error) {
        setError(playerResult.error.message);
        setLoading(false);
        return;
      }

      if (statsResult.error) {
        setError(statsResult.error.message);
        setLoading(false);
        return;
      }

      const latestStats = {};

      for (const row of statsResult.data || []) {
        if (!latestStats[row.player_id]) {
          latestStats[row.player_id] = row;
        }
      }

      setPlayers(playerResult.data || []);
      setStatsByPlayer(latestStats);
      setLoading(false);
    }

    loadMatches();
  }, []);

  const matchingPlayers = players
    .filter((player) => {
      const primary = (player.position || "").toUpperCase();
      const secondary = (
        player.secondary_position || ""
      ).toUpperCase();

      const matchesPosition =
        primary === position || secondary === position;

      const matchesDivision =
        division === "Any Division" ||
        player.division === division;

      if (!matchesPosition || !matchesDivision) {
        return false;
      }

      if (minimum !== "") {
        const value = getStatValue(
          stat,
          statsByPlayer[player.id]
        );

        if (value === null || value < Number(minimum)) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => {
      const aValue = getStatValue(
        stat,
        statsByPlayer[a.id]
      );

      const bValue = getStatValue(
        stat,
        statsByPlayer[b.id]
      );

      return (bValue ?? -1) - (aValue ?? -1);
    });

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#101010",
        color: "white",
        padding: "45px 6%",
      }}
    >
      <div style={{ maxWidth: "1150px", margin: "0 auto" }}>
        <Link
          href="/#matches"
          style={{
            color: "#d4ad61",
            textDecoration: "none",
            fontSize: "13px",
            fontWeight: "bold",
          }}
        >
          ← BACK TO KAVRICK
        </Link>

        <p
          style={{
            color: "#d4ad61",
            fontSize: "12px",
            fontWeight: "bold",
            letterSpacing: "2px",
            marginTop: "35px",
          }}
        >
          KAVRICK MATCHING NETWORK
        </p>

        <h1 style={{ fontSize: "34px", margin: "12px 0" }}>
          YOUR PLAYER MATCHES
        </h1>

        <p style={{ color: "#aaa", lineHeight: "1.7" }}>
          Players matching your selected recruiting criteria.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            margin: "25px 0",
          }}
        >
          {[
            position,
            division,
            stat,
            minimum
              ? `Minimum: ${minimum}`
              : "Any statistical production",
          ].map((item) => (
            <span
              key={item}
              style={{
                border: "1px solid #444",
                borderRadius: "5px",
                padding: "9px 13px",
                color: "#d4ad61",
                fontSize: "12px",
              }}
            >
              {item}
            </span>
          ))}
        </div>

        {loading && (
          <p style={{ color: "#aaa" }}>
            Finding matching players...
          </p>
        )}

        {error && (
          <p style={{ color: "#ff7777" }}>
            Unable to load matches: {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <h2 style={{ fontSize: "17px", marginBottom: "20px" }}>
              {matchingPlayers.length} MATCHING PLAYERS
            </h2>

            {matchingPlayers.length === 0 ? (
              <div
                style={{
                  background: "#171717",
                  border: "1px solid #383838",
                  borderRadius: "8px",
                  padding: "25px",
                }}
              >
                <h3>NO MATCHES FOUND</h3>
                <p style={{ color: "#aaa", marginTop: "10px" }}>
                  Try selecting another division or lowering
                  your statistical requirement.
                </p>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: "18px",
                }}
              >
                {matchingPlayers.map((player) => {
                  const playerStats = statsByPlayer[player.id];
                  const value = getStatValue(stat, playerStats);

                  return (
                    <Link
                      key={player.id}
                      href={`/players/${player.id}`}
                      style={{
                        color: "inherit",
                        textDecoration: "none",
                        background: "#171717",
                        border: "1px solid #383838",
                        borderRadius: "8px",
                        padding: "22px",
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
                        {player.division || "COLLEGE FOOTBALL"}
                        {" • "}
                        {player.position}
                      </p>

                      <h3
                        style={{
                          fontSize: "22px",
                          margin: "12px 0 5px",
                        }}
                      >
                        {player.first_name} {player.last_name}
                      </h3>

                      <p style={{ color: "#aaa" }}>
                        {player.current_school || "School not listed"}
                      </p>

                      <div
                        style={{
                          borderTop: "1px solid #383838",
                          marginTop: "20px",
                          paddingTop: "17px",
                        }}
                      >
                        <p style={{ color: "#888", fontSize: "11px" }}>
                          {stat.toUpperCase()}
                        </p>

                        <p
                          style={{
                            color: "#d4ad61",
                            fontSize: "25px",
                            fontWeight: "bold",
                            marginTop: "5px",
                          }}
                        >
                          {formatStat(value, stat)}
                        </p>

                        {playerStats && (
                          <p
                            style={{
                              color: "#888",
                              fontSize: "11px",
                              marginTop: "8px",
                            }}
                          >
                            {playerStats.season} SEASON
                          </p>
                        )}
                      </div>

                      <p
                        style={{
                          color: "#d4ad61",
                          fontSize: "12px",
                          fontWeight: "bold",
                          marginTop: "20px",
                        }}
                      >
                        VIEW PLAYER PROFILE →
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function MatchesPage() {
  return (
    <Suspense
      fallback={
        <main
          style={{
            background: "#101010",
            color: "white",
            padding: "45px 6%",
          }}
        >
          Loading matching players...
        </main>
      }
    >
      <MatchesContent />
    </Suspense>
  );
}
