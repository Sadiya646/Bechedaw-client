"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bot,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
  Zap,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  time: string;
}

const getTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const ASSISTANT_NAME = "Maya";

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content: `Hi there! 👋 I'm **${ASSISTANT_NAME}**, your personal Bechedaw shopping assistant. Looking for a phone, laptop, or furniture? Ask me anything — I can even share direct product links!`,
  time: getTime(),
};

const QUICK_PROMPTS = [
  { label: "Best electronics deals", icon: Zap },
  { label: "Highest price product link", icon: Tag },
  { label: "How to become a seller?", icon: ShieldCheck },
];

export default function BechedawAssistant() {
  const [open, setOpen] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) {
      setShowHint(false);
      setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [open]);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: query,
      time: getTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: query }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.reply) {
        throw new Error(data.error || "Failed to get a response.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          time: getTime(),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content:
            err instanceof Error
              ? err.message
              : "Sorry, something went wrong. Please try again.",
          time: getTime(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([
      { ...INITIAL_MESSAGE, id: `w-${Date.now()}`, time: getTime() },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  const renderText = (text: string, isUser: boolean) => {
    const tokens = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*.*?\*\*)/g);

    return tokens.map((part, i) => {
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        return (
          <Link
            key={i}
            href={href}
            style={{
              color: isUser ? "#fde047" : "#15803d",
              fontWeight: 700,
              textDecoration: "underline",
            }}
          >
            {label}
          </Link>
        );
      }

      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-bold">
            {part.slice(2, -2)}
          </strong>
        );
      }

      return <span key={i}>{part}</span>;
    });
  };

  return (
    <>
      <style jsx global>{`
        @keyframes mayaFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes mayaPulseRing {
          0% { transform: scale(1); opacity: 0.65; }
          100% { transform: scale(1.45); opacity: 0; }
        }
        @keyframes mayaPopIn {
          0% { opacity: 0; transform: translateY(14px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes mayaMsgIn {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes mayaWave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(14deg); }
          50% { transform: rotate(-10deg); }
          75% { transform: rotate(12deg); }
        }
      `}</style>

      <div
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
        }}
      >
        {/* Compact Messenger-Style Chat Window */}
        {open && (
          <div
            style={{
              width: "340px",
              maxWidth: "calc(100vw - 32px)",
              height: "490px",
              maxHeight: "75vh",
              backgroundColor: "#ffffff",
              borderRadius: "20px",
              boxShadow:
                "0 20px 50px rgba(0, 0, 0, 0.18), 0 4px 12px rgba(21, 128, 61, 0.12)",
              border: "1px solid #e5e7eb",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              marginBottom: "12px",
              animation: "mayaPopIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            {/* Solid Green Header */}
            <div
              style={{
                background: "linear-gradient(135deg, #166534 0%, #15803d 100%)",
                color: "#ffffff",
                padding: "14px 16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexShrink: 0,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    position: "relative",
                    width: "38px",
                    height: "38px",
                    borderRadius: "50%",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Bot style={{ width: "20px", height: "20px", color: "#fff" }} />
                  <span
                    style={{
                      position: "absolute",
                      bottom: "0px",
                      right: "0px",
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      backgroundColor: "#4ade80",
                      border: "2px solid #166534",
                    }}
                  />
                </div>
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      fontSize: "14px",
                      fontWeight: 700,
                      lineHeight: "1.2",
                    }}
                  >
                    {ASSISTANT_NAME}
                    <Sparkles
                      style={{
                        width: "13px",
                        height: "13px",
                        color: "#fde047",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "rgba(255,255,255,0.85)",
                      marginTop: "2px",
                    }}
                  >
                    Active now · Shopping Assistant
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <button
                  onClick={handleReset}
                  title="Clear chat"
                  aria-label="Clear chat"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "rgba(255,255,255,0.85)",
                    padding: "6px",
                    borderRadius: "50%",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <RotateCcw style={{ width: "16px", height: "16px" }} />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  title="Close chat"
                  aria-label="Close chat"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "rgba(255,255,255,0.85)",
                    padding: "6px",
                    borderRadius: "50%",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <X style={{ width: "18px", height: "18px" }} />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                backgroundColor: "#f8faf9",
                padding: "14px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    style={{
                      display: "flex",
                      flexDirection: isUser ? "row-reverse" : "row",
                      alignItems: "flex-end",
                      gap: "8px",
                      animation: "mayaMsgIn 0.25s ease-out",
                    }}
                  >
                    {!isUser && (
                      <div
                        style={{
                          width: "26px",
                          height: "26px",
                          borderRadius: "50%",
                          backgroundColor: "#15803d",
                          color: "#ffffff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Bot style={{ width: "14px", height: "14px" }} />
                      </div>
                    )}

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: isUser ? "flex-end" : "flex-start",
                        maxWidth: "78%",
                      }}
                    >
                      <div
                        style={{
                          backgroundColor: isUser ? "#15803d" : "#ffffff",
                          color: isUser ? "#ffffff" : "#1f2937",
                          padding: "9px 13px",
                          borderRadius: isUser
                            ? "16px 16px 4px 16px"
                            : "16px 16px 16px 4px",
                          fontSize: "13px",
                          lineHeight: "1.45",
                          whiteSpace: "pre-wrap",
                          border: isUser ? "none" : "1px solid #e5e7eb",
                          boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                          wordBreak: "break-word",
                        }}
                      >
                        {renderText(msg.content, isUser)}
                      </div>
                      <span
                        style={{
                          fontSize: "10px",
                          color: "#9ca3af",
                          marginTop: "3px",
                          padding: "0 4px",
                        }}
                      >
                        {msg.time}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {loading && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                    gap: "8px",
                    animation: "mayaMsgIn 0.2s ease-out",
                  }}
                >
                  <div
                    style={{
                      width: "26px",
                      height: "26px",
                      borderRadius: "50%",
                      backgroundColor: "#15803d",
                      color: "#ffffff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Bot style={{ width: "14px", height: "14px" }} />
                  </div>
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e5e7eb",
                      padding: "10px 14px",
                      borderRadius: "16px 16px 16px 4px",
                      display: "flex",
                      gap: "4px",
                      alignItems: "center",
                    }}
                  >
                    <span
                      className="animate-bounce"
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        backgroundColor: "#15803d",
                        animationDelay: "-0.3s",
                      }}
                    />
                    <span
                      className="animate-bounce"
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        backgroundColor: "#15803d",
                        animationDelay: "-0.15s",
                      }}
                    />
                    <span
                      className="animate-bounce"
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        backgroundColor: "#15803d",
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Quick Suggestion Chips */}
              {messages.length === 1 && !loading && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    marginTop: "6px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "#6b7280",
                      paddingLeft: "4px",
                    }}
                  >
                    Quick Questions
                  </span>
                  {QUICK_PROMPTS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => sendMessage(item.label)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          width: "100%",
                          textAlign: "left",
                          padding: "8px 12px",
                          borderRadius: "12px",
                          border: "1px solid #d1fae5",
                          backgroundColor: "#ffffff",
                          color: "#166534",
                          fontSize: "12px",
                          fontWeight: 600,
                          cursor: "pointer",
                          boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                        }}
                      >
                        <Icon
                          style={{
                            width: "14px",
                            height: "14px",
                            color: "#15803d",
                            flexShrink: 0,
                          }}
                        />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Bottom Input */}
            <form
              onSubmit={handleSubmit}
              style={{
                backgroundColor: "#ffffff",
                borderTop: "1px solid #e5e7eb",
                padding: "10px 12px",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  backgroundColor: "#f3f4f6",
                  borderRadius: "9999px",
                  padding: "4px 6px 4px 14px",
                }}
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Message ${ASSISTANT_NAME}...`}
                  disabled={loading}
                  style={{
                    flex: 1,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    fontSize: "13px",
                    color: "#111827",
                    padding: "6px 0",
                  }}
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    border: "none",
                    backgroundColor:
                      loading || !input.trim() ? "#9ca3af" : "#15803d",
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor:
                      loading || !input.trim() ? "not-allowed" : "pointer",
                    flexShrink: 0,
                  }}
                >
                  <Send style={{ width: "14px", height: "14px" }} />
                </button>
              </div>
              <div
                style={{
                  textAlign: "center",
                  fontSize: "10px",
                  color: "#9ca3af",
                  marginTop: "6px",
                }}
              >
                Powered by {ASSISTANT_NAME} · Live Bechedaw Listings
              </div>
            </form>
          </div>
        )}

        {/* Bottom Floating Row: Speech Hint + Animated Button */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {!open && showHint && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              style={{
                backgroundColor: "#ffffff",
                color: "#166534",
                border: "1px solid #d1fae5",
                borderRadius: "14px",
                padding: "8px 13px",
                fontSize: "12px",
                fontWeight: 700,
                boxShadow: "0 6px 20px rgba(0,0,0,0.12)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                animation: "mayaPopIn 0.35s ease-out",
                whiteSpace: "nowrap",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  animation: "mayaWave 1.8s infinite ease-in-out",
                  transformOrigin: "70% 70%",
                }}
              >
                👋
              </span>
              Hi! Ask {ASSISTANT_NAME}
            </button>
          )}

          {/* Animated Floating Button with Pulse Ring */}
          <div
            style={{
              position: "relative",
              animation: open ? "none" : "mayaFloat 2.8s ease-in-out infinite",
            }}
          >
            {!open && (
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  backgroundColor: "#15803d",
                  animation: "mayaPulseRing 2s ease-out infinite",
                  pointerEvents: "none",
                }}
              />
            )}
            <button
              onClick={() => setOpen((prev) => !prev)}
              aria-label={`Open ${ASSISTANT_NAME} Assistant`}
              style={{
                position: "relative",
                width: "56px",
                height: "56px",
                borderRadius: "50%",
                border: "none",
                background: "linear-gradient(135deg, #166534 0%, #15803d 100%)",
                color: "#ffffff",
                boxShadow: "0 8px 24px rgba(21, 128, 61, 0.38)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              {!open && (
                <span
                  style={{
                    position: "absolute",
                    top: "2px",
                    right: "2px",
                    width: "12px",
                    height: "12px",
                    borderRadius: "50%",
                    backgroundColor: "#4ade80",
                    border: "2px solid #ffffff",
                  }}
                />
              )}
              {open ? (
                <X style={{ width: "24px", height: "24px" }} />
              ) : (
                <MessageCircle style={{ width: "26px", height: "26px" }} />
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}