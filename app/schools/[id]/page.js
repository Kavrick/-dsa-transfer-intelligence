
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function SchoolProfilePage() {
  const params = useParams();
  const id = params.id;

  const [school, setSchool] = useState(null);
  const [logo, setLogo] = useState("");
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    async function loadSchool() {
      setLoading(true);
      setError("");

      const { data, error: schoolError } = await supabase
        .from("public_school_directory")
        .select("id, school_name, division, conference, location")
        .eq("id", id)
        .maybeSingle();

      if (schoolError) {
        setError(schoolError.message);
        setLoading(false);
        return;
      }

      if (!data) {
        setError("School not found.");
        setLoading(false);
        return;
      }

      setSchool(data);

      const { data: logoData } = await supabase
        .from("school_logos")
        .select("logo_url")
        .ilike("school_name", data.school_name)
        .maybeSingle();

      if (logoData?.logo_url) {
        const originalLogo = logoData.logo_url;

        try {
          const parsedUrl = new URL(originalLogo);

          if (parsedUrl.hostname === "ncaa-api.henrygd.me") {
            const slug = parsedUrl.pathname
              .split("/")
              .pop()
              .replace(/\.svg$/i, "");

            setLogo(`/api/logo?slug=${encodeURIComponent(slug)}`);
          } else {
            setLogo(originalLogo);
          }
        } catch {
          setLogo(originalLogo);
        }
      }

      const { data: recordData, error: recordError } = await supabase
        .from("school_season_records")
        .select("wins, losses, ties, win_percentage, source_name, source_url, updated_at")
        .eq("school_id", id)
        .eq("season", 2026)
        .maybeSingle();

      if (recordError) {
        setError(recordError.message);
        setLoading(false);
        return;
      }

      setRecord(recordData);
      setLoading(false);
    }

    loadSchool();
  }, [id]);

  const recordText = record
    ? `${record.wins}-${record.losses}${record.ties > 0 ? `-${record.ties}` : ""}`
    : "Record not yet available";

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#080808",
        color: "#fff",
        padding: "48px 20px 80px",
      }}
    >
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <a
          href="/schools"
          style={{
            display: "inline-block",
            color: "#c9a44c",
            textDecoration: "none",
            fontSize: "13px",
            fontWeight: "700",
            letterSpacing: "1px",
            marginBottom: "30px",
          }}
        >
          ← BACK TO SCHOOLS
        </a>

        {loading && (
          <p style={{ color: "#aaa" }}>Loading school profile...</p>
        )}

        {error && (
          <p style={{ color: "#ff7777" }}>{error}</p>
        )}

        {!loading && !error && school && (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "24px",
                flexWrap: "wrap",
                marginBottom: "40px",
              }}
            >
              <div
                style={{
                  width: "105px",
                  height: "105px",
                  background: "#151515",
                  border: "1px solid #333",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "12px",
                  boxSizing: "border-box",
                }}
              >
                {logo ? (
                  <img
                    src={logo}
                    alt={`${school.school_name} logo`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                    }}
                  />
                ) : (
                  <span
                    style={{
                      color: "#c9a44c",
                      fontSize: "25px",
                      fontWeight: "700",
                    }}
                  >
                    {school.school_name
                      .split(" ")
                      .slice(0, 2)
                      .map((word) => word[0])
                      .join("")
                      .toUpperCase()}
                  </span>
                )}
              </div>

              <div>
                <p
                  style={{
                    color: "#c9a44c",
                    fontSize: "12px",
                    fontWeight: "700",
                    letterSpacing: "3px",
                    margin: "0 0 8px",
                  }}
                >
                  KAVRICK ATHLETE PARTNERS
                </p>

                <h1
                  style={{
                    fontSize: "clamp(28px, 5vw, 42px)",
                    margin: "0 0 10px",
                  }}
                >
                  {school.school_name}
                </h1>

                <p style={{ color: "#aaa", margin: 0 }}>
                  {[school.division, school.conference, school.location]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>
            </div>

            <section
              style={{
                background: "#151515",
                border: "1px solid #333",
                borderRadius: "10px",
                padding: "28px",
                marginBottom: "24px",
              }}
            >
              <p
                style={{
                  color: "#c9a44c",
                  fontSize: "12px",
                  fontWeight: "700",
                  letterSpacing: "2px",
                  margin: "0 0 18px",
                }}
              >
                2026 SEASON
              </p>

              <h2 style={{ fontSize: "22px", margin: "0 0 20px" }}>
                Overall Record
              </h2>

              <div
                style={{
                  fontSize: "clamp(38px, 8vw, 68px)",
                  fontWeight: "800",
                  letterSpacing: "-2px",
                  lineHeight: 1,
                  color: "#fff",
                  marginBottom: "14px",
                }}
              >
                {recordText}
              </div>

              {record ? (
                <>
                  <p
                    style={{
                      color: "#c9a44c",
                      fontSize: "20px",
                      fontWeight: "700",
                      margin: "0 0 12px",
                    }}
                  >
                    {Number(record.win_percentage).toFixed(1)}% Win Percentage
                  </p>

                  {record.updated_at && (
                    <p style={{ color: "#777", fontSize: "12px", margin: 0 }}>
                      Last updated: {new Date(record.updated_at).toLocaleDateString()}
                    </p>
                  )}

                  {record.source_url && (
                    <p style={{ margin: "12px 0 0" }}>
                      <a
                        href={record.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#c9a44c", fontSize: "13px" }}
                      >
                        View record source
                      </a>
                    </p>
                  )}
                </>
              ) : (
                <p style={{ color: "#aaa", fontSize: "15px", margin: 0 }}>
                  No verified 2026 season record has been entered for this school yet.
                </p>
              )}
            </section>

            <p
              style={{
                color: "#777",
                fontSize: "12px",
                lineHeight: 1.6,
              }}
            >
              Season records should include regular-season and postseason
              games, including conference championships, bowl games, and
              playoff games.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
