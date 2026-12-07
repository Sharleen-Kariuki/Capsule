// Opens the full cultural record with verification status, external source link,a jump link to community discussions and the Ask Capsule abput this handoff to /chat

import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react";
import type { CulturalArticle } from "../../types/capsule";

interface ArticleModalProps {
  article: CulturalArticle;
  onClose: () => void;
  onAskCapsule: (article: CulturalArticle) => void;
}

export function ArticleModal({
  article,
  onClose,
  onAskCapsule,
}: ArticleModalProps) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-article-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="article-card-top">
            <div className="article-badges">
              <span className="badge">{article.tribe}</span>
              <span className="badge badge-accent">{article.category}</span>
              {article.verified && (
                <span className="verified-tag">
                  <CheckCircle2 size={14} />
                  Verified Record
                </span>
              )}
            </div>
            <h2 id="modal-article-title" className="article-title">
              {article.title}
            </h2>
            <span className="article-date">
              Last updated: {article.updatedAt}
            </span>
          </div>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close record"
          >
            <X size={18} />
          </button>
        </div>

        <p className="article-summary">{article.summary}</p>
        <div className="modal-body">{article.content}</div>

        <div className="modal-footer">
          <div className="modal-links">
            <Link to="/discussions" className="modal-link">
              <MessageCircle size={15} />
              Community Discussion
            </Link>
            {article.sourceUrl && (
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="modal-link"
              >
                Original Source <ExternalLink size={14} />
              </a>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onAskCapsule(article)}
          >
            <Sparkles size={15} />
            Ask Capsule about this
          </button>
        </div>
      </div>
    </div>
  );
}