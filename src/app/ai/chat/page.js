"use client";

import { useEffect, useRef, useState } from "react";
import api from "../../../lib/api";

export default function AIChatPage() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "你好！我是 AI 助手，有什么可以帮你的？" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState("");
  const [provider, setProvider] = useState("openai");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const data = await api.agentChat(input.trim(), context, provider, "");
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      // Update context with conversation history
      setContext((prev) =>
        prev + `\n用户：${input.trim()}\n助手：${data.reply}`
      );
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `错误: ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([{ role: "assistant", content: "对话已清空，有什么可以帮你的？" }]);
    setContext("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 120px)" }}>
      <div className="page-header">
        <h1 className="page-title">AI 对话</h1>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 13 }}
          >
            <option value="openai">OpenAI</option>
            <option value="kimi">Kimi</option>
            <option value="deepseek">DeepSeek</option>
          </select>
          <button className="btn btn-secondary" onClick={handleClear}>清空</button>
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        background: "#fff",
        borderRadius: 12,
        padding: 24,
        marginBottom: 16,
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
      }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            display: "flex",
            justifyContent: m.role === "user" ? "flex-end" : "flex-start",
            marginBottom: 16,
          }}>
            <div style={{
              maxWidth: "70%",
              padding: "12px 16px",
              borderRadius: 12,
              background: m.role === "user" ? "#4f8ef7" : "#f0f2f5",
              color: m.role === "user" ? "#fff" : "#333",
              fontSize: 14,
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
            }}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 16 }}>
            <div style={{
              padding: "12px 16px",
              borderRadius: 12,
              background: "#f0f2f5",
              color: "#888",
              fontSize: 14,
            }}>
              AI 思考中...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} style={{ display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="输入你的问题..."
          style={{
            flex: 1,
            padding: "14px 16px",
            border: "1px solid #ddd",
            borderRadius: 8,
            fontSize: 14,
            outline: "none",
          }}
          disabled={loading}
        />
        <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
          {loading ? "发送中" : "发送"}
        </button>
      </form>
    </div>
  );
}
