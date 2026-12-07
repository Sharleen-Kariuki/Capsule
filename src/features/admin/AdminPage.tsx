import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  Flag,
  Info,
  Layers,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  CATEGORIES,
  TRIBES,
  addCategory,
  addTribe,
  createArticle,
  deleteArticle,
  getArticles,
  getDiscussions,
  getFeedbackReports,
  toggleReportStatus,
  updateArticle,
} from "../../services/mockApi";
import type { CulturalArticle, FeedbackReport } from "../../types/capsule";
import { useAuth } from "../auth/AuthContext";
import { ArticleFormModal } from "./ArticleFormModal";
import "./AdminPage.css";

type AdminTab = "records" | "reports" | "taxonomy";

const REPORT_LABELS: Record<FeedbackReport["category"], string> = {
  inaccuracy: "Inaccuracy",
  missing_context: "Missing Context",
  regional_variation: "Regional Variation",
};

export function AdminPage() {
  const { role } = useAuth();
  const isFullAdmin = role === "admin";

  const [activeTab, setActiveTab] = useState<AdminTab>("records");
  const [articles, setArticles] = useState<CulturalArticle[]>([]);
  const [reports, setReports] = useState<FeedbackReport[]>([]);
  const [discussionCount, setDiscussionCount] = useState<number>(0);
  const [tribes, setTribes] = useState<string[]>([...TRIBES]);
  const [categories, setCategories] = useState<string[]>([...CATEGORIES]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [tribeFilter, setTribeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Modal state
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingArticle, setEditingArticle] = useState<CulturalArticle | null>(
    null
  );

  // Taxonomy inputs
  const [newTribe, setNewTribe] = useState<string>("");
  const [newCategory, setNewCategory] = useState<string>("");

  useEffect(() => {
    Promise.all([getArticles(), getFeedbackReports(), getDiscussions()]).then(
      ([articleData, reportData, discussionData]) => {
        setArticles(articleData);
        setReports(reportData);
        setDiscussionCount(discussionData.length);
        setIsLoading(false);
      }
    );
  }, []);

  const verifiedCount = useMemo(
    () => articles.filter((a) => a.verified).length,
    [articles]
  );

  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status === "open").length,
    [reports]
  );

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesTribe =
        tribeFilter === "All" || article.tribe === tribeFilter;
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "verified" && article.verified) ||
        (statusFilter === "pending" && !article.verified);
      const matchesQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q);
      return matchesTribe && matchesStatus && matchesQuery;
    });
  }, [articles, searchQuery, tribeFilter, statusFilter]);

  function openNewModal() {
    setEditingArticle(null);
    setModalOpen(true);
  }

  function openEditModal(article: CulturalArticle) {
    setEditingArticle(article);
    setModalOpen(true);
  }

  async function handleSaveArticle(
    payload: Omit<CulturalArticle, "id" | "updatedAt">,
    existingId?: string
  ) {
    const safePayload = {
      ...payload,
      verified: isFullAdmin ? payload.verified : false,
    };

    if (existingId) {
      const updated = await updateArticle(existingId, safePayload);
      if (updated) {
        setArticles((prev) =>
          prev.map((a) => (a.id === existingId ? updated : a))
        );
      }
    } else {
      const created = await createArticle(safePayload);
      setArticles((prev) => [created, ...prev]);
    }
  }

  async function handleToggleVerified(article: CulturalArticle) {
    if (!isFullAdmin) return;
    const updated = await updateArticle(article.id, {
      verified: !article.verified,
    });
    if (updated) {
      setArticles((prev) =>
        prev.map((a) => (a.id === article.id ? updated : a))
      );
    }
  }

  async function handleDeleteArticle(article: CulturalArticle) {
    if (!isFullAdmin) return;
    const confirmed = window.confirm(
      `Delete "${article.title}" from the cultural archive?`
    );
    if (!confirmed) return;
    await deleteArticle(article.id);
    setArticles((prev) => prev.filter((a) => a.id !== article.id));
  }

  async function handleToggleReport(id: string) {
    const updated = await toggleReportStatus(id);
    if (updated) {
      setReports((prev) => prev.map((r) => (r.id === id ? updated : r)));
    }
  }

  function handleAddTribe(e: FormEvent) {
    e.preventDefault();
    if (!isFullAdmin || !newTribe.trim()) return;
    setTribes(addTribe(newTribe));
    setNewTribe("");
  }

  function handleAddCategory(e: FormEvent) {
    e.preventDefault();
    if (!isFullAdmin || !newCategory.trim()) return;
    setCategories(addCategory(newCategory));
    setNewCategory("");
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>
            Publish and verify cultural archive entries, review accuracy reports
            from the community, and maintain tribes and thematic categories.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={openNewModal}
        >
          <Plus size={16} />
          {isFullAdmin ? "New Cultural Record" : "Submit Draft Record"}
        </button>
      </header>

      {!isFullAdmin && (
        <div className="admin-role-banner" role="status">
          <Info size={16} color="var(--color-primary)" />
          <span>
            Signed in as <strong>Contributor</strong>. You can submit draft
            records, edit content, and triage feedback reports. Record
            verification, deletion, and taxonomy updates require an{" "}
            <strong>Administrator</strong> account.
          </span>
        </div>
      )}

      {/* KPI Cards */}
      <section className="admin-kpi-grid" aria-label="Archive metrics">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon">
            <FileText size={20} />
          </div>
          <div className="admin-kpi-meta">
            <span className="admin-kpi-value">{articles.length}</span>
            <span className="admin-kpi-label">Archive Records</span>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-icon">
            <ShieldCheck size={20} />
          </div>
          <div className="admin-kpi-meta">
            <span className="admin-kpi-value">
              {verifiedCount}/{articles.length}
            </span>
            <span className="admin-kpi-label">Verified Entries</span>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-icon">
            <Flag size={20} />
          </div>
          <div className="admin-kpi-meta">
            <span className="admin-kpi-value">{openReportsCount}</span>
            <span className="admin-kpi-label">Open Reports</span>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-icon">
            <MessageSquare size={20} />
          </div>
          <div className="admin-kpi-meta">
            <span className="admin-kpi-value">{discussionCount}</span>
            <span className="admin-kpi-label">Active Discussions</span>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <nav className="admin-tabs" aria-label="Admin sections">
        <button
          type="button"
          className={`admin-tab ${activeTab === "records" ? "active" : ""}`}
          onClick={() => setActiveTab("records")}
        >
          <FileText size={16} />
          Archive Records
          <span className="admin-tab-count">{articles.length}</span>
        </button>

        <button
          type="button"
          className={`admin-tab ${activeTab === "reports" ? "active" : ""}`}
          onClick={() => setActiveTab("reports")}
        >
          <Flag size={16} />
          Feedback Reports
          <span className="admin-tab-count">{openReportsCount}</span>
        </button>

        <button
          type="button"
          className={`admin-tab ${activeTab === "taxonomy" ? "active" : ""}`}
          onClick={() => setActiveTab("taxonomy")}
        >
          <Layers size={16} />
          Tribes &amp; Categories
        </button>
      </nav>

      {/* Tab 1: Archive Records */}
      {activeTab === "records" && (
        <>
          <section className="admin-toolbar" aria-label="Filter archive records">
            <div className="admin-search-box">
              <Search size={16} className="admin-search-icon" />
              <input
                type="search"
                className="admin-search-input"
                placeholder="Search records by title, summary, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="admin-select"
              aria-label="Filter by community"
              value={tribeFilter}
              onChange={(e) => setTribeFilter(e.target.value)}
            >
              <option value="All">All Communities</option>
              {tribes.map((tribe) => (
                <option key={tribe} value={tribe}>
                  {tribe}
                </option>
              ))}
            </select>

            <select
              className="admin-select"
              aria-label="Filter by verification status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending Review</option>
            </select>
          </section>

          <section className="admin-table-wrap">
            {isLoading ? (
              <div className="admin-empty">Loading cultural records...</div>
            ) : filteredArticles.length === 0 ? (
              <div className="admin-empty">
                No records match the current filters.
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Record</th>
                    <th>Community</th>
                    <th>Category</th>
                    <th>Verification</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredArticles.map((article) => (
                    <tr key={article.id}>
                      <td>
                        <div className="admin-record-title">{article.title}</div>
                        <div className="admin-record-sub">{article.summary}</div>
                      </td>
                      <td>
                        <span className="badge">{article.tribe}</span>
                      </td>
                      <td>
                        <span className="badge badge-accent">
                          {article.category}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`status-btn ${
                            article.verified ? "verified" : ""
                          }`}
                          onClick={() => handleToggleVerified(article)}
                          disabled={!isFullAdmin}
                          title={
                            isFullAdmin
                              ? "Click to toggle verification status"
                              : "Only administrators can verify records"
                          }
                        >
                          {article.verified ? (
                            <>
                              <CheckCircle2 size={13} />
                              Verified
                            </>
                          ) : (
                            <>
                              <Clock size={13} />
                              Pending
                            </>
                          )}
                        </button>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-icon-btn"
                            onClick={() => openEditModal(article)}
                            aria-label={`Edit ${article.title}`}
                            title="Edit record"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            className="admin-icon-btn danger"
                            onClick={() => handleDeleteArticle(article)}
                            disabled={!isFullAdmin}
                            aria-label={`Delete ${article.title}`}
                            title={
                              isFullAdmin
                                ? "Delete record"
                                : "Only administrators can delete records"
                            }
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}

      {/* Tab 2: Feedback Reports */}
      {activeTab === "reports" && (
        <section className="reports-list" aria-label="User feedback reports">
          {reports.length === 0 ? (
            <div className="admin-empty">No feedback reports submitted yet.</div>
          ) : (
            reports.map((report) => (
              <article
                key={report.id}
                className={`report-card ${
                  report.status === "resolved" ? "resolved" : ""
                }`}
              >
                <div className="report-body">
                  <div className="report-top">
                    <span className="badge badge-accent">
                      {REPORT_LABELS[report.category]}
                    </span>
                    <span className="badge">
                      {report.status === "open" ? "Open" : "Resolved"}
                    </span>
                    <span className="report-target">{report.targetTitle}</span>
                  </div>
                  <p className="report-message">{report.message}</p>
                  <span className="report-meta">
                    Reported by {report.reportedBy} on {report.createdAt}
                  </span>
                </div>

                <button
                  type="button"
                  className="admin-btn-outline"
                  onClick={() => handleToggleReport(report.id)}
                >
                  <CheckCircle2 size={15} />
                  {report.status === "open" ? "Mark Resolved" : "Reopen"}
                </button>
              </article>
            ))
          )}
        </section>
      )}

      {/* Tab 3: Taxonomy */}
      {activeTab === "taxonomy" && (
        <section className="taxonomy-grid" aria-label="Taxonomy management">
          <div className="taxonomy-panel">
            <h2>Communities ({tribes.length})</h2>
            <form className="taxonomy-form" onSubmit={handleAddTribe}>
              <input
                type="text"
                className="admin-input"
                placeholder={
                  isFullAdmin
                    ? "Add community (e.g. Meru, Embu)..."
                    : "Admin privileges required to add communities"
                }
                value={newTribe}
                onChange={(e) => setNewTribe(e.target.value)}
                disabled={!isFullAdmin}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!isFullAdmin || !newTribe.trim()}
              >
                <Plus size={15} />
                Add
              </button>
            </form>
            <div className="taxonomy-list">
              {tribes.map((tribe) => {
                const count = articles.filter((a) => a.tribe === tribe).length;
                return (
                  <span key={tribe} className="taxonomy-pill">
                    {tribe}
                    <span className="taxonomy-pill-count">({count})</span>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="taxonomy-panel">
            <h2>Cultural Categories ({categories.length})</h2>
            <form className="taxonomy-form" onSubmit={handleAddCategory}>
              <input
                type="text"
                className="admin-input"
                placeholder={
                  isFullAdmin
                    ? "Add theme (e.g. Agriculture, Proverbs)..."
                    : "Admin privileges required to add categories"
                }
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                disabled={!isFullAdmin}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!isFullAdmin || !newCategory.trim()}
              >
                <Plus size={15} />
                Add
              </button>
            </form>
            <div className="taxonomy-list">
              {categories.map((category) => {
                const count = articles.filter(
                  (a) => a.category === category
                ).length;
                return (
                  <span key={category} className="taxonomy-pill">
                    {category}
                    <span className="taxonomy-pill-count">({count})</span>
                  </span>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {modalOpen && (
        <ArticleFormModal
          initialArticle={editingArticle}
          tribes={tribes}
          categories={categories}
          canVerify={isFullAdmin}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveArticle}
        />
      )}
    </main>
  );
}