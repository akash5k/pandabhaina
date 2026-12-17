import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#942E00",
          borderRadius: 36,
          border: "6px solid #C59B43",
        }}
      >
        <svg
          width="104"
          height="104"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M20 4C14 11 10 17.5 10 24C10 29.5228 14.4772 34 20 34C25.5228 34 30 29.5228 30 24C30 17.5 26 11 20 4Z"
            stroke="#FDF9F3"
            strokeWidth="2"
          />
          <path
            d="M20 11C16.8 15.5 15 19.5 15 23.5C15 26.5376 17.2386 29 20 29C22.7614 29 25 26.5376 25 23.5C25 19.5 23.2 15.5 20 11Z"
            fill="#FDF9F3"
            fillOpacity="0.22"
            stroke="#FDF9F3"
            strokeWidth="1.5"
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
    ),
    { ...size }
  );
}
