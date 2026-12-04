import { useEffect, useRef, useState } from "react";
import axios from "axios";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function extractReply(data) {
  if (!data || typeof data !== "object") return "";
  const raw = data["ai:"] ?? data.ai ?? data.response ?? "";
  return typeof raw === "string" ? raw : JSON.stringify(raw, null, 2);
}

function getAxiosErrorMessage(err) {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const errData = err.response?.data;
    const detail =
      typeof errData === "string"
        ? errData
        : errData
          ? JSON.stringify(errData)
          : err.message;
    return status
      ? `Server returned ${status}${detail ? `: ${detail}` : ""}`
      : detail || "Failed to reach the server.";
  }
  return err instanceof Error
    ? err.message
    : "Failed to reach the server.";
}

export default function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleSubmit(e) {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg = {
      id: Date.now(),
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const { data } = await axios.post(`${API_URL}/ai`, { input: trimmed });
      const replyText = extractReply(data) || "Empty response received.";
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", text: replyText },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "error", text: getAxiosErrorMessage(err) },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  async function handleCopy(id, text) {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  function handleClear() {
    setMessages([]);
    setInput("");
    setCopiedId(null);
  }

  return (
    <div className="chat-shell">
      <header className="chat-header">
        <div className="brand">
          <span className="status-dot" aria-hidden="true" />
          <div>
            <h1>AI Chatbot</h1>
            <p className="subtitle">by motabhai</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            className="btn-clear"
            onClick={handleClear}
            disabled={loading}
          >
            New Chat
          </button>
        )}
      </header>

      <main className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-state">
            <h2>How can I help you today?</h2>
            <p>Type a message below to chat with the LLM server.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`message-row ${msg.role}`}>
              <div className={`bubble ${msg.role}`}>
                <div className="bubble-meta">
                  <span className="sender">
                    {msg.role === "user"
                      ? "You"
                      : msg.role === "error"
                        ? "Error"
                        : "AI"}
                  </span>
                  {msg.role === "assistant" && (
                    <button
                      type="button"
                      className="btn-copy"
                      onClick={() => handleCopy(msg.id, msg.text)}
                    >
                      {copiedId === msg.id ? "Copied" : "Copy"}
                    </button>
                  )}
                </div>
                <div className="bubble-text">{msg.text}</div>
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="message-row assistant">
            <div className="bubble assistant typing">
              <div className="bubble-meta">
                <span className="sender">AI</span>
              </div>
              <div className="typing-dots" aria-label="Thinking">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      <form className="chat-composer" onSubmit={handleSubmit}>
        <textarea
          className="composer-input"
          rows={1}
          placeholder="Message AI... (Enter to send, Shift+Enter for new line)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button
          type="submit"
          className="btn-send"
          disabled={loading || !input.trim()}
        >
          {loading ? "..." : "Send"}
        </button>
      </form>
    </div>
  );
}
