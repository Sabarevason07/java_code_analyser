import { useState } from "react";

export default function App() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    setResult(null);
    if (!code.trim()) {
      setResult({ error: "⚠️ Paste Java code first." });
      return;
    }

    const lines = code.split("\n").length;
    if (lines > 2000) {
      setResult({ error: "🚫 Code too long (>2000 lines). Please shorten." });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/analyze", {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: code,
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setResult({ error: "❌ Could not reach backend: " + err.message });
    } finally {
      setLoading(false);
    }
  };

  // Map time complexities to image URLs
  const complexityImages = {
    "O(1)": "/images/o1.png",
    "O(n)": "/images/on.png",
    "O(n^2)": "/images/on2.png",
    "O(n log n)": "/images/onlogn.png",
    "O(2^n)": "/images/o2n.png",
  };

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        flexDirection: "column",
        background:
          "radial-gradient(circle at top left, #0f172a, #020617 80%)",
        color: "#e2e8f0",
        fontFamily: "Inter, 'Segoe UI', sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <header
        style={{
          padding: "16px 28px",
          background: "rgba(255,255,255,0.05)",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backdropFilter: "blur(10px)",
        }}
      >
        <h1
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: "#38bdf8",
            letterSpacing: "0.5px",
          }}
        >
          ⚡ Java Complexity Analyzer
        </h1>
        <span style={{ fontSize: 14, color: "#94a3b8" }}>
          Time and space are the true costs of code.
        </span>
      </header>

      {/* Main Editor Section */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.2rem",
          padding: "20px 24px",
          overflow: "hidden",
        }}
      >
        {/* Left Panel: Editor */}
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.07)",
            padding: 16,
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
        >
          <h2
            style={{
              color: "#7dd3fc",
              fontSize: 16,
              marginBottom: 8,
              fontWeight: 600,
            }}
          >
            ✍️ Code Editor
          </h2>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your Java code here (up to ~500 lines recommended)..."
            style={{
              flex: 1,
              width: "100%",
              padding: 12,
              fontFamily: "Consolas, monospace",
              fontSize: 14,
              borderRadius: 8,
              border: "1px solid #1e293b",
              background: "#0a1120",
              color: "#e2e8f0",
              resize: "none",
              outline: "none",
              boxShadow: "inset 0 2px 6px rgba(0,0,0,0.4)",
            }}
          />
        </div>

        {/* Right Panel: Output */}
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.07)",
            padding: 16,
            overflowY: "auto",
          }}
        >
          <h2
            style={{
              color: "#7dd3fc",
              fontSize: 16,
              marginBottom: 8,
              fontWeight: 600,
            }}
          >
            📊 Analysis Result
          </h2>

          {!result ? (
            <div style={{ color: "#94a3b8", marginTop: 8 }}>
              ⏳ Run analysis to see time and space complexity.
            </div>
          ) : result.error ? (
            <div
              style={{
                color: "#fca5a5",
                background: "rgba(239,68,68,0.15)",
                padding: 12,
                borderRadius: 8,
                fontWeight: 600,
              }}
            >
              {result.error}
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 10 }}>
                <p>
                  <strong>⏱ Time Complexity:</strong> {result.time || "N/A"}
                </p>
                <p>
                  <strong>💾 Space Complexity:</strong> {result.space || "N/A"}
                </p>
              </div>

              {/* Display Image for Time Complexity */}
              {result.time && complexityImages[result.time] && (
                <div style={{ textAlign: "center", marginBottom: 12 }}>
                  <img
                    src={complexityImages[result.time]}
                    alt={result.time}
                    style={{ maxWidth: "100%", height: "auto", borderRadius: 8 }}
                  />
                  <p style={{ marginTop: 6, color: "#94a3b8" }}>
                    Visual representation of {result.time}
                  </p>
                </div>
              )}

              <div>
                <h3 style={{ color: "#38bdf8" }}>📈 Metrics</h3>
                <ul style={{ lineHeight: 1.7 }}>
                  <li>Loops: {result.loops}</li>
                  <li>Nested Loops: {result.nestedLoops}</li>
                  <li>Recursions: {result.recursions}</li>
                  <li>Arrays Created: {result.arraysCreated}</li>
                  <li>Array Accesses: {result.arrayAccesses}</li>
                  <li>Collections Total: {result.collectionsTotal}</li>
                  <li>
                    Ops → add={result.ops?.addOps} get={result.ops?.getOps}{" "}
                    contains={result.ops?.containsOps} sort=
                    {result.ops?.sortCalls}
                  </li>
                </ul>

                {result.collectionBreakdown && (
                  <>
                    <h3 style={{ color: "#38bdf8", marginTop: 10 }}>
                      🧩 Collection Breakdown
                    </h3>
                    <pre
                      style={{
                        background: "#0a1123",
                        padding: 10,
                        borderRadius: 8,
                        overflowX: "auto",
                        fontSize: 13,
                        color: "#e2e8f0",
                      }}
                    >
                      {JSON.stringify(result.collectionBreakdown, null, 2)}
                    </pre>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <footer
        style={{
          padding: 14,
          background: "rgba(255,255,255,0.05)",
          borderTop: "1px solid rgba(255,255,255,0.1)",
          textAlign: "center",
          backdropFilter: "blur(8px)",
        }}
      >
        <button
          onClick={analyze}
          disabled={loading}
          style={{
            padding: "12px 30px",
            background: loading
              ? "linear-gradient(90deg,#3b82f6,#60a5fa)"
              : "linear-gradient(90deg,#06b6d4,#3b82f6)",
            color: "#f8fafc",
            border: "none",
            borderRadius: 8,
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: 600,
            boxShadow: "0 4px 15px rgba(59,130,246,0.5)",
            transition: "transform 0.2s ease",
          }}
          onMouseOver={(e) =>
            (e.currentTarget.style.transform = "scale(1.05)")
          }
          onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          {loading ? "Analyzing..." : "🚀 Analyze Java Code"}
        </button>
      </footer>
    </div>
  );
}
