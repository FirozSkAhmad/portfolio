export default function App() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "32px 20px",
        boxSizing: "border-box",
        background: "#080606",
        color: "#f3eeee",
        fontFamily: "Arial, Helvetica, sans-serif",
        textAlign: "center",
      }}
    >
      <section style={{ maxWidth: 620 }}>
        <p
          style={{
            margin: 0,
            color: "#ff454b",
            fontSize: "clamp(5rem, 18vw, 9rem)",
            lineHeight: 0.95,
            fontWeight: 800,
            letterSpacing: "-0.09em",
          }}
        >
          404
        </p>
        <h1
          style={{
            margin: "28px 0 12px",
            fontSize: "clamp(1.5rem, 4vw, 2.4rem)",
            letterSpacing: "-0.04em",
          }}
        >
          Portfolio temporarily unavailable
        </h1>
        <p style={{ margin: 0, color: "#aaa3a3", fontSize: "1rem", lineHeight: 1.7 }}>
          I’m making a few updates. Please check back soon.
        </p>
        <p
          style={{
            marginTop: 42,
            color: "#716b6b",
            fontSize: "0.75rem",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
          }}
        >
          FIROZ SHAIK · firozshaik.in
        </p>
      </section>
    </main>
  );
}
