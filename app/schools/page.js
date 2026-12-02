
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

const divisions = ["All", "FBS", "FCS", "DII", "DIII", "NAIA", "JUCO"];

const divisionOrder = ["FBS", "FCS", "DII", "DIII", "NAIA", "JUCO"];

export default function SchoolsPage() {
  const [schools, setSchools] = useState([]);
  const [logos, setLogos] = useState({});
  const [division, setDivision] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSchools() {
      setLoading(true);
      setError("");

      const [schoolResult, logoResult] = await Promise.all([
        supabase
          .from("public_school_directory")
          .select("id, school_name, division, conference, location")
          .order("school_name"),
        supabase
          .from("school_logos")
          .select("school_name, logo_url"),
      ]);

      if (schoolResult.error) {
        setError(schoolResult.error.message);
        setLoading(false);
        return;
      }

      const logoMap = {};

      (logoResult.data || []).forEach((logo) => {
        logoMap[logo.school_name.trim().toLowerCase()] = logo.logo_url;
      });

      setSchools(schoolResult.data || []);
      setLogos(logoMap);
      setLoading(false);
    }

    loadSchools();
  }, []);

  const filteredSchools = useMemo(() => {
    const term = search.trim().toLowerCase();

    return schools.filter((school) => {
      const matchesDivision =
        division === "All" || school.division === division;

      const matchesSearch =
        !term ||
        school.school_name.toLowerCase().includes(term) ||
        (school.conference || "").toLowerCase().includes(term) ||
        (school.location || "").toLowerCase().includes(term);

      return matchesDivision && matchesSearch;
    });
  }, [schools, division, search]);

  const counts = divisions.slice(1).map((item) => ({
    division: item,
    count: schools.filter((school) => school.division === item).length,
  }));

  const groupedSchools = useMemo(() => {
    const groups = {};

    filteredSchools.forEach((school) => {
      const conference = school.conference || "Conference not listed";
      const key = `${school.division}|||${conference}`;

      if (!groups[key]) {
        groups[key] = {
          division: school.division,
          conference,
          schools: [],
        };
      }

      groups[key].schools.push(school);
    });

    return Object.values(groups).sort((a, b) => {
      const divisionDifference =
        divisionOrder.indexOf(a.division) -
        divisionOrder.indexOf(b.division);

      if (divisionDifference !== 0) return divisionDifference;

      return a.conference.localeCompare(b.conference);
    });
  }, [filteredSchools]);

  function SchoolCard({ school }) {
    const logo = logos[school.school_name.trim().toLowerCase()];

    // Use the Kavrick proxy only for NCAA-hosted logos.
    // Preserve original URLs from all other image providers.
    const logoSrc = (() => {
      if (!logo) return null;

      try {
        const parsedUrl = new URL(logo);

        if (parsedUrl.hostname === "ncaa-api.henrygd.me") {
          const slug = parsedUrl.pathname
            .split("/")
            .pop()
            .replace(/\.svg$/i, "");

          return `/api/logo?slug=${encodeURIComponent(slug)}`;
        }

        return logo;
      } catch {
        return logo;
      }
    })();

    return (
      <a
        href={`/schools/${school.id}`}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "14px",
          padding: "17px",
          background: "#151515",
          border: "1px solid #292929",
          borderRadius: "8px",
          minWidth: 0,
          textDecoration: "none",
          color: "inherit",
          cursor: "pointer",
          transition: "border-color 0.2s ease",
        }}
      >
        <div
          style={{
            width: "48px",
            height: "48px",
            flexShrink: 0,
            borderRadius: "6px",
            background: "#222",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            color: "#c9a44c",
            fontWeight: "700",
            fontSize: "13px",
          }}
        >
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={`${school.school_name} logo`}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          ) : (
            school.school_name
              .split(" ")
              .slice(0, 2)
              .map((word) => word[0])
              .join("")
              .toUpperCase()
          )}
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontWeight: "700",
              fontSize: "15px",
              overflowWrap: "anywhere",
            }}
          >
            {school.school_name}
          </div>

          {school.location && (
            <div
              style={{
                color: "#888",
                fontSize: "12px",
                marginTop: "5px",
              }}
            >
              {school.location}
            </div>
          )}
        </div>
      </a>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#080808",
        color: "#ffffff",
        padding: "48px 20px 80px",
      }}
    >
      <div style={{ maxWidth: "1150px", margin: "0 auto" }}>
        <a
          href="/"
          style={{
            display: "inline-block",
            color: "#c9a44c",
            textDecoration: "none",
            fontSize: "13px",
            fontWeight: "700",
            letterSpacing: "1px",
            marginBottom: "24px",
          }}
        >
          ← BACK TO HOME
        </a>

        <div style={{ marginBottom: "36px" }}>
          <p
            style={{
              color: "#c9a44c",
              fontSize: "12px",
              fontWeight: "700",
              letterSpacing: "3px",
            }}
          >
            KAVRICK ATHLETE PARTNERS
          </p>

          <h1 style={{ fontSize: "38px", margin: "12px 0" }}>
            College Football Directory
          </h1>

          <p style={{ color: "#aaa", lineHeight: 1.6 }}>
            Explore football programs across every level of college football.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
            gap: "10px",
            marginBottom: "30px",
          }}
        >
          {counts.map((item) => (
            <div
              key={item.division}
              style={{
                background: "#151515",
                border: "1px solid #292929",
                borderRadius: "8px",
                padding: "16px",
              }}
            >
              <div style={{ color: "#aaa", fontSize: "13px" }}>
                {item.division}
              </div>

              <div
                style={{
                  fontSize: "25px",
                  fontWeight: "700",
                  marginTop: "5px",
                }}
              >
                {item.count}
              </div>

              <div style={{ color: "#777", fontSize: "11px" }}>
                Schools listed
              </div>
            </div>
          ))}
        </div>

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search school, conference, or location..."
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "15px",
            borderRadius: "7px",
            border: "1px solid #383838",
            background: "#151515",
            color: "#fff",
            fontSize: "15px",
            marginBottom: "16px",
          }}
        />

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "28px",
          }}
        >
          {divisions.map((item) => (
            <button
              key={item}
              onClick={() => setDivision(item)}
              style={{
                padding: "9px 16px",
                borderRadius: "5px",
                border:
                  division === item
                    ? "1px solid #c9a44c"
                    : "1px solid #383838",
                background:
                  division === item ? "#c9a44c" : "#151515",
                color: division === item ? "#080808" : "#fff",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              {item}
            </button>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
            gap: "12px",
          }}
        >
          <h2 style={{ fontSize: "20px", margin: 0 }}>
            Football Programs
          </h2>

          <span style={{ color: "#aaa", fontSize: "13px" }}>
            {filteredSchools.length} schools
          </span>
        </div>

        {loading && (
          <p style={{ color: "#aaa" }}>Loading school directory...</p>
        )}

        {error && (
          <p style={{ color: "#ff7777" }}>
            Could not load schools: {error}
          </p>
        )}

        {!loading && !error && filteredSchools.length === 0 && (
          <p style={{ color: "#aaa" }}>
            No schools found. Try another search.
          </p>
        )}

        {!loading &&
          !error &&
          groupedSchools.map((group) => (
            <section
              key={`${group.division}-${group.conference}`}
              style={{ marginBottom: "38px" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  borderBottom: "1px solid #383838",
                  paddingBottom: "12px",
                  marginBottom: "16px",
                }}
              >
                <div>
                  <div
                    style={{
                      color: "#c9a44c",
                      fontSize: "11px",
                      fontWeight: "700",
                      letterSpacing: "2px",
                      marginBottom: "5px",
                    }}
                  >
                    {group.division}
                  </div>

                  <h3 style={{ fontSize: "21px", margin: 0 }}>
                    {group.conference}
                  </h3>
                </div>

                <span
                  style={{
                    color: "#aaa",
                    fontSize: "12px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {group.schools.length} schools
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fill, minmax(250px, 1fr))",
                  gap: "12px",
                }}
              >
                {group.schools
                  .sort((a, b) =>
                    a.school_name.localeCompare(b.school_name)
                  )
                  .map((school) => (
                    <SchoolCard key={school.id} school={school} />
                  ))}
              </div>
            </section>
          ))}
      </div>
    </main>
  );
}
