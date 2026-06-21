import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./App.css";

const BASE = "http://localhost:8080/api/rag";

const TABS = [
  { id: "auto",      label: "Auto Route", color: "#a09aff" },
  { id: "placement", label: "Placement",  color: "#6C63FF" },
  { id: "merit",     label: "Merit",      color: "#00D8C3" },
  { id: "info",      label: "General Info",color: "#ffc850" },
];

const QUICK = {
  auto:      ["Who got highest package?", "Top 5 placements", "Hostel fees?", "AIR of merit 1?"],
  placement: ["Highest CTC?", "Average package IT?", "Students placed in TCS?", "Branch-wise count"],
  merit:     ["Highest percentile?", "Lowest AIR?", "Top 5 applicants", "Average JEE score?"],
  info:      ["What is hostel fee?", "Admission process?", "Scholarship details?", "Fee structure?"],
};

function getEndpoint(query, mode) {
  const q = encodeURIComponent(query);
  if (mode === "placement") return `${BASE}/ask/placement?query=${q}`;
  if (mode === "merit")     return `${BASE}/ask/merit?query=${q}`;
  return `${BASE}/ask/info?query=${q}`;
}

export default function App() {
  const [mode, setMode]       = useState("auto");
  const [messages, setMsgs]   = useState([]);
  const [input, setInput]     = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text) {
    const q = (text || input).trim();
    if (!q || loading) return;
    setInput("");
    setMsgs(m => [...m, { role: "user", text: q }]);
    setLoading(true);
    try {
      const { data } = await axios.get(getEndpoint(q, mode));
      setMsgs(m => [...m, { role: "bot", text: data, mode }]);
    } catch (err) {
      setMsgs(m => [...m, {
        role: "bot",
        text: `⚠️ Backend not reachable.\nMake sure Spring Boot is running on port 8080.\n\n${err.message}`,
        mode,
      }]);
    }
    setLoading(false);
  }

  return (
    <div className="app">
      <header className="header">
        <div className="logo">AI</div>
        <div>
          <h1>AIT Assistant</h1>
          <p>Placement · Merit · Academics · Support</p>
        </div>
        <div className="online" />
      </header>

      <nav className="tabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab ${mode === t.id ? "active" : ""}`}
            style={{ "--tc": t.color }}
            onClick={() => setMode(t.id)}
          >
            <span className="dot" style={{ background: t.color }} />
            {t.label}
          </button>
        ))}
      </nav>

      <div className="quick-row">
        {QUICK[mode].map(q => (
          <button key={q} className="qbtn" onClick={() => send(q)}>{q}</button>
        ))}
      </div>

      <main className="messages">
        {messages.length === 0 && !loading && (
          <div className="empty">
            <div className="empty-icon">🎓</div>
            <h2>Welcome to AIT Assistant</h2>
            <p>Ask anything about placements, merit lists, fees, hostel, or academics.</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`row ${m.role}`}>
            <div className={`av ${m.role}`}>{m.role === "user" ? "You" : "AI"}</div>
            <div className={`bubble ${m.role}`}>
              {m.role === "bot" && (
                <span className={`tag ${m.mode}`}>{m.mode?.toUpperCase()}</span>
              )}
              <div>{m.text}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="row bot">
            <div className="av bot">AI</div>
            <div className="bubble bot thinking">
              <span>Thinking</span>
              <div className="dots">
                <div className="d" /><div className="d" /><div className="d" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </main>

      <footer className="input-area">
        <textarea
          className="tinput"
          value={input}
          rows={1}
          placeholder="Ask about placements, merit, fees…"
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
          }}
        />
        <button className="sendbtn" onClick={() => send()} disabled={loading || !input.trim()}>
          ➤
        </button>
      </footer>
    </div>
  );
}