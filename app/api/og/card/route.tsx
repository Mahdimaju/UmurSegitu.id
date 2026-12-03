import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { getBenchmarkResult } from "@/lib/store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";
  const format = searchParams.get("format") === "wide" ? "wide" : "story";
  const hideCity = searchParams.get("hideCity") === "1";

  const result = token ? getBenchmarkResult(token) : null;
  if (!result) {
    return new Response("Hasil komparasi tidak ditemukan.", { status: 404 });
  }

  // Privacy invariant (PRD §5 F4): exact Rupiah amount is NEVER printed on the share card.
  const accentColor = result.isAboveMedian ? "#D9F99D" : "#FF3B30";
  const locationLabel = hideCity
    ? `USIA ${result.age} THN • INDONESIA`
    : `USIA ${result.age} THN • ${result.cityName.toUpperCase()}`;

  if (format === "wide") {
    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "675px",
            backgroundColor: "#09090B",
            color: "#FAFAFA",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "48px 56px",
            border: "2px solid #27272A",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "1px solid #27272A",
              paddingBottom: "20px",
              fontSize: "20px",
              letterSpacing: "2px",
              color: "#A1A1AA",
            }}
          >
            <span style={{ color: "#FAFAFA", fontWeight: 700 }}>
              UMURSEGITU.ID // DATA ANONIM
            </span>
            <span>{locationLabel}</span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "row",
              gap: "44px",
              alignItems: "stretch",
              flex: 1,
              paddingTop: "36px",
              paddingBottom: "36px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                width: "60%",
                paddingRight: "28px",
                borderRight: "1px solid #27272A",
              }}
            >
              <span
                style={{
                  fontSize: "20px",
                  color: "#A1A1AA",
                  letterSpacing: "2px",
                  marginBottom: "12px",
                }}
              >
                POSISI PENGHASILAN
              </span>
              <span
                style={{
                  fontSize: "108px",
                  fontWeight: 800,
                  lineHeight: 1,
                  color: accentColor,
                  letterSpacing: "-3px",
                }}
              >
                {result.headlineBadge}
              </span>
              <p
                style={{
                  fontSize: "26px",
                  lineHeight: 1.4,
                  color: "#FAFAFA",
                  marginTop: "24px",
                  marginBottom: 0,
                }}
              >
                {result.satiricalCopy}
              </p>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                width: "40%",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span
                  style={{
                    fontSize: "16px",
                    color: "#A1A1AA",
                    letterSpacing: "2px",
                    marginBottom: "18px",
                  }}
                >
                  KURVA DISTRIBUSI SEUMURAN
                </span>
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                    gap: "8px",
                    height: "180px",
                    borderBottom: "1px solid #3F3F46",
                    paddingBottom: "8px",
                  }}
                >
                  {result.histogram.map((bar) => (
                    <div
                      key={bar.index}
                      style={{
                        flex: 1,
                        height: `${Math.max(16, bar.density)}%`,
                        backgroundColor: bar.isUserBucket ? accentColor : "#27272A",
                      }}
                    />
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  border: "1px solid #27272A",
                  backgroundColor: "#121215",
                  padding: "16px 20px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontSize: "14px", color: "#A1A1AA" }}>PENGHASILAN</span>
                  <span style={{ fontSize: "30px", fontWeight: 700, color: accentColor }}>
                    P{result.incomePercentile}
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontSize: "14px", color: "#A1A1AA" }}>TABUNGAN</span>
                  <span style={{ fontSize: "30px", fontWeight: 700, color: "#FAFAFA" }}>
                    P{result.savingsPercentile}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "1px solid #27272A",
              paddingTop: "18px",
              fontSize: "18px",
              color: "#A1A1AA",
            }}
          >
            <span>Nominal rupiah disembunyikan otomatis.</span>
            <span style={{ color: "#FAFAFA", fontWeight: 700 }}>umursegitu.id</span>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 675,
      }
    );
  }

  // Story format: 1080 x 1920 px with >= 80px top/bottom safe zones (Design §4 Variant 1)
  return new ImageResponse(
    (
      <div
        style={{
          width: "1080px",
          height: "1920px",
          backgroundColor: "#09090B",
          color: "#FAFAFA",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "130px 72px 140px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            border: "2px solid #27272A",
            backgroundColor: "#121215",
            padding: "56px",
            flex: 1,
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "1px solid #27272A",
              paddingBottom: "28px",
              fontSize: "24px",
              letterSpacing: "2px",
              color: "#A1A1AA",
            }}
          >
            <span style={{ color: "#FAFAFA", fontWeight: 700 }}>
              UMURSEGITU.ID // DATA ANONIM
            </span>
            <span>STRUK REALITA</span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: "28px",
            }}
          >
            <div
              style={{
                display: "flex",
                padding: "12px 22px",
                border: "1px solid #3F3F46",
                backgroundColor: "#09090B",
                fontSize: "26px",
                letterSpacing: "2px",
                color: "#FAFAFA",
                fontWeight: 700,
              }}
            >
              {locationLabel}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
              }}
            >
              <span
                style={{
                  fontSize: "24px",
                  color: "#A1A1AA",
                  letterSpacing: "3px",
                  marginBottom: "10px",
                }}
              >
                SKOR PERSENTIL PENGHASILAN
              </span>
              <span
                style={{
                  fontSize: "152px",
                  fontWeight: 800,
                  lineHeight: 0.96,
                  color: accentColor,
                  letterSpacing: "-5px",
                }}
              >
                {result.headlineBadge}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                width: "100%",
                borderTop: "2px dashed #3F3F46",
                marginTop: "8px",
                marginBottom: "8px",
              }}
            />

            <p
              style={{
                fontSize: "40px",
                lineHeight: 1.38,
                color: "#FAFAFA",
                margin: 0,
              }}
            >
              {result.satiricalCopy}
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "20px",
                  color: "#A1A1AA",
                  letterSpacing: "2px",
                  marginBottom: "18px",
                }}
              >
                POSISIMU PADA DISTRIBUSI SEUMURAN
              </span>
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: "12px",
                  height: "200px",
                  borderBottom: "1px solid #3F3F46",
                  paddingBottom: "12px",
                }}
              >
                {result.histogram.map((bar) => (
                  <div
                    key={bar.index}
                    style={{
                      flex: 1,
                      height: `${Math.max(16, bar.density)}%`,
                      backgroundColor: bar.isUserBucket ? accentColor : "#27272A",
                    }}
                  />
                ))}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: "20px",
              }}
            >
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  border: "1px solid #27272A",
                  backgroundColor: "#09090B",
                  padding: "24px",
                }}
              >
                <span style={{ fontSize: "20px", color: "#A1A1AA" }}>PERSENTIL GAJI</span>
                <span style={{ fontSize: "48px", fontWeight: 700, color: accentColor }}>
                  P{result.incomePercentile}
                </span>
              </div>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  border: "1px solid #27272A",
                  backgroundColor: "#09090B",
                  padding: "24px",
                }}
              >
                <span style={{ fontSize: "20px", color: "#A1A1AA" }}>PERSENTIL TABUNGAN</span>
                <span style={{ fontSize: "48px", fontWeight: 700, color: "#FAFAFA" }}>
                  P{result.savingsPercentile}
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "1px solid #27272A",
                paddingTop: "24px",
                fontSize: "24px",
                color: "#A1A1AA",
              }}
            >
              <span>Cek posisimu secara anonim di</span>
              <span style={{ color: "#D9F99D", fontWeight: 700 }}>umursegitu.id</span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
    }
  );
}
