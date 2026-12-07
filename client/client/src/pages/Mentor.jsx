import { useEffect, useRef, useState } from "react";
import api, { errorMessage } from "../api/client";

const starters = [
  "What career paths fit my skills?",
  "How do I prepare for a technical interview?",
  "What should I learn next?",
];

export default function Mentor() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi, I’m your career mentor. Tell me about your goals or pick a question below." },
  ]);
  const [sessionId, setSessionId] = useState(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);
  const abortRef = useRef(null);
  const mountedRef = useRef(true);

 useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  // ✅ Block body — returns undefined, not the result of scrollIntoView
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  const send = async (text) => {
    const message = (text ?? input).trim();
    if (!message || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: message }]);
    setBusy(true);
    try {
      const { data } = await api.post("/mentor/chat", { sessionId, message });
      setSessionId(data.sessionId);
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: errorMessage(e), error: true }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="chat">
      <h1>Ask your mentor</h1>
      <div className="log" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role} ${m.error ? "error" : ""}`}>{m.content}</div>
        ))}
        {busy && <div className="bubble assistant muted">Thinking…</div>}
        <div ref={endRef} />
      </div>
      {messages.length === 1 && (
        <div className="chips">
          {starters.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
        </div>
      )}
      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your question" aria-label="Message" />
        <button className="btn" disabled={busy || !input.trim()}>Send</button>
      </form>
    </div>
  );
}
