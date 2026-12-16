export default function Loading() {
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "grid",
        placeItems: "center",
        gap: 12,
        fontSize: "0.95rem",
        color: "#6B6B76",
      }}
    >
      <span
        aria-hidden
        style={{
          width: 34,
          height: 34,
          borderRadius: "50%",
          border: "3px solid #F0DCE5",
          borderTopColor: "#DB2670",
          display: "inline-block",
          animation: "jaanify-spin 0.8s linear infinite",
        }}
      />
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        Loading…
      </span>
      <style jsx>{`
        @keyframes jaanify-spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
