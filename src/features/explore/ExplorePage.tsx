import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  Search,
  Sparkles,
} from "lucide-react";
import { CATEGORIES, TRIBES, getArticles } from "../../services/mockApi";
import type { CulturalArticle } from "../../types/capsule";
import { useCardSpotlight } from "../../../hooks/useMotionPrimitives";
import { ScrollReveal } from "../../components/effects/ScrollReveal";
import { ArticleModal } from "./ArticleModal";
import "./ExplorePage.css";

export function ExplorePage() {
  const navigate = useNavigate();
  const handleSpotlight = useCardSpotlight();

  const [articles, setArticles] = useState<CulturalArticle[]>([]);
  const [selectedTribe, setSelectedTribe] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeArticle, setActiveArticle] = useState<CulturalArticle | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    getArticles(selectedTribe, selectedCategory).then((data) => {
      if (!cancelled) {
        setArticles(data);
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [selectedTribe, selectedCategory]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return articles;

    return articles.filter(
      (article) =>
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.content.toLowerCase().includes(q) ||
        article.tribe.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q)
    );
  }, [articles, searchQuery]);

  const hasActiveFilters =
    selectedTribe !== "All" ||
    selectedCategory !== "All" ||
    searchQuery.trim().length > 0;

  function resetFilters() {
    setSelectedTribe("All");
    setSelectedCategory("All");
    setSearchQuery("");
  }

  function handleAskCapsule(article: CulturalArticle) {
    navigate("/chat", {
      state: {
        initialPrompt: `Tell me more about "${article.title}" in ${article.tribe} culture.`,
      },
    });
  }

  return (
    <main className="explore-page">
      <header className="explore-header">
        <h1>Cultural Knowledge Archive</h1>
        <p>
          Browse verified indigenous records by community and cultural theme.
          Open any entry to inspect its sources or jump straight into a guided
          Capsule conversation.
        </p>
      </header>

      <section className="explore-toolbar" aria-label="Archive filters">
        <div className="explore-controls">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="search"
              className="search-input"
              placeholder="Search customs, ceremonies, terms (e.g. Rũracio, Irua)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            aria-label="Filter by community"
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

        <div className="category-chips" role="group" aria-label="Categories">
          <button
            type="button"
            className={`category-chip ${
              selectedCategory === "All" ? "active" : ""
            }`}
            onClick={() => setSelectedCategory("All")}
          >
            All Categories
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`category-chip ${
                selectedCategory === category ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <div className="results-meta">
        <span>
          {isLoading
            ? "Loading cultural records..."
            : `Showing ${filteredArticles.length} ${
                filteredArticles.length === 1 ? "record" : "records"
              }`}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            className="clear-filters-btn"
            onClick={resetFilters}
          >
            Reset filters
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="explore-state">
          <BookOpen size={24} />
          <p>Fetching archive entries...</p>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="explore-state">
          <BookOpen size={26} />
          <h3>No matching cultural records</h3>
          <p>
            No entries match your current filter selection yet. Try another
            community or reset your filters.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={resetFilters}
          >
            Show All Records
          </button>
        </div>
      ) : (
        <ScrollReveal variant="stagger" className="article-grid">
          {filteredArticles.map((article, idx) => (
            <article
              key={article.id}
              className="article-card spotlight-card"
              onMouseMove={handleSpotlight}
              style={{ "--stagger-index": idx } as CSSProperties}
            >
              <div className="article-card-top">
                <div className="article-badges">
                  <span className="badge">{article.tribe}</span>
                  <span className="badge badge-accent">{article.category}</span>
                  {article.verified && (
                    <span className="verified-tag" title="Community verified">
                      <CheckCircle2 size={14} />
                      Verified
                    </span>
                  )}
                </div>

                <h2 className="article-title">{article.title}</h2>
                <p className="article-summary">{article.summary}</p>
              </div>

              <div className="article-card-footer">
                <span className="article-date">
                  Updated {article.updatedAt}
                </span>
                <div className="article-actions">
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setActiveArticle(article)}
                  >
                    <BookOpen size={15} />
                    Read Record
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleAskCapsule(article)}
                  >
                    <Sparkles size={15} />
                    Ask Capsule
                  </button>
                </div>
              </div>
            </article>
          ))}
        </ScrollReveal>
      )}

      {activeArticle && (
        <ArticleModal
          article={activeArticle}
          onClose={() => setActiveArticle(null)}
          onAskCapsule={handleAskCapsule}
        />
      )}
    </main>
  );
}