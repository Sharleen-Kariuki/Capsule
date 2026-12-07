import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { X } from "lucide-react";
import type { CulturalArticle } from "../../types/capsule";

interface ArticleFormModalProps {
  initialArticle: CulturalArticle | null;
  tribes: string[];
  categories: string[];
  canVerify: boolean;
  onClose: () => void;
  onSave: (
    payload: Omit<CulturalArticle, "id" | "updatedAt">,
    existingId?: string
  ) => Promise<void>;
}

export function ArticleFormModal({
  initialArticle,
  tribes,
  categories,
  canVerify,
  onClose,
  onSave,
}: ArticleFormModalProps) {
  const [title, setTitle] = useState<string>(initialArticle?.title ?? "");
  const [tribe, setTribe] = useState<string>(
    initialArticle?.tribe ?? tribes[0] ?? ""
  );
  const [category, setCategory] = useState<string>(
    initialArticle?.category ?? categories[0] ?? ""
  );
  const [summary, setSummary] = useState<string>(initialArticle?.summary ?? "");
  const [content, setContent] = useState<string>(initialArticle?.content ?? "");
  const [sourcesText, setSourcesText] = useState<string>(
    initialArticle?.sources?.join("\n") ?? ""
  );
  const [verified, setVerified] = useState<boolean>(
    canVerify ? (initialArticle?.verified ?? false) : false
  );
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !content.trim() || saving) return;

    const sources = sourcesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          tribe,
          category,
          summary: summary.trim(),
          content: content.trim(),
          sources,
          verified: canVerify ? verified : false,
        },
        initialArticle?.id
      );
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      onClick={onClose}
    >
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h2 id="article-modal-title">
            {initialArticle
              ? "Edit Cultural Record"
              : canVerify
                ? "New Cultural Record"
                : "Submit Cultural Draft"}
          </h2>
          <button
            type="button"
            className="admin-icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="admin-field">
            <label htmlFor="art-title">Title</label>
            <input
              id="art-title"
              type="text"
              className="admin-input"
              placeholder="e.g. Kamba Traditional Homestead Layout"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="admin-form-row">
            <div className="admin-field">
              <label htmlFor="art-tribe">Community</label>
              <select
                id="art-tribe"
                className="admin-select"
                value={tribe}
                onChange={(e) => setTribe(e.target.value)}
                required
              >
                {tribes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="art-category">Category</label>
              <select
                id="art-category"
                className="admin-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="art-summary">Short Summary</label>
            <input
              id="art-summary"
              type="text"
              className="admin-input"
              placeholder="One-sentence overview shown on archive cards..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="art-content">Full Archive Content</label>
            <textarea
              id="art-content"
              className="admin-textarea"
              placeholder="Detailed cultural documentation used for grounded AI retrieval..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="art-sources">Sources (one per line)</label>
            <textarea
              id="art-sources"
              className="admin-textarea"
              style={{ minHeight: "76px" }}
              placeholder="e.g. Kenyatta, J. (1938). Facing Mount Kenya."
              value={sourcesText}
              onChange={(e) => setSourcesText(e.target.value)}
            />
          </div>

          <label className={`admin-checkbox ${!canVerify ? "disabled" : ""}`}>
            <input
              type="checkbox"
              checked={verified}
              disabled={!canVerify}
              onChange={(e) => setVerified(e.target.checked)}
            />
            {canVerify
              ? "Mark as verified by cultural contributors"
              : "Submitted as unverified draft (Administrator approval required)"}
          </label>

          <div className="admin-modal-actions">
            <button
              type="button"
              className="admin-btn-outline"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={
                saving || !title.trim() || !summary.trim() || !content.trim()
              }
            >
              {saving
                ? "Saving..."
                : initialArticle
                  ? "Save Changes"
                  : canVerify
                    ? "Publish Record"
                    : "Submit Draft"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}