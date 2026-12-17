import { ImageResponse } from "next/og";

export const alt = "Panda Bhaina — Your Puja. Your Panda.";
export const size = { width: 1200, height: 630 };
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
          padding: "64px 72px",
          background: "#FDF9F3",
          border: "12px solid #942E00",
          color: "#4A1C1A",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 20,
              background: "#942E00",
              border: "3px solid #C59B43",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="46"
              height="46"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20 4C14 11 10 17.5 10 24C10 29.5228 14.4772 34 20 34C25.5228 34 30 29.5228 30 24C30 17.5 26 11 20 4Z"
                stroke="#FDF9F3"
                strokeWidth="2"
              />
              <circle cx="20" cy="23.5" r="2.5" fill="#C59B43" />
              <path
                d="M8 35.5H32"
                stroke="#C59B43"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span
            style={{
              fontSize: 34,
              fontWeight: 700,
              color: "#4A1C1A",
              fontFamily: "serif",
            }}
          >
            Panda Bhaina
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span
            style={{
              fontSize: 22,
              textTransform: "uppercase",
              letterSpacing: 3,
              color: "#942E00",
              fontWeight: 600,
            }}
          >
            Odisha Puja &amp; Pujari Platform
          </span>
          <div
            style={{
              fontSize: 74,
              fontWeight: 700,
              lineHeight: 1.08,
              color: "#4A1C1A",
              fontFamily: "serif",
            }}
          >
            Your Puja. Your Panda.
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: "#58423A",
              maxWidth: 920,
            }}
          >
            Discover and connect with verified Pujaris across Odisha for your
            sacred ceremonies and family rituals.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #E6DDD3",
            paddingTop: 24,
            fontSize: 22,
            color: "#58423A",
          }}
        >
          <span>pandabhaina.in</span>
          <span style={{ color: "#942E00", fontWeight: 600 }}>
            Celebrating tradition. Connecting people.
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
