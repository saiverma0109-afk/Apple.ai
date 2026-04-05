"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

const SUGGESTIONS = [
  { icon: "⚡", label: "Explain", text: "Explain quantum computing in simple terms" },
  { icon: "✉️", label: "Write", text: "Write a professional email for a job application" },
  { icon: "🧠", label: "Brainstorm", text: "Give me 5 creative content ideas for a tech blog" },
  { icon: "💻", label: "Code", text: "Write a Python function to sort a list of dictionaries" },
  { icon: "🔍", label: "Summarize", text: "Summarize the key benefits of machine learning" },
  { icon: "🌐", label: "Explain", text: "How does blockchain technology work?" },
];

function MarkdownText({ text }: { text: string }) {
  // Enhanced parser for unique high-end styling
  const blocks = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-4">
      {blocks.map((block, idx) => {
        if (block.startsWith("```")) {
          // Code block with Mac-style wrapper
          const content = block.replace(/```(.*?)\n?/, "").replace(/```$/, "").trim();
          const language = block.match(/```(.*?)\n/)?.[1] || "code";
          return (
            <div key={idx} className="my-5 overflow-hidden rounded-xl border border-white/10 bg-[#0c0c14] shadow-2xl">
              <div className="flex items-center justify-between bg-white/[0.03] px-4 py-2 border-b border-white/5">
                <div className="flex gap-1.5 leading-none">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">{language}</span>
              </div>
              <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed text-[#a1a1aa] font-mono custom-scrollbar">
                <code>{content}</code>
              </pre>
            </div>
          );
        }

        // Standard text / inline blocks
        const formatted = block
          .replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--text-primary);font-weight:700;background:var(--accent-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">$1</strong>')
          .replace(/\*(.*?)\*/g, "<em>$1</em>")
          .replace(
            /`(.*?)`/g,
            '<code style="background:rgba(255,255,255,0.1);padding:2px 6px;border-radius:6px;font-size:0.9em;font-family:monospace;color:var(--accent-bright);">$1</code>'
          )
          .replace(/^\s*[-*+]\s+(.*)$/gm, '<div style="display:flex;gap:10px;margin-bottom:8px;"><span style="color:var(--accent);font-weight:900;">•</span><span>$1</span></div>')
          .replace(/\n\n/g, '<div style="height:12px;"></div>')
          .replace(/\n/g, "<br/>");

        return (
          <div
            key={idx}
            className="text-[14.5px] leading-[1.7] text-white/90"
            dangerouslySetInnerHTML={{ __html: formatted }}
          />
        );
      })}
    </div>
  );
}

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full"
          style={{
            background: "var(--accent-bright)",
            animation: `thinkBounce 1.4s ease-in-out ${i * 0.16}s infinite`,
          }}
        />
      ))}
      <style>{`
        @keyframes thinkBounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.3; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default function ChatPage() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setShowAttachmentMenu(false);
    }
  };

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowAttachmentMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Load chats on mount
  useEffect(() => {
    const saved = localStorage.getItem("apple_ai_chats");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setChats(parsed);
        if (parsed.length > 0) setActiveChatId(parsed[0].id);
      } catch (e) { console.error("Failed to load chats", e); }
    }
  }, []);

  // Save chats on change
  useEffect(() => {
    if (chats.length > 0) {
      localStorage.setItem("apple_ai_chats", JSON.stringify(chats));
    }
  }, [chats]);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;
  const messages = activeChat?.messages ?? [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        Math.min(textareaRef.current.scrollHeight, 200) + "px";
    }
  }, [input]);

  function createNewChat(): string {
    const id = Date.now().toString();
    const newChat: Chat = {
      id,
      title: "New Chat",
      messages: [],
      createdAt: new Date(),
    };
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(id);
    return id;
  }

  async function sendMessage(text = input) {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    let targetChatId = activeChatId;
    if (!targetChatId || !chats.find(c => c.id === targetChatId)) {
      targetChatId = createNewChat();
    }

    const userMsg: Message = { role: "user", content: trimmed };
    const currentMessages = [...messages, userMsg];

    setChats((prev) =>
      prev.map((c) =>
        c.id === targetChatId
          ? {
              ...c,
              title: c.messages.length === 0 ? (trimmed.slice(0, 30) + (trimmed.length > 30 ? "..." : "")) : c.title,
              messages: [...c.messages, userMsg],
            }
          : c
      )
    );
    setActiveChatId(targetChatId);
    setInput("");
    setIsLoading(true);

    // Add empty assistant bubble to stream into
    const assistantMsg: Message = { role: "assistant", content: "" };
    setChats((prev) =>
      prev.map((c) =>
        c.id === targetChatId ? { ...c, messages: [...c.messages, assistantMsg] } : c
      )
    );

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: currentMessages }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Request failed");
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
        const streamed = fullText;
        setChats((prev) =>
          prev.map((c) => {
            if (c.id !== targetChatId) return c;
            const msgs = [...c.messages];
            msgs[msgs.length - 1] = { role: "assistant", content: streamed };
            return { ...c, messages: msgs };
          })
        );
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setChats((prev) =>
        prev.map((c) => {
          if (c.id !== targetChatId) return c;
          const msgs = [...c.messages];
          msgs[msgs.length - 1] = { role: "assistant", content: `⚠️ ${message}` };
          return { ...c, messages: msgs };
        })
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <>
      {/* Animated Background */}
      <div className="animated-bg">
        <div className="orb3" />
      </div>

      <div
        className="relative z-10 flex h-screen overflow-hidden"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        {/* ── Sidebar ── */}
        <aside
          className="flex flex-col h-full shrink-0 transition-all duration-300"
          style={{
            width: sidebarOpen ? "260px" : "0px",
            overflow: "hidden",
            background: "rgba(10,10,18,0.75)",
            backdropFilter: "blur(24px)",
            borderRight: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div className="flex flex-col h-full" style={{ minWidth: 260 }}>
            {/* Brand */}
            <div className="flex items-center gap-2 px-4 pt-5 pb-4">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold"
                style={{ background: "var(--accent-gradient)" }}
              >
                ✦
              </div>
              <span
                className="text-base font-bold tracking-wide"
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  background: "var(--accent-gradient)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Apple AI
              </span>
            </div>

            {/* New Chat */}
            <div className="px-3 pb-3">
              <button
                onClick={() => createNewChat()}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
                style={{
                  background: "var(--bg-glass)",
                  border: "1px solid var(--border-glass)",
                  color: "var(--text-primary)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "var(--bg-glass-hover)";
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--border-glass-bright)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "var(--bg-glass)";
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--border-glass)";
                }}
              >
                <span className="text-lg">✏️</span>
                New Chat
              </button>
            </div>

            {/* History List */}
            <div 
              className="flex-1 overflow-y-auto px-2 space-y-1 py-1 custom-scrollbar"
              style={{
                scrollbarWidth: 'none',
              }}
            >
              {chats.length > 0 ? (
                <>
                  <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.15em] px-4 py-3">
                    Recent Activity
                  </p>
                  {chats.map((chat) => (
                    <button
                      key={chat.id}
                      onClick={() => setActiveChatId(chat.id)}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all duration-200 group relative"
                      style={{
                        background: activeChatId === chat.id ? "rgba(255, 255, 255, 0.07)" : "transparent",
                      }}
                    >
                      <span className={`text-[15px] transition-all ${activeChatId === chat.id ? 'opacity-100 scale-110' : 'opacity-30 group-hover:opacity-80 group-hover:scale-110'}`}>
                        {activeChatId === chat.id ? '✦' : '💬'}
                      </span>
                      <div className="flex-1 overflow-hidden">
                        <div className={`text-[13px] font-medium truncate ${activeChatId === chat.id ? 'text-white' : 'text-white/50 group-hover:text-white/80'}`}>
                          {chat.title || "New Conversation"}
                        </div>
                      </div>
                      {activeChatId === chat.id && (
                        <div 
                          className="absolute left-0 top-1/4 bottom-1/4 w-[3px] rounded-r-full"
                          style={{ background: 'var(--accent)' }}
                        />
                      )}
                    </button>
                  ))}
                </>
              ) : (
                <div className="text-center py-20 px-8">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-xl mx-auto mb-4 opacity-50">
                    📜
                  </div>
                  <p className="text-[12px] text-white/20 font-medium leading-relaxed">
                    Your conversations will appear here once you start chatting.
                  </p>
                </div>
              )}
            </div>

            {/* User Profile */}
            <div
              className="flex items-center gap-3 px-4 py-4"
              style={{ borderTop: "1px solid var(--border-glass)" }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                style={{ background: "var(--accent-gradient)" }}
              >
                ME
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className="text-sm font-semibold truncate"
                  style={{ color: "var(--text-primary)" }}
                >
                  Me
                </p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Free Plan
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* ── Main Panel ── */}
        <div className="flex flex-col flex-1 min-w-0 h-full">
          {/* Top Nav */}
          <header
            className="flex items-center justify-between px-5 py-3 shrink-0"
            style={{
              background: "rgba(10,10,18,0.55)",
              backdropFilter: "blur(20px)",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen((o) => !o)}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200"
                style={{
                  background: "var(--bg-glass)",
                  border: "1px solid var(--border-glass)",
                  color: "var(--text-secondary)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "var(--bg-glass-hover)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "var(--bg-glass)";
                }}
                title="Toggle sidebar"
              >
                ☰
              </button>
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#4ade80", boxShadow: "0 0 8px #4ade80" }}
                />
                <span
                  className="text-sm font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Apple AI
                </span>
                <span
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{
                    background: "rgba(124,111,224,0.2)",
                    color: "var(--accent-bright)",
                    border: "1px solid rgba(124,111,224,0.3)",
                  }}
                >
                  OpenRouter
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {activeChat && (
                <span
                  className="text-xs truncate max-w-[220px] hidden sm:block"
                  style={{ color: "var(--text-muted)" }}
                >
                  {activeChat.title}
                </span>
              )}
              <button
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all duration-200"
                style={{
                  background: "var(--bg-glass)",
                  border: "1px solid var(--border-glass)",
                  color: "var(--text-secondary)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "var(--bg-glass-hover)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "var(--bg-glass)";
                }}
                title="Settings"
              >
                ⚙️
              </button>
            </div>
          </header>

          {/* ── Messages Area ── */}
          <div className="flex-1 overflow-y-auto">
            {/* Centered on full viewport, not just the panel after the sidebar */}
            <div
              className="flex flex-col gap-6 px-6 py-8"
              style={{
                maxWidth: "720px",
                width: "100%",
                marginLeft: sidebarOpen ? "max(24px, calc(50vw - 360px - 130px))" : "auto",
                marginRight: "auto",
              }}
            >
              {/* ── Welcome Screen ── */}
              {messages.length === 0 && !isLoading && (
                <div
                  className="flex flex-col items-center text-center"
                  style={{ minHeight: "calc(100vh - 200px)", justifyContent: "center", gap: "2rem" }}
                >
                  {/* Brand mark */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 18,
                        background: "var(--accent-gradient)",
                        boxShadow: "0 0 60px var(--accent-glow), 0 0 120px rgba(124,111,224,0.15)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 24,
                        fontWeight: 700,
                      }}
                    >
                      ✦
                    </div>
                    <div>
                      <h1
                        style={{
                          fontFamily: "'Outfit', sans-serif",
                          fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
                          fontWeight: 700,
                          letterSpacing: "-0.02em",
                          lineHeight: 1.15,
                          background: "var(--accent-gradient)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          marginBottom: 8,
                        }}
                      >
                        What can I help with?
                      </h1>
                      <p style={{ color: "var(--text-muted)", fontSize: 13, letterSpacing: "0.01em" }}>
                        Powered by <span style={{ color: "var(--accent-bright)", fontWeight: 500 }}>OpenRouter</span>
                      </p>
                    </div>
                  </div>

                  {/* Suggestion Cards */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: 10,
                      width: "100%",
                    }}
                  >
                    {SUGGESTIONS.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(s.text)}
                        style={{
                          background: "var(--bg-glass)",
                          border: "1px solid var(--border-glass)",
                          borderRadius: 14,
                          padding: "14px 14px 12px",
                          textAlign: "left",
                          cursor: "pointer",
                          transition: "all 0.18s ease",
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                        }}
                        onMouseEnter={(e) => {
                          const el = e.currentTarget as HTMLElement;
                          el.style.background = "var(--bg-glass-hover)";
                          el.style.borderColor = "rgba(124,111,224,0.4)";
                          el.style.transform = "translateY(-3px)";
                          el.style.boxShadow = "0 8px 30px rgba(124,111,224,0.12)";
                        }}
                        onMouseLeave={(e) => {
                          const el = e.currentTarget as HTMLElement;
                          el.style.background = "var(--bg-glass)";
                          el.style.borderColor = "var(--border-glass)";
                          el.style.transform = "translateY(0)";
                          el.style.boxShadow = "none";
                        }}
                      >
                        {/* Icon box */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 8,
                              background: "rgba(124,111,224,0.12)",
                              border: "1px solid rgba(124,111,224,0.2)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 15,
                            }}
                          >
                            {s.icon}
                          </div>
                          <span style={{ color: "var(--text-muted)", fontSize: 16, opacity: 0.5 }}>↗</span>
                        </div>
                        {/* Label */}
                        <span style={{ color: "var(--accent-bright)", fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                          {s.label}
                        </span>
                        {/* Text */}
                        <span style={{ color: "var(--text-secondary)", fontSize: 12.5, lineHeight: 1.55, fontWeight: 400 }}>
                          {s.text}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Messages */}
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 items-start ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                  style={{ animation: "fadeUp 0.28s ease forwards" }}
                >
                  {/* AI Avatar */}
                  {msg.role === "assistant" && (
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 mt-0.5"
                      style={{
                        background: "var(--accent-gradient)",
                        boxShadow: "0 0 12px var(--accent-glow)",
                      }}
                    >
                      ✦
                    </div>
                  )}

                  {/* Bubble */}
                  <div
                    className="text-sm shadow-sm transition-all"
                    style={
                      msg.role === "user"
                        ? {
                            background: "var(--user-bubble)",
                            color: "#fff",
                            padding: "12px 18px",
                            borderRadius: "22px 22px 6px 22px",
                            maxWidth: "80%",
                            boxShadow: "0 8px 30px -10px var(--accent-glow)",
                          }
                        : {
                            background: "rgba(255,255,255,0.02)",
                            border: "1px solid rgba(255,255,255,0.06)",
                            color: "var(--text-primary)",
                            padding: "16px 20px",
                            borderRadius: "22px 22px 22px 6px",
                            width: "100%",
                            maxWidth: "92%",
                            backdropFilter: "blur(10px)",
                          }
                    }
                  >
                    {msg.role === "assistant" && msg.content === "" ? (
                      <ThinkingDots />
                    ) : (
                      <MarkdownText text={msg.content} />
                    )}
                  </div>

                  {/* User Avatar */}
                  {msg.role === "user" && (
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(255,255,255,0.14)",
                        color: "var(--text-primary)",
                      }}
                    >
                      ME
                    </div>
                  )}
                </div>
              ))}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* ── Input Area ── */}
          <div
            className="shrink-0 px-5 py-6"
            style={{
              background: "transparent",
            }}
          >
            {/* Same centering as messages — full viewport center */}
            <div
              style={{
                maxWidth: "720px",
                width: "100%",
                marginLeft: sidebarOpen ? "max(24px, calc(50vw - 360px - 130px))" : "auto",
                marginRight: "auto",
              }}
            >
              <div
                className="flex items-end gap-3 px-3 py-2.5 transition-all duration-300 relative"
                style={{
                  background: "rgba(255, 255, 255, 0.04)",
                  backdropFilter: "blur(40px)",
                  border: input 
                    ? "1px solid rgba(255, 255, 255, 0.15)" 
                    : "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: "26px",
                  boxShadow: input 
                    ? "0 10px 40px -10px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)" 
                    : "0 4px 20px -5px rgba(0, 0, 0, 0.3)",
                  transform: input ? "translateY(-2px)" : "translateY(0)",
                }}
              >
                {/* ── Attachment Menu (Pop-up) ── */}
                {showAttachmentMenu && (
                  <div
                    ref={menuRef}
                    className="absolute bottom-[110%] left-0 flex flex-col p-2 min-w-[200px] animate-fadeInUp"
                    style={{
                      background: "rgba(20, 20, 30, 0.8)",
                      backdropFilter: "blur(40px)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      borderRadius: "20px",
                      boxShadow: "0 20px 50px -15px rgba(0, 0, 0, 0.7)",
                      zIndex: 100,
                    }}
                  >
                    {[
                      { icon: "📸", label: "Camera", color: "#FF3B30", desc: "Take a photo", ref: cameraInputRef },
                      { icon: "🖼️", label: "Photos", color: "#34C759", desc: "Upload from gallery", ref: imageInputRef },
                      { icon: "📁", label: "Files", color: "#007AFF", desc: "Choose a document", ref: fileInputRef },
                    ].map((item, i) => (
                      <button
                        key={i}
                        onClick={() => item.ref.current?.click()}
                        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl transition-all duration-200 text-left hover:bg-white/5 active:scale-95 group"
                      >
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-transform group-hover:scale-110"
                          style={{ 
                            background: `${item.color}15`, 
                            border: `1px solid ${item.color}30`,
                            boxShadow: `0 0 15px ${item.color}10` 
                          }}
                        >
                          {item.icon}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[14px] font-semibold text-white">{item.label}</span>
                          <span className="text-[11px] text-white/40">{item.desc}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Hidden Inputs */}
                <input type="file" ref={imageInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                <input type="file" ref={cameraInputRef} onChange={handleFileChange} accept="image/*" capture="environment" className="hidden" />
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="*/*" className="hidden" />

                {/* Add Attachment Button */}
                <button
                  onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
                  className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-300"
                  style={{
                    background: (showAttachmentMenu || selectedFile) ? "rgba(255, 255, 255, 0.15)" : "rgba(255, 255, 255, 0.04)",
                    color: selectedFile ? "var(--accent-bright)" : "var(--text-secondary)",
                    border: "1px solid rgba(255, 255, 255, 0.05)",
                    transform: showAttachmentMenu ? "rotate(45deg)" : "rotate(0deg)",
                  }}
                  onMouseEnter={(e) => {
                    if (!showAttachmentMenu) e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
                  }}
                  onMouseLeave={(e) => {
                    if (!showAttachmentMenu) e.currentTarget.style.background = "rgba(255, 255, 255, 0.04)";
                  }}
                >
                  <span style={{ fontSize: "24px", fontWeight: "300", lineHeight: 1 }}>
                    {selectedFile ? "📎" : "+"}
                  </span>
                </button>

                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Message Apple AI…"
                  rows={1}
                  className="flex-1 bg-transparent resize-none outline-none text-[14.5px] leading-[1.6]"
                  style={{
                    color: "var(--text-primary)",
                    maxHeight: "200px",
                    padding: "7px 4px 5px",
                    overflowY: "auto",
                    fontWeight: "400",
                    fontFamily: "inherit",
                  }}
                />

                <button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || isLoading}
                  className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-300"
                  style={{
                    background: input.trim() && !isLoading 
                      ? "var(--accent-gradient)" 
                      : "rgba(255, 255, 255, 0.03)",
                    border: input.trim() && !isLoading 
                      ? "none" 
                      : "1px solid rgba(255, 255, 255, 0.05)",
                    color: input.trim() && !isLoading ? "#fff" : "rgba(255, 255, 255, 0.15)",
                    cursor: input.trim() && !isLoading ? "pointer" : "not-allowed",
                    boxShadow: input.trim() && !isLoading ? "0 4px 15px var(--accent-glow)" : "none",
                    transform: input.trim() && !isLoading ? "scale(1)" : "scale(0.95)",
                  }}
                >
                  <span style={{ fontSize: "16px", transform: "translateY(-1px)" }}>↑</span>
                </button>
              </div>

              {/* Selected File Indicator */}
              {selectedFile && (
                <div 
                  className="flex items-center gap-2 px-3 py-1.5 mt-2 rounded-lg bg-white/[0.03] border border-white/[0.05] w-fit animate-fadeInUp"
                >
                  <span className="text-xs">📎</span>
                  <span className="text-[11px] text-white/60 truncate max-w-[200px]">
                    {selectedFile.name}
                  </span>
                  <button 
                    onClick={() => setSelectedFile(null)}
                    className="ml-1 text-[14px] text-white/30 hover:text-white/60 font-bold"
                  >
                    ×
                  </button>
                </div>
              )}

              <p
                className="text-center text-xs mt-3"
                style={{ color: "var(--text-muted)" }}
              >
                Apple AI · Powered by OpenRouter · May make mistakes.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px) scale(0.95); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-fadeInUp { animation: fadeInUp 0.22s cubic-bezier(0.2, 0, 0.2, 1) forwards; }
        textarea::placeholder { color: var(--text-muted); }
      `}</style>
    </>
  );
}
