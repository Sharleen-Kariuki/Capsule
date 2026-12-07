// Includes an interactive Quick-Ask bar that hands prompts straight to /chat. live counts from mockApi.ts, the 3 pillar workflow overview, featured verified records and a community coverage overview.

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  CATEGORIES,
  TRIBES,
  getArticles,
  getDiscussions,
} from "../../services/mockApi";
import type { CulturalArticle } from "../../types/capsule";
import "./HomePage.css";

const QUICK_PROMPTS = [
  "How does Kikuyu naming work?",
  "Explain Rũracio & Kũhanda Ithĩgĩ",
  "What is Irua and Mariika?",
];

export function HomePage() {
  const navigate = useNavigate();

  const [question, setQuestion] = useState<string>("");
  const [featuredArticles, setFeaturedArticles] = useState<CulturalArticle[]>(
    []
  );
  const [articleCount, setArticleCount] = useState<number>(0);
  const [discussionCount, setDiscussionCount] = useState<number>(0);

  useEffect(() => {
    Promise.all([getArticles(), getDiscussions()]).then(
      ([articles, discussions]) => {
        setArticleCount(articles.length);
        setFeaturedArticles(articles.slice(0, 3));
        setDiscussionCount(discussions.length);
      }
    );
  }, []);

  function launchChat(promptText: string) {
    const trimmed = promptText.trim();
    navigate("/chat", {
      state: trimmed ? { initialPrompt: trimmed } : undefined,
    });
  }

  function handleQuickAsk(e: FormEvent) {
    e.preventDefault();
    launchChat(question);
  }

  return (
    <main className="home-page">
      {/* Hero */}
      <section className="home-hero">
        <div className="home-container home-hero-inner">
          <span className="home-eyebrow">
            <Compass size={14} />
            Kenyan Indigenous Heritage Platform
          </span>

          <h1 className="home-hero-title">
            Preserve, question, and explore Bantu cultural heritage.
          </h1>

          <p className="home-hero-subtitle">
            Capsule pairs a community-curated cultural archive with grounded
            conversational AI—so every answer about traditions, rites of
            passage, and lineage links back to verifiable sources.
          </p>

          <form className="home-ask-form" onSubmit={handleQuickAsk}>
            <input
              type="text"
              className="home-ask-input"
              placeholder="Ask about Kikuyu naming customs, Rũracio, initiation rites..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              <Sparkles size={16} />
              Ask Capsule
            </button>
          </form>

          <div className="home-quick-prompts" aria-label="Sample questions">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="home-prompt-pill"
                onClick={() => launchChat(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="home-hero-actions">
            <Link to="/explore" className="home-btn-secondary">
              <BookOpen size={16} />
              Browse Cultural Archive
            </Link>
            <Link to="/discussions" className="home-btn-secondary">
              <Users size={16} />
              Join Community Discussions
            </Link>
          </div>
        </div>
      </section>

      {/* Live Metrics Strip */}
      <section className="home-stats" aria-label="Archive highlights">
        <div className="home-container home-stats-grid">
          <div className="home-stat-item">
            <span className="home-stat-value">{TRIBES.length}</span>
            <span className="home-stat-label">Communities Tracked</span>
          </div>
          <div className="home-stat-item">
            <span className="home-stat-value">{CATEGORIES.length}</span>
            <span className="home-stat-label">Cultural Themes</span>
          </div>
          <div className="home-stat-item">
            <span className="home-stat-value">{articleCount}</span>
            <span className="home-stat-label">Curated Records</span>
          </div>
          <div className="home-stat-item">
            <span className="home-stat-value">{discussionCount}</span>
            <span className="home-stat-label">Active Discussions</span>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="home-section">
        <div className="home-container">
          <div className="home-section-header">
            <div>
              <h2>How Capsule Works</h2>
              <p>
                Built to keep oral traditions accurate, searchable, and open to
                intergenerational stewardship.
              </p>
            </div>
          </div>

          <div className="home-pillars-grid">
            <article className="home-pillar-card">
              <div className="home-pillar-icon">
                <MessageSquare size={22} />
              </div>
              <h3>Grounded Heritage Chat</h3>
              <p>
                Ask natural questions and receive structured answers backed by
                inline source cards—never unverified guesswork.
              </p>
              <Link to="/chat" className="home-pillar-link">
                Open Chat Workspace <ArrowRight size={15} />
              </Link>
            </article>

            <article className="home-pillar-card">
              <div className="home-pillar-icon">
                <BookOpen size={22} />
              </div>
              <h3>Structured Knowledge Archive</h3>
              <p>
                Filter curated entries by community and cultural category,
                inspect original references, and launch guided inquiries in one
                click.
              </p>
              <Link to="/explore" className="home-pillar-link">
                Explore Archive <ArrowRight size={15} />
              </Link>
            </article>

            <article className="home-pillar-card">
              <div className="home-pillar-icon">
                <ShieldCheck size={22} />
              </div>
              <h3>Community Verification</h3>
              <p>
                Customs vary across counties and clans. Contributors and
                learners debate regional nuances and flag inaccuracies directly
                on linked records.
              </p>
              <Link to="/discussions" className="home-pillar-link">
                View Discussions <ArrowRight size={15} />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* Featured Cultural Records */}
      <section className="home-section home-section-alt">
        <div className="home-container">
          <div className="home-section-header">
            <div>
              <h2>Featured Archive Records</h2>
              <p>
                Start with recently curated entries from the knowledge base.
              </p>
            </div>
            <Link to="/explore" className="home-view-all">
              View all records <ArrowRight size={15} />
            </Link>
          </div>

          <div className="home-featured-grid">
            {featuredArticles.map((article) => (
              <article key={article.id} className="home-record-card">
                <div className="home-record-top">
                  <div className="home-record-badges">
                    <span className="badge">{article.tribe}</span>
                    <span className="badge badge-accent">
                      {article.category}
                    </span>
                  </div>
                  <h3 className="home-record-title">{article.title}</h3>
                  <p className="home-record-summary">{article.summary}</p>
                </div>

                <div className="home-record-footer">
                  {article.verified && (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        color: "var(--color-accent)",
                      }}
                    >
                      <CheckCircle2 size={14} />
                      Verified
                    </span>
                  )}
                  <button
                    type="button"
                    className="home-record-ask"
                    onClick={() =>
                      launchChat(
                        `Tell me more about "${article.title}" in ${article.tribe} culture.`
                      )
                    }
                  >
                    <Sparkles size={14} />
                    Ask Capsule
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Communities & Themes Coverage */}
      <section className="home-section">
        <div className="home-container">
          <div className="home-communities-box">
            <div className="home-communities-copy">
              <h2>Growing Across Kenyan Communities</h2>
              <p>
                Capsule starts with core Bantu heritage themes—from creation
                narratives and greetings to marriage and initiation rites—and
                expands through verified contributor submissions.
              </p>
            </div>

            <div className="home-tag-groups">
              <div className="home-tag-row">
                {TRIBES.map((tribe) => (
                  <span key={tribe} className="badge">
                    {tribe}
                  </span>
                ))}
              </div>
              <div className="home-tag-row">
                {CATEGORIES.map((category) => (
                  <span key={category} className="badge badge-accent">
                    {category}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="home-container home-footer-inner">
          <span>
            © {new Date().getFullYear()} Capsule — Indigenous Cultural Heritage
            Archive
          </span>
          <nav className="home-footer-links" aria-label="Footer navigation">
            <Link to="/chat">Chat</Link>
            <Link to="/explore">Archive</Link>
            <Link to="/discussions">Discussions</Link>
            <Link to="/admin">Admin</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}