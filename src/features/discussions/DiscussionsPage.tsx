//Handles searching and filtering threads by linked cultural record, reading full conversations with contributor/ admin role badges, posting replies,creating new threads, and jumping straight to /chat with context

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Clock,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import {
  addReply,
  createDiscussion,
  getArticles,
  getDiscussions,
} from "../../services/mockApi";
import type { CulturalArticle, DiscussionThread } from "../../types/capsule";
import { useCardSpotlight } from "../../../hooks/useMotionPrimitives";
import { NewThreadModal } from "./NewThreadModal";
import "./DiscussionsPage.css";

export function DiscussionsPage() {
  const navigate = useNavigate();
  const handleSpotlight = useCardSpotlight();

  const [threads, setThreads] = useState<DiscussionThread[]>([]);
  const [articles, setArticles] = useState<CulturalArticle[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<string>("");
  const [articleFilter, setArticleFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showNewModal, setShowNewModal] = useState<boolean>(false);

  const [replyAuthor, setReplyAuthor] = useState<string>("");
  const [replyBody, setReplyBody] = useState<string>("");
  const [isReplying, setIsReplying] = useState<boolean>(false);

  useEffect(() => {
    Promise.all([getDiscussions(), getArticles()]).then(
      ([discussionData, articleData]) => {
        setThreads(discussionData);
        setArticles(articleData);
        if (discussionData.length > 0) {
          setSelectedThreadId(discussionData[0].id);
        }
        setIsLoading(false);
      }
    );
  }, []);

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((thread) => {
      const matchesArticle =
        articleFilter === "All" || thread.articleId === articleFilter;
      const matchesQuery =
        !q ||
        thread.title.toLowerCase().includes(q) ||
        thread.body.toLowerCase().includes(q) ||
        thread.articleTitle.toLowerCase().includes(q) ||
        thread.authorName.toLowerCase().includes(q);
      return matchesArticle && matchesQuery;
    });
  }, [threads, articleFilter, searchQuery]);

  const activeThread =
    filteredThreads.find((t) => t.id === selectedThreadId) ||
    filteredThreads[0] ||
    null;

  async function handleCreateThread(payload: {
    articleId: string;
    articleTitle: string;
    authorName: string;
    title: string;
    body: string;
  }) {
    const created = await createDiscussion(payload);
    setThreads((prev) => [created, ...prev]);
    setSelectedThreadId(created.id);
    setArticleFilter("All");
    setSearchQuery("");
  }

  async function handleReplySubmit(e: FormEvent) {
    e.preventDefault();
    if (!activeThread || !replyBody.trim() || isReplying) return;

    setIsReplying(true);
    try {
      const newReply = await addReply(activeThread.id, {
        authorName: replyAuthor,
        body: replyBody,
      });

      setThreads((prev) =>
        prev.map((thread) =>
          thread.id === activeThread.id
            ? {
                ...thread,
                repliesCount: thread.repliesCount + 1,
                replies: [...thread.replies, newReply],
              }
            : thread
        )
      );
      setReplyBody("");
    } finally {
      setIsReplying(false);
    }
  }

  function handleAskCapsule(thread: DiscussionThread) {
    navigate("/chat", {
      state: {
        initialPrompt: `What does the archive say about "${thread.articleTitle}" regarding: ${thread.title}?`,
      },
    });
  }

  return (
    <main className="discussions-page">
      <header className="discussions-header">
        <div>
          <h1>Community Discussions</h1>
          <p>
            Verify oral histories, compare regional variations across counties,
            and collaborate with cultural contributors to strengthen the archive.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowNewModal(true)}
          disabled={articles.length === 0}
        >
          <Plus size={16} />
          Start Discussion
        </button>
      </header>

      <section className="discussions-toolbar" aria-label="Discussion filters">
        <div className="disc-search-box">
          <Search size={16} className="disc-search-icon" />
          <input
            type="search"
            className="disc-search-input"
            placeholder="Search topics, regional nuances, or contributors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className="disc-select"
          aria-label="Filter by archive record"
          value={articleFilter}
          onChange={(e) => setArticleFilter(e.target.value)}
        >
          <option value="All">All Archive Records</option>
          {articles.map((article) => (
            <option key={article.id} value={article.id}>
              {article.title}
            </option>
          ))}
        </select>
      </section>

      {isLoading ? (
        <div className="disc-empty">
          <MessageSquare size={24} />
          <p>Loading community discussions...</p>
        </div>
      ) : filteredThreads.length === 0 ? (
        <div className="disc-empty">
          <MessageSquare size={26} />
          <h3>No discussions match your filter</h3>
          <p>
            Start a new thread to share regional knowledge or clarify details on
            an archive entry.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowNewModal(true)}
          >
            <Plus size={16} />
            Start Discussion
          </button>
        </div>
      ) : (
        <div className="discussions-grid">
          {/* Left Column: Thread List */}
          <aside className="thread-list" aria-label="Discussion threads">
            {filteredThreads.map((thread) => {
              const isSelected = activeThread?.id === thread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  className={`thread-card spotlight-card ${
                    isSelected ? "active" : ""
                  }`}
                  onMouseMove={handleSpotlight}
                  onClick={() => setSelectedThreadId(thread.id)}
                >
                  <span className="thread-card-article">
                    <BookOpen size={13} />
                    {thread.articleTitle}
                  </span>
                  <span className="thread-card-title">{thread.title}</span>
                  <p className="thread-card-excerpt">{thread.body}</p>
                  <div className="thread-card-meta">
                    <span className="meta-inline">
                      <User size={12} />
                      {thread.authorName}
                    </span>
                    <span className="meta-inline">
                      <MessageSquare size={12} />
                      {thread.repliesCount}{" "}
                      {thread.repliesCount === 1 ? "reply" : "replies"}
                    </span>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Right Column: Active Thread Detail & Replies */}
          {activeThread && (
            <section className="thread-detail" aria-label="Selected discussion">
              <div className="thread-detail-top">
                <div className="thread-linked-bar">
                  <span className="thread-linked-info">
                    <BookOpen size={15} color="var(--color-primary)" />
                    {activeThread.articleTitle}
                  </span>
                  <button
                    type="button"
                    className="disc-btn-outline"
                    onClick={() => handleAskCapsule(activeThread)}
                  >
                    <Sparkles size={14} />
                    Ask Capsule
                  </button>
                </div>

                <h2 className="thread-detail-title">{activeThread.title}</h2>

                <div className="author-row">
                  <span className="author-name">{activeThread.authorName}</span>
                  <span className={`role-pill ${activeThread.authorRole}`}>
                    {(activeThread.authorRole === "contributor" ||
                      activeThread.authorRole === "admin") && (
                      <ShieldCheck size={12} />
                    )}
                    {activeThread.authorRole}
                  </span>
                  <span className="meta-inline">
                    <Clock size={12} />
                    {activeThread.createdAt}
                  </span>
                </div>

                <p className="thread-body">{activeThread.body}</p>
              </div>

              <div className="replies-section">
                <h3 className="replies-heading">
                  Community Replies ({activeThread.replies.length})
                </h3>

                {activeThread.replies.length === 0 ? (
                  <p
                    style={{
                      color: "var(--color-text-muted)",
                      fontSize: "0.9rem",
                    }}
                  >
                    No replies yet. Be the first to contribute regional insight.
                  </p>
                ) : (
                  <div className="reply-list">
                    {activeThread.replies.map((reply) => (
                      <article key={reply.id} className="reply-card">
                        <div className="author-row">
                          <span className="author-name">{reply.authorName}</span>
                          <span className={`role-pill ${reply.authorRole}`}>
                            {(reply.authorRole === "contributor" ||
                              reply.authorRole === "admin") && (
                              <ShieldCheck size={12} />
                            )}
                            {reply.authorRole}
                          </span>
                          <span className="meta-inline">
                            <Clock size={12} />
                            {reply.createdAt}
                          </span>
                        </div>
                        <p className="reply-body">{reply.body}</p>
                      </article>
                    ))}
                  </div>
                )}

                <form className="reply-form" onSubmit={handleReplySubmit}>
                  <textarea
                    className="disc-textarea"
                    placeholder="Add a reply, regional perspective, or source reference..."
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    required
                  />
                  <div className="reply-form-footer">
                    <input
                      type="text"
                      className="disc-input reply-form-name"
                      placeholder="Your name (optional)"
                      value={replyAuthor}
                      onChange={(e) => setReplyAuthor(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isReplying || !replyBody.trim()}
                    >
                      <Send size={15} />
                      {isReplying ? "Posting..." : "Post Reply"}
                    </button>
                  </div>
                </form>
              </div>
            </section>
          )}
        </div>
      )}

      {showNewModal && (
        <NewThreadModal
          articles={articles}
          onClose={() => setShowNewModal(false)}
          onCreate={handleCreateThread}
        />
      )}
    </main>
  );
}