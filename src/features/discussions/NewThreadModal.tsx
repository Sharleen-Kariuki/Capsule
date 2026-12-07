// Lets users anchor a new community discussion directly to an existing cultural record.
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { X } from "lucide-react";
import type { CulturalArticle } from "../../types/capsule";

interface NewThreadModalProps {
  articles: CulturalArticle[];
  onClose: () => void;
  onCreate: (payload: {
    articleId: string;
    articleTitle: string;
    authorName: string;
    title: string;
    body: string;
  }) => Promise<void>;
}

export function NewThreadModal({
  articles,
  onClose,
  onCreate,
}: NewThreadModalProps) {
  const [articleId, setArticleId] = useState<string>(articles[0]?.id || "");
  const [authorName, setAuthorName] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [body, setBody] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim() || !articleId || submitting) return;

    const selected = articles.find((a) => a.id === articleId);
    if (!selected) return;

    setSubmitting(true);
    try {
      await onCreate({
        articleId: selected.id,
        articleTitle: selected.title,
        authorName,
        title,
        body,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="disc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-thread-heading"
      onClick={onClose}
    >
      <div className="disc-modal" onClick={(e) => e.stopPropagation()}>
        <div className="disc-modal-header">
          <h2 id="new-thread-heading">Start a Cultural Discussion</h2>
          <button
            type="button"
            className="disc-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="reply-form" style={{ borderTop: "none", paddingTop: 0 }}>
          <div className="disc-field">
            <label htmlFor="thread-article">Related Archive Record</label>
            <select
              id="thread-article"
              className="disc-select"
              value={articleId}
              onChange={(e) => setArticleId(e.target.value)}
              required
            >
              {articles.map((article) => (
                <option key={article.id} value={article.id}>
                  [{article.tribe}] {article.title}
                </option>
              ))}
            </select>
          </div>

          <div className="disc-field">
            <label htmlFor="thread-author">Your Name</label>
            <input
              id="thread-author"
              type="text"
              className="disc-input"
              placeholder="e.g. Njoroge K. (optional)"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
            />
          </div>

          <div className="disc-field">
            <label htmlFor="thread-title">Discussion Topic</label>
            <input
              id="thread-title"
              type="text"
              className="disc-input"
              placeholder="e.g. Variations in elders' blessings across counties"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="disc-field">
            <label htmlFor="thread-body">Details or Question</label>
            <textarea
              id="thread-body"
              className="disc-textarea"
              placeholder="Share oral history context, regional nuances, or a question for contributors..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </div>

          <div className="disc-modal-actions">
            <button
              type="button"
              className="disc-btn-outline"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !title.trim() || !body.trim()}
            >
              {submitting ? "Posting..." : "Post Discussion"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}