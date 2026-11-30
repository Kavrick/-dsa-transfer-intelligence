
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function PlayerDirectory() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [division, setDivision] = useState("All Divisions");
  const [position, setPosition] = useState("All Positions");

  useEffect(() => {
    async function loadPlayers() {
      const { data, error } = await supabase
        .from("public_player_directory")
        .select("*")
        .order("last_name", { ascending: true });

      if (error) {
        setError(error.message);
      } else {
        setPlayers(data || []);
      }

      setLoading(false);
    }

    loadPlayers();
  }, []);

  const divisions = [
    "All Divisions",
    "FBS",
    "FCS",
    "DII",
    "DIII",
    "NAIA",
    "JUCO",
  ];

  const positions = [
    "All Positions",
    "QB", "RB", "WR", "TE",
    "OL", "DL", "EDGE",
    "LB", "CB", "S", "K", "P",
  ];

  const filteredPlayers = players.filter((player) => {
    const name =
      `${player.first_name || ""} ${player.last_name || ""}`;

    const matchesSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      (player.current_school || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesDivision =
      division === "All Divisions" ||
      player.division === division;

    const matchesPosition =
      position === "All Positions" ||
      player.position === position ||
      player.secondary_position === position;

    return matchesSearch && matchesDivision && matchesPosition;
  });

  const inputStyle = {
    padding: "13px",
    border: "1px solid #444",
    borderRadius: "5px",
    background: "#171717",
    color: "white",
    width: "100%",
    fontSize: "14px",
  };

  return (
    <div style={{ marginTop: "35px" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "12px",
          marginBottom: "25px",
        }}
      >
        <input
          style={inputStyle}
          placeholder="Search player or school..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          style={inputStyle}
          value={division}
          onChange={(e) => setDivision(e.target.value)}
        >
          {divisions.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <select
          style={inputStyle}
          value={position}
          onChange={(e) => setPosition(e.target.value)}
        >
          {positions.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      {loading && <p>Loading player directory...</p>}

      {error && (
        <p style={{ color: "#ff7777" }}>
          Unable to load players: {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <p style={{ marginBottom: "20px", color: "#aaa" }}>
            {filteredPlayers.length} PLAYERS FOUND
          </p>

          {filteredPlayers.length === 0 ? (
            <div className="directory-panel">
              <h3>NO PLAYERS FOUND</h3>
              <p>Try changing your search or filters.</p>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "18px",
              }}
            >
              {filteredPlayers.map((player) => (
                <div
                  key={player.id}
                  style={{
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
                    {player.position
                      ? ` • ${player.position}`
                      : ""}
                  </p>

                  <h3 style={{ fontSize: "23px", margin: "12px 0 5px" }}>
                    {player.first_name} {player.last_name}
                  </h3>

                  <p style={{ color: "#aaa", marginBottom: "18px" }}>
                    {player.current_school || "School not listed"}
                  </p>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "12px",
                      fontSize: "13px",
                    }}
                  >
                    <div>
                      <span style={{ color: "#888" }}>HEIGHT</span>
                      <p>{player.height || "N/A"}</p>
                    </div>

                    <div>
                      <span style={{ color: "#888" }}>WEIGHT</span>
                      <p>{player.weight || "N/A"}</p>
                    </div>

                    <div>
                      <span style={{ color: "#888" }}>CLASS</span>
                      <p>{player.class_year || "N/A"}</p>
                    </div>

                    <div>
                      <span style={{ color: "#888" }}>ELIGIBILITY</span>
                      <p>{player.eligibility_years || "N/A"}</p>
                    </div>
                  </div>

                  {player.film_url && (
                    <a
                      href={player.film_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-block",
                        marginTop: "20px",
                        color: "#d4ad61",
                        fontWeight: "bold",
                        textDecoration: "none",
                      }}
                    >
                      WATCH HIGHLIGHT FILM →
                    </a>
                  )}

                  {player.verification_status === "verified" && (
                    <p style={{ color: "#7bc99a", marginTop: "12px" }}>
                      ✓ VERIFIED PLAYER
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
