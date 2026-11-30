
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

export default function PlayerDirectory() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [school, setSchool] = useState("");
  const [division, setDivision] = useState("All Divisions");
  const [position, setPosition] = useState("All Positions");
  const [verification, setVerification] = useState("All Statuses");

  const [minHeight, setMinHeight] = useState("");
  const [maxHeight, setMaxHeight] = useState("");
  const [minWeight, setMinWeight] = useState("");
  const [maxWeight, setMaxWeight] = useState("");
  const [minGpa, setMinGpa] = useState("");
  const [minEligibility, setMinEligibility] = useState("");

  const [sortBy, setSortBy] = useState("alphabetical");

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
    "QB",
    "RB",
    "WR",
    "TE",
    "OL",
    "DL",
    "EDGE",
    "LB",
    "CB",
    "S",
    "K",
    "P",
    "LS",
  ];

  function getHeightInches(value) {
    if (!value) return null;

    const text = String(value).trim();
    const feetAndInches = text.match(/(\d+)\s*['′-]\s*(\d+)/);

    if (feetAndInches) {
      return Number(feetAndInches[1]) * 12 +
        Number(feetAndInches[2]);
    }

    const number = Number(text);
    return Number.isFinite(number) ? number : null;
  }

  function getNumber(value) {
    if (value === null || value === undefined || value === "") {
      return null;
    }

    const match = String(value).match(/\d+(\.\d+)?/);
    return match ? Number(match[0]) : null;
  }

  const filteredPlayers = useMemo(() => {
    let results = players.filter((player) => {
      const name =
        `${player.first_name || ""} ${player.last_name || ""}`;

      const matchesSearch =
        name.toLowerCase().includes(search.toLowerCase()) ||
        (player.current_school || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesSchool =
        !school ||
        (player.current_school || "")
          .toLowerCase()
          .includes(school.toLowerCase());

      const matchesDivision =
        division === "All Divisions" ||
        player.division === division;

      const matchesPosition =
        position === "All Positions" ||
        player.position === position ||
        player.secondary_position === position;

      const matchesVerification =
        verification === "All Statuses" ||
        (verification === "Verified" &&
          player.verification_status === "verified") ||
        (verification === "Player Submitted" &&
          player.verification_status !== "verified");

      const height = getHeightInches(player.height);
      const weight = getNumber(player.weight);
      const gpa = getNumber(player.gpa);
      const eligibility = getNumber(player.eligibility_years);

      const matchesMinHeight =
        !minHeight ||
        (height !== null && height >= Number(minHeight));

      const matchesMaxHeight =
        !maxHeight ||
        (height !== null && height <= Number(maxHeight));

      const matchesMinWeight =
        !minWeight ||
        (weight !== null && weight >= Number(minWeight));

      const matchesMaxWeight =
        !maxWeight ||
        (weight !== null && weight <= Number(maxWeight));

      const matchesGpa =
        !minGpa ||
        (gpa !== null && gpa >= Number(minGpa));

      const matchesEligibility =
        !minEligibility ||
        (eligibility !== null &&
          eligibility >= Number(minEligibility));

      return (
        matchesSearch &&
        matchesSchool &&
        matchesDivision &&
        matchesPosition &&
        matchesVerification &&
        matchesMinHeight &&
        matchesMaxHeight &&
        matchesMinWeight &&
        matchesMaxWeight &&
        matchesGpa &&
        matchesEligibility
      );
    });

    if (sortBy === "gpa") {
      results.sort(
        (a, b) => (getNumber(b.gpa) ?? -1) -
          (getNumber(a.gpa) ?? -1)
      );
    }

    if (sortBy === "verified") {
      results.sort(
        (a, b) =>
          Number(b.verification_status === "verified") -
          Number(a.verification_status === "verified")
      );
    }

    if (sortBy === "alphabetical") {
      results.sort((a, b) =>
        `${a.last_name || ""}`.localeCompare(
          `${b.last_name || ""}`
        )
      );
    }

    return results;
  }, [
    players,
    search,
    school,
    division,
    position,
    verification,
    minHeight,
    maxHeight,
    minWeight,
    maxWeight,
    minGpa,
    minEligibility,
    sortBy,
  ]);

  function resetFilters() {
    setSearch("");
    setSchool("");
    setDivision("All Divisions");
    setPosition("All Positions");
    setVerification("All Statuses");
    setMinHeight("");
    setMaxHeight("");
    setMinWeight("");
    setMaxWeight("");
    setMinGpa("");
    setMinEligibility("");
    setSortBy("alphabetical");
  }

  const inputStyle = {
    padding: "12px",
    border: "1px solid #444",
    borderRadius: "5px",
    background: "#171717",
    color: "white",
    width: "100%",
    fontSize: "14px",
    boxSizing: "border-box",
  };

  const labelStyle = {
    display: "block",
    color: "#aaa",
    fontSize: "11px",
    letterSpacing: "1px",
    marginBottom: "7px",
    fontWeight: "bold",
  };

  const filterGrid = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))",
    gap: "14px",
  };

  return (
    <div style={{ marginTop: "35px" }}>
      <div
        style={{
          background: "#171717",
          border: "1px solid #383838",
          borderRadius: "8px",
          padding: "22px",
          marginBottom: "25px",
        }}
      >
        <h3
          style={{
            color: "#d4ad61",
            fontSize: "15px",
            letterSpacing: "1px",
            marginBottom: "20px",
          }}
        >
          SEARCH PLAYER NETWORK
        </h3>

        <div style={{ ...filterGrid, marginBottom: "18px" }}>
          <div>
            <label style={labelStyle}>PLAYER SEARCH</label>
            <input
              style={inputStyle}
              placeholder="Player name or school..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div>
            <label style={labelStyle}>CURRENT SCHOOL</label>
            <input
              style={inputStyle}
              placeholder="Filter by school..."
              value={school}
              onChange={(e) => setSchool(e.target.value)}
            />
          </div>

          <div>
            <label style={labelStyle}>DIVISION</label>
            <select
              style={inputStyle}
              value={division}
              onChange={(e) => setDivision(e.target.value)}
            >
              {divisions.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>POSITION</label>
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

          <div>
            <label style={labelStyle}>STATISTICS STATUS</label>
            <select
              style={inputStyle}
              value={verification}
              onChange={(e) => setVerification(e.target.value)}
            >
              <option>All Statuses</option>
              <option>Verified</option>
              <option>Player Submitted</option>
            </select>
          </div>
        </div>

        <div
          style={{
            borderTop: "1px solid #383838",
            paddingTop: "20px",
            marginTop: "5px",
          }}
        >
          <p
            style={{
              color: "#d4ad61",
              fontSize: "12px",
              fontWeight: "bold",
              letterSpacing: "1px",
              marginBottom: "15px",
            }}
          >
            PLAYER MEASUREMENTS & ACADEMICS
          </p>

          <div style={filterGrid}>
            <div>
              <label style={labelStyle}>MIN HEIGHT (INCHES)</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                placeholder="Example: 70"
                value={minHeight}
                onChange={(e) => setMinHeight(e.target.value)}
              />
            </div>

            <div>
              <label style={labelStyle}>MAX HEIGHT (INCHES)</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                placeholder="Example: 78"
                value={maxHeight}
                onChange={(e) => setMaxHeight(e.target.value)}
              />
            </div>

            <div>
              <label style={labelStyle}>MIN WEIGHT (LBS)</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                placeholder="Example: 180"
                value={minWeight}
                onChange={(e) => setMinWeight(e.target.value)}
              />
            </div>

            <div>
              <label style={labelStyle}>MAX WEIGHT (LBS)</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                placeholder="Example: 250"
                value={maxWeight}
                onChange={(e) => setMaxWeight(e.target.value)}
              />
            </div>

            <div>
              <label style={labelStyle}>MINIMUM GPA</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                max="4"
                step="0.01"
                placeholder="Example: 3.0"
                value={minGpa}
                onChange={(e) => setMinGpa(e.target.value)}
              />
            </div>

            <div>
              <label style={labelStyle}>MIN ELIGIBILITY (YEARS)</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                max="6"
                placeholder="Example: 2"
                value={minEligibility}
                onChange={(e) => setMinEligibility(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "15px",
            borderTop: "1px solid #383838",
            paddingTop: "20px",
            marginTop: "20px",
          }}
        >
          <div style={{ minWidth: "180px" }}>
            <label style={labelStyle}>SORT RESULTS</label>
            <select
              style={inputStyle}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="alphabetical">Alphabetical</option>
              <option value="gpa">Highest GPA</option>
              <option value="verified">Verified First</option>
            </select>
          </div>

          <button
            onClick={resetFilters}
            style={{
              background: "transparent",
              border: "1px solid #d4ad61",
              color: "#d4ad61",
              padding: "12px 18px",
              borderRadius: "5px",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "12px",
            }}
          >
            CLEAR ALL FILTERS
          </button>
        </div>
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
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "18px",
              }}
            >
              {filteredPlayers.map((player) => (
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
                    {player.division || "COLLEGE FOOTBALL"}
                    {player.position ? ` • ${player.position}` : ""}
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
                      <span style={{ color: "#888" }}>GPA</span>
                      <p>{player.gpa ?? "N/A"}</p>
                    </div>

                    <div>
                      <span style={{ color: "#888" }}>ELIGIBILITY</span>
                      <p>{player.eligibility_years || "N/A"}</p>
                    </div>
                  </div>

                  <p
                    style={{
                      marginTop: "20px",
                      color: "#d4ad61",
                      fontWeight: "bold",
                      fontSize: "13px",
                    }}
                  >
                    VIEW PLAYER PROFILE →
                  </p>

                  {player.verification_status === "verified" ? (
                    <p style={{ color: "#7bc99a", marginTop: "12px" }}>
                      ✓ VERIFIED PLAYER
                    </p>
                  ) : (
                    <p style={{ color: "#aaa", marginTop: "12px", fontSize: "12px" }}>
                      PLAYER SUBMITTED
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
