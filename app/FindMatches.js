
"use client";

import { useState } from "react";

export default function FindMatches() {
  const [position, setPosition] = useState("QB");
  const [division, setDivision] = useState("Any Division");
  const [stat, setStat] = useState("Passing yards");
  const [minimum, setMinimum] = useState("");

  const positions = {
    QB: [
      "Passing yards",
      "Passing touchdowns",
      "Completion percentage",
      "Rushing yards",
    ],
    RB: [
      "Rushing yards",
      "Rushing touchdowns",
      "Receiving yards",
      "Receptions",
    ],
    WR: [
      "Receiving yards",
      "Receptions",
      "Receiving touchdowns",
    ],
    TE: [
      "Receiving yards",
      "Receptions",
      "Receiving touchdowns",
    ],
    OL: [
      "Games started",
      "Games played",
    ],
    DL: [
      "Sacks",
      "Tackles for loss",
      "Total tackles",
    ],
    EDGE: [
      "Sacks",
      "Tackles for loss",
      "Total tackles",
    ],
    LB: [
      "Total tackles",
      "Sacks",
      "Interceptions",
    ],
    CB: [
      "Interceptions",
      "Pass breakups",
      "Total tackles",
    ],
    S: [
      "Interceptions",
      "Pass breakups",
      "Total tackles",
    ],
    K: [
      "Field goals made",
      "Longest field goal",
    ],
    P: [
      "Average punt yards",
      "Total punt yards",
    ],
    LS: [
      "Games played",
      "Games started",
    ],
  };

  const divisions = [
    "Any Division",
    "FBS",
    "FCS",
    "DII",
    "DIII",
    "NAIA",
    "JUCO",
  ];

  const inputStyle = {
    width: "100%",
    height: "46px",
    padding: "0 12px",
    background: "#171717",
    color: "white",
    border: "1px solid #444",
    borderRadius: "5px",
    fontSize: "14px",
    boxSizing: "border-box",
  };

  const labelStyle = {
    display: "block",
    color: "#aaa",
    fontSize: "11px",
    letterSpacing: "1px",
    fontWeight: "bold",
    marginBottom: "9px",
    minHeight: "14px",
  };

  function handlePositionChange(value) {
    setPosition(value);
    setStat(positions[value][0]);
    setMinimum("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const params = new URLSearchParams({
      position,
      division,
      stat,
      minimum,
    });

    window.location.href = `/matches?${params.toString()}`;
  }

  return (
    <section
      style={{
        background: "#171717",
        border: "1px solid #383838",
        borderRadius: "8px",
        padding: "28px",
        marginTop: "30px",
        marginBottom: "35px",
      }}
    >
      <p
        style={{
          color: "#d4ad61",
          fontSize: "12px",
          fontWeight: "bold",
          letterSpacing: "2px",
          marginBottom: "10px",
        }}
      >
        KAVRICK MATCHING NETWORK
      </p>

      <h3
        style={{
          fontSize: "25px",
          marginBottom: "10px",
        }}
      >
        FIND YOUR MATCHES.
      </h3>

      <p
        style={{
          color: "#aaa",
          fontSize: "14px",
          lineHeight: "1.6",
          marginBottom: "25px",
        }}
      >
        Tell us what your program needs. Discover college
        football talent across every level.
      </p>

      <form onSubmit={handleSubmit}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(4, minmax(0, 1fr))",
            alignItems: "end",
            gap: "18px",
          }}
          className="match-fields"
        >
          <div>
            <label style={labelStyle}>POSITION</label>
            <select
              style={inputStyle}
              value={position}
              onChange={(e) =>
                handlePositionChange(e.target.value)
              }
            >
              {Object.keys(positions).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>DIVISION</label>
            <select
              style={inputStyle}
              value={division}
              onChange={(e) => setDivision(e.target.value)}
            >
              {divisions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>
              STATISTICAL PREFERENCE
            </label>
            <select
              style={inputStyle}
              value={stat}
              onChange={(e) => setStat(e.target.value)}
            >
              {positions[position].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>
              MINIMUM STATISTIC (OPTIONAL)
            </label>
            <input
              style={inputStyle}
              type="number"
              min="0"
              step="any"
              placeholder="Enter minimum..."
              value={minimum}
              onChange={(e) => setMinimum(e.target.value)}
            />
          </div>
        </div>

        <style jsx>{`
          @media (max-width: 900px) {
            .match-fields {
              grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            }
          }

          @media (max-width: 520px) {
            .match-fields {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>

        <button
          type="submit"
          style={{
            marginTop: "22px",
            background: "#d4ad61",
            color: "#111",
            border: "none",
            borderRadius: "5px",
            padding: "14px 24px",
            fontWeight: "bold",
            fontSize: "12px",
            letterSpacing: "1px",
            cursor: "pointer",
          }}
        >
          FIND MATCHING PLAYERS →
        </button>
      </form>
    </section>
  );
}
