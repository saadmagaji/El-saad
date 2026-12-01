"use client";
import { useState, useEffect, useRef } from "react";

type Msg = { role: "user" | "assistant"; content: string };

export default function Home() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("elsaad-chat");
    if (saved) {
      try { setMessages(JSON.parse(saved).filter((m:any)=>m && m.content)); } catch {}
    }
    const savedTheme = localStorage.getItem("elsaad-theme");
    if (savedTheme) setDark(savedTheme === "dark");
  }, []);

  useEffect(() => {
    if (messages.length > 0) localStorage.setItem("elsaad-chat", JSON.stringify(messages));
    localStorage.setItem("elsaad-theme", dark ? "dark" : "light");
    // Force full background
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.background = dark ? "#212121" : "#f7f7f8";
    document.documentElement.style.background = dark ? "#212121" : "#f7f7f8";
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, dark]);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg: Msg = { role: "user", content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();
      setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "Network error, try again." }]);
    }
    setLoading(false);
  }

  function clearChat() {
    setMessages([]);
    localStorage.removeItem("elsaad-chat");
  }

  return (
    <div style={{ width: "100vw", maxWidth: "100vw", minHeight: "100dvh", overflowX: "hidden", boxSizing: "border-box", background: dark ? "#212121" : "#f7f7f8", color: dark ? "white" : "black", display: "flex", flexDirection: "column", fontFamily: "sans-serif", margin: 0, padding: 0 }}>
      <div style={{ width: "100%", boxSizing: "border-box", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: dark ? "1px solid #444" : "1px solid #ddd" }}>
        <b style={{ fontSize: 18 }}>🤖 El-Saad GPT</b>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setDark(!dark)} style={{ padding: "6px 12px", borderRadius: 20, border: "1px solid #888", background: "transparent", color: dark ? "white" : "black" }}>{dark ? "☀️ Light" : "🌙 Dark"}</button>
          <button onClick={clearChat} style={{ padding: "6px 12px", borderRadius: 20, border: "1px solid #888", background: "transparent", color: dark ? "white" : "black" }}>🗑️ New Chat</button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "16px", width: "100%", maxWidth: 800, margin: "0 auto", boxSizing: "border-box" }}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", marginTop: 80, opacity: 0.7 }}>
            <div style={{ fontSize: 48 }}>🤖</div>
            <h2>How can I help you today?</h2>
            <p>Ask me anything - I remember our conversation.</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 12 }}>
            <div style={{ maxWidth: "80%", padding: "12px 16px", borderRadius: 20, background: m.role === "user" ? "#10a37f" : dark ? "#444654" : "#e5e5e5", color: m.role === "user" ? "white" : dark ? "white" : "black", whiteSpace: "pre-wrap", lineHeight: 1.5, wordBreak: "break-word" }}>
              {m.role === "assistant" && <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 4 }}>El-Saad GPT</div>}
              {m.content}
            </div>
          </div>
        ))}
        {loading && <div style={{ opacity: 0.6 }}>El-Saad is typing...</div>}
        <div ref={bottomRef} />
      </div>

      <div style={{ padding: 16, width: "100%", maxWidth: 800, margin: "0 auto", boxSizing: "border-box" }}>
        <div style={{ display: "flex", gap: 8, background: dark ? "#40414f" : "white", borderRadius: 25, padding: 6, border: dark ? "1px solid #555" : "1px solid #ddd", boxSizing: "border-box" }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Message El-Saad GPT..." style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", padding: "10px 14px", color: dark ? "white" : "black", fontSize: 16 }} />
          <button onClick={send} style={{ background: "#10a37f", color: "white", border: "none", borderRadius: "50%", width: 42, height: 42, flexShrink: 0, fontSize: 18 }}>↑</button>
        </div>
        <p style={{ textAlign: "center", fontSize: 12, opacity: 0.5, marginTop: 8 }}>El-Saad GPT can make mistakes. It remembers your chat.</p>
      </div>
    </div>
  );
}