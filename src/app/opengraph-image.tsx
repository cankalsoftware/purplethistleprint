import { ImageResponse } from "next/og";

export const alt =
  "Purple Thistle Print — Funeral & Memorial Stationery Printing in Glasgow";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background:
            "linear-gradient(135deg, #271637 0%, #3b2352 55%, #5b3a7a 100%)",
          color: "#faf8f5",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 20px",
              borderRadius: "9999px",
              border: "1px solid rgba(181, 141, 76, 0.55)",
              backgroundColor: "rgba(181, 141, 76, 0.16)",
              color: "#f5d79c",
              fontSize: "20px",
              fontFamily: "sans-serif",
              fontWeight: 600,
            }}
          >
            Bearsden &amp; Glasgow · 20+ Years of Print Craftsmanship
          </div>
          <div
            style={{
              fontSize: "22px",
              color: "#efeaf5",
              fontFamily: "sans-serif",
            }}
          >
            purplethistleprint.com
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              color: "#ffffff",
            }}
          >
            Purple Thistle Print
          </div>
          <div
            style={{
              fontSize: "30px",
              lineHeight: 1.4,
              color: "#efeaf5",
              maxWidth: "960px",
              fontFamily: "sans-serif",
            }}
          >
            Dignified Funeral Orders of Service, Memorial Bookmarks &amp;
            Invitation Cards with Free Digital PDF Proofing
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(250, 248, 245, 0.2)",
            paddingTop: "24px",
            fontSize: "22px",
            fontFamily: "sans-serif",
            color: "#f5d79c",
          }}
        >
          <span>24-Hour Turnaround</span>
          <span>350gsm Luxury Stocks</span>
          <span>Call for Update &amp; Bespoke Quotes</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
