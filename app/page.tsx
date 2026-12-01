"use client";
import { useState } from "react";

export default function Home() {
  const [msgs, setMsgs] = useState<{role: string, text: string}[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!input.trim()) return;
    const userMsg = input;
    setMsgs([...msgs, {role: "user", text: userMsg}]);
    setInput("");
    setLoading(true);
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ message: userMsg }),
    });
    const data = await res.json();
    setMsgs(prev => [...prev, {role: "ai", text: data.reply}]);
    setLoading(false);
  }

  return (
    <main style={{maxWidth: 600, margin: "auto", padding: 20, fontFamily: "sans-serif"}}>
      <h1 style={{textAlign: "center"}}>El-Saad GPT</h1>
      <div style={{height: 400, overflowY: "auto", border: "1px solid #ddd", padding: 10, borderRadius: 10}}>
        {msgs.map((m, i) => (
          <p key={i} style={{background: m.role === "user" ? "#dcf8c6" : "#eee", padding: 10, borderRadius: 10}}><b>{m.role === "user" ? "You" : "El-Saad"}:</b> {m.text}</p>
        ))}
        {loading && <p>El-Saad is typing...</p>}
      </div>
      <div style={{display: "flex", marginTop: 10, gap: 10}}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Ask El-Saad anything..." style={{flex: 1, padding: 12, borderRadius: 10, border: "1px solid #ccc"}} />
        <button onClick={send} style={{padding: "12px 20px", background: "black", color: "white", borderRadius: 10}}>Send</button>
      </div>
    </main>
  );
}