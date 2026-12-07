import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import {Link} from "react-router-dom"
import {
  Compass,
  MessageSquare,
  PanelLeft,
  Plus,
  Send,
  Sparkles,
} from "lucide-react";
import {
  TRIBES,
  askCapsule,
  getChatSessions,
} from "../../services/mockApi";
import type { ChatMessage, ChatSession } from "../../types/capsule";
import { MessageBubble } from "./MessageBubble";
import "./ChatPage.css";

const MAX_GUEST_QUESTIONS = 5;

const SAMPLE_PROMPTS = [
  "How does the traditional Kikuyu naming system work?",
  "Explain the stages of Rũracio and Kũhanda Ithĩgĩ",
  "What was the role of Irua and Mariika in Kikuyu society?",
];

export function ChatPage() {
  const location = useLocation();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [selectedTribe, setSelectedTribe] = useState<string>("Kikuyu");
  const [input, setInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [questionsUsed, setQuestionsUsed] = useState<number>(1);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const { role, isAuthenticated } = useAuth();
  

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    getChatSessions().then((data) => {
      setSessions(data);
      if (data.length > 0) {
        setActiveSessionId(data[0].id);
      }
    });
  }, []);

  // Pre-fill prompt if navigated from Explore Archive ("Ask Capsule about this")
  useEffect(() => {
    const state = location.state as { initialPrompt?: string } | null;
    if (state?.initialPrompt) {
      setInput(state.initialPrompt);
    }
  }, [location.state]);

  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const quotaReached = role === "guest" && questionsUsed >= MAX_GUEST_QUESTIONS;
  const quotaPercent = Math.min((questionsUsed / MAX_GUEST_QUESTIONS) * 100, 100);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages.length, isLoading]);

  function handleNewChat() {
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: "New Cultural Inquiry",
      tribeFilter: selectedTribe,
      messages: [],
      updatedAt: new Date().toISOString().split("T")[0],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setSidebarOpen(false);
  }

  async function submitQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading || quotaReached) return;

    let targetSessionId = activeSessionId;

    // Ensure there is an active session before appending messages
    if (!targetSessionId) {
      const created: ChatSession = {
        id: `session-${Date.now()}`,
        title: trimmed.slice(0, 36),
        tribeFilter: selectedTribe,
        messages: [],
        updatedAt: new Date().toISOString().split("T")[0],
      };
      setSessions((prev) => [created, ...prev]);
      targetSessionId = created.id;
      setActiveSessionId(created.id);
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setSessions((prev) =>
      prev.map((session) =>
        session.id === targetSessionId
          ? {
              ...session,
              title:
                session.messages.length === 0
                  ? trimmed.slice(0, 38)
                  : session.title,
              messages: [...session.messages, userMessage],
            }
          : session
      )
    );

    setInput("");
    setIsLoading(true);
    setQuestionsUsed((prev) => prev + 1);

    try {
      const reply = await askCapsule(trimmed);
      setSessions((prev) =>
        prev.map((session) =>
          session.id === targetSessionId
            ? { ...session, messages: [...session.messages, reply] }
            : session
        )
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submitQuestion(input);
  }

  return (
    <div className="chat-layout">
      {/* Left Sidebar */}
      <aside className={`chat-sidebar ${sidebarOpen ? "open" : ""}`}>
        <button
          type="button"
          className="btn btn-primary chat-new-btn"
          onClick={handleNewChat}
        >
          <Plus size={17} />
          New Chat
        </button>

        <div className="sidebar-section">
          <label htmlFor="tribe-filter" className="sidebar-label">
            Heritage Focus
          </label>
          <select
            id="tribe-filter"
            className="tribe-select"
            value={selectedTribe}
            onChange={(e) => setSelectedTribe(e.target.value)}
          >
            <option value="All">All Communities</option>
            {TRIBES.map((tribe) => (
              <option key={tribe} value={tribe}>
                {tribe}
              </option>
            ))}
          </select>
        </div>

        <div className="sidebar-section">
          <span className="sidebar-label">Recent Chats</span>
          <ul className="session-list">
            {sessions.map((session) => (
              <li key={session.id}>
                <button
                  type="button"
                  className={`session-item ${
                    session.id === activeSessionId ? "active" : ""
                  }`}
                  onClick={() => {
                    setActiveSessionId(session.id);
                    setSidebarOpen(false);
                  }}
                >
                  <MessageSquare size={15} />
                  <span className="session-title">{session.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {isAuthenticated ? (<p>Unlimited Access</p>)
          : (<div className="quota-card">
            <div className="quota-header">
              <span>Guest Trial</span>
              <span>
                {questionsUsed} / {MAX_GUEST_QUESTIONS} used
              </span>
            </div>
            <div className="quota-bar">
              <div
                className={`quota-fill ${quotaReached ? "limit-reached" : ""}`}
                style={{ width: `${quotaPercent}%` }}
              />
            </div>
            <p className="quota-note">
              {quotaReached
                ? "You've reached the guest limit. Create a free account to continue exploring."
                : "Sign up anytime to save conversations across devices and join discussions."}
            </p>
          </div>)}
      </aside>

      {/* Main Conversation Pane */}
      <section className="chat-main">
        <div className="chat-topbar">
          <div className="chat-topbar-left">
            <button
              type="button"
              className="sidebar-toggle-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle sidebar"
            >
              <PanelLeft size={18} />
            </button>
            <h1 className="chat-topbar-title">
              {activeSession?.title || "Capsule Cultural Assistant"}
            </h1>
          </div>
          <span className="badge badge-accent">Focus: {selectedTribe}</span>
        </div>

        <div className="chat-messages">
          <div className="chat-messages-inner">
            {!activeSession || activeSession.messages.length === 0 ? (
              <div className="chat-empty">
                <div className="chat-empty-icon">
                  <Compass size={26} />
                </div>
                <h2>Ask Capsule about indigenous heritage</h2>
                <p>
                  Every answer is grounded in curated community archives with
                  source references and discussion links.
                </p>
                <div className="prompt-grid">
                  {SAMPLE_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      className="prompt-chip"
                      onClick={() => submitQuestion(prompt)}
                    >
                      <Sparkles
                        size={14}
                        style={{
                          marginRight: "6px",
                          verticalAlign: "middle",
                          color: "var(--color-primary)",
                        }}
                      />
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeSession.messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))
            )}

            {isLoading && (
              <div className="message-row assistant">
                <div className="message-bubble">
                  <div className="typing-indicator">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span>Searching cultural archive...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="chat-composer-wrap">
          {quotaReached && (
            <div className="limit-banner">
              <span>
                Guest trial limit reached ({MAX_GUEST_QUESTIONS} questions).
              </span>
              <Link className="btn btn-primary" to="/login?mode=signup">Create Free Account</Link>
            </div>
          )}

          <form className="chat-composer" onSubmit={handleSubmit}>
            <input
              type="text"
              className="chat-input"
              placeholder="Ask about Kikuyu naming customs, Rũracio, Irua..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading || quotaReached}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading || quotaReached || !input.trim()}
            >
              <Send size={16} />
              Ask
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}