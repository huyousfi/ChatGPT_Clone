import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

export default function App() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi, I am SMIT AI assistant! how I can help you" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  const bottomRef = useRef(null);
  const controllerRef = useRef(null);

  const apikey = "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";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage() {
    if (!input.trim() || loading) return;

    const userMsg = { role: "user", content: input };
    const updatedMessages = [...messages, userMsg];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      controllerRef.current = new AbortController();

      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apikey}`,
          "HTTP-Referer": "http://localhost:5173",
          "X-Title": "ChatGPT Clone",
        },
        signal: controllerRef.current.signal,
        body: JSON.stringify({
          model: "tngtech/deepseek-r1t2-chimera:free",
          messages: updatedMessages,
        }),
      });

      const data = await res.json();
      console.log("API RESPONSE:", data);

      if (!data.choices) {
        throw new Error(data?.error?.message || "No choices returned");
      }

      const aiText = data.choices[0].message.content;

      setMessages((prev) => [...prev, { role: "assistant", content: aiText }]);
    } catch (e) {
      console.error(e);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ " + e.message },
      ]);
    }

    setLoading(false);
  }

  function stopGeneration() {
    controllerRef.current?.abort();
    setLoading(false);
  }

  function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setMessages((prev) => [
      ...prev,
      { role: "user", content: file.name, fileType: file.type, fileUrl: url },
    ]);
  }

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      {/* SIDEBAR */}
      <div
        style={{
          width: "240px",
          background: dark ? "#0f0f0f" : "#f7f7f7",
          borderRight: `1px solid ${dark ? "#222" : "#ddd"}`,
          padding: "12px",
        }}
      >
        <button
          onClick={() => setMessages([{ role: "assistant", content: "New chat 👋" }])}
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "8px",
            border: "1px solid gray",
            background: "transparent",
            cursor: "pointer",
            color: dark ? "#fff" : "#111",
          }}
        >
          + New Chat
        </button>

        <div style={{ marginTop: "20px", opacity: 0.6 }}>History</div>
      </div>

      {/* MAIN */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          background: dark ? "#1f1f1f" : "#fff",
        }}
      >
        {/* HEADER */}
        <div
          style={{
            padding: "12px 20px",
            display: "flex",
            justifyContent: "space-between",
            borderBottom: `1px solid ${dark ? "#333" : "#ddd"}`,
          }}
        >
          <div style={{ fontWeight: "bold", color: dark ? "#fff" : "#111" }}>
            ChatGPT Clone
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button onClick={() => setDark(!dark)}>
              {dark ? "Light" : "Dark"}
            </button>
            <button onClick={() => setShowLogin(true)}>Login</button>
          </div>
        </div>

        {/* CHAT */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {messages.map((m, i) => (
            <div
              key={i}
              style={{
                width: "100%",
                maxWidth: "750px",
                padding: "14px 18px",
                borderRadius: "10px",
                marginBottom: "10px",
                position: "relative",
                background:
                  m.role === "assistant"
                    ? dark
                      ? "#2a2a2a"
                      : "#f1f1f1"
                    : "transparent",
                color: dark ? "#fff" : "#111",
                fontSize: "15px",
              }}
            >
              <ReactMarkdown
                components={{
                  p: ({ children }) => (
                    <p style={{ margin: "8px 0", lineHeight: 1.7 }}>
                      {children}
                    </p>
                  ),
                  li: ({ children }) => (
                    <li style={{ margin: "4px 0", lineHeight: 1.7 }}>
                      {children}
                    </li>
                  ),
                  ol: ({ children }) => (
                    <ol style={{ paddingLeft: "20px" }}>{children}</ol>
                  ),
                  ul: ({ children }) => (
                    <ul style={{ paddingLeft: "20px" }}>{children}</ul>
                  ),
                }}
              >
                {m.content}
              </ReactMarkdown>

              {m.fileType?.startsWith("image/") && (
                <img src={m.fileUrl} alt="upload" style={{ maxWidth: "200px" }} />
              )}

              {m.role === "assistant" && (
                <button
                  onClick={() => navigator.clipboard.writeText(m.content)}
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "10px",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                >
                  📋
                </button>
              )}
            </div>
          ))}

          {loading && <div>AI is typing…</div>}
          <div ref={bottomRef} />
        </div>

        {/* INPUT */}
        <div
          style={{
            padding: "16px",
            borderTop: `1px solid ${dark ? "#333" : "#ddd"}`,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div style={{ width: "100%", maxWidth: "750px", display: "flex", gap: "8px" }}>
            {/* UPLOAD */}
            <label
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                background: "#000",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              +
              <input type="file" onChange={handleFileUpload} hidden />
            </label>

            {/* INPUT */}
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Message ChatGPT..."
              style={{
                flex: 1,
                padding: "10px",
                borderRadius: "20px",
                border: "none",
                background: dark ? "#333" : "#eee",
                color: dark ? "#fff" : "#111",
                fontSize: "15px",
              }}
            />

            {/* SEND */}
            <button
              onClick={sendMessage}
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                border: "none",
                background: "#000",
                color: "#fff",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              ↑
            </button>

            {/* STOP */}
            {loading && (
              <button
                onClick={stopGeneration}
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  border: "none",
                  background: "red",
                  color: "white",
                  cursor: "pointer",
                }}
              >
                ■
              </button>
            )}
          </div>
        </div>
      </div>

      {/* LOGIN */}
      {showLogin && (
        <div
          onClick={() => setShowLogin(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "10px",
              width: "300px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <h3>Login</h3>
            <input placeholder="Email" />
            <input placeholder="Username" />
            <input placeholder="Password" type="password" />
            <input placeholder="Age" />
            <select>
              <option>Gender</option>
              <option>Male</option>
              <option>Female</option>
            </select>

            <button onClick={() => setShowLogin(false)}>Submit</button>
          </div>
        </div>
      )}
    </div>
  );
}
