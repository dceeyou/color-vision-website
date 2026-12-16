"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          backgroundColor: "#08090D",
          color: "#F4F2ED",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter Tight', 'Inter', sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: "560px", textAlign: "center" }}>
          <p
            style={{
              fontSize: "12px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#8E9098",
              marginBottom: "16px",
            }}
          >
            SYSTEM RECOVERY
          </p>
          <h1
            style={{
              fontSize: "clamp(2rem, 5vw, 3.25rem)",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
              margin: "0 0 16px",
            }}
          >
            We hit a temporary{" "}
            <span style={{ color: "#FF5108", fontStyle: "italic" }}>snag.</span>
          </h1>
          <p
            style={{
              fontSize: "16px",
              lineHeight: 1.7,
              color: "#8E9098",
              margin: "0 0 32px",
            }}
          >
            Please retry loading the page or navigate back to the Color Vision homepage.
          </p>
          <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                backgroundColor: "#FF5108",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "9999px",
                padding: "14px 28px",
                fontSize: "13px",
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              Reload Page
            </button>
            <Link
              href="/"
              style={{
                border: "1px solid #2A2C31",
                color: "#F4F2ED",
                borderRadius: "9999px",
                padding: "14px 28px",
                fontSize: "13px",
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                textDecoration: "none",
              }}
            >
              Back to Home →
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
