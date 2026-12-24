// frontend/src/pages/blogs/blogs.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { publicApiClient, isCancel } from "../../config/axios";
import useFeatureHeader from "../../hooks/useFeatureHeader";
import "./blogs.css";

const FEATURE_HEADER = {
  backgroundImage: "/images/heroes/blogs-hero.jpg",
  title: "Blogs",
  subtitle: "Explore articles, devotions and many more written to encourage your walk in faith"
};

const PAGE_SIZE = 6;

function stripHtml(html) {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function Blogs() {
  useFeatureHeader(FEATURE_HEADER);
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();

    const fetchBlogs = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await publicApiClient.get("/public/blogs", { signal: controller.signal });
        const sorted = [...res.data].sort(
          (a, b) => new Date(b.assignedDate || b.createdAt || 0) - new Date(a.assignedDate || a.createdAt || 0)
        );
        setBlogs(sorted);
      } catch (err) {
        if (!isCancel(err)) setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
    return () => controller.abort();
  }, []);

  const categories = useMemo(() => {
    const unique = new Set(blogs.map((b) => b.category).filter(Boolean));
    return ["All", ...unique];
  }, [blogs]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return blogs.filter((blog) => {
      const matchesCategory = activeCategory === "All" || blog.category === activeCategory;
      const matchesQuery = !term || blog.title?.toLowerCase().includes(term) || stripHtml(blog.content).toLowerCase().includes(term);
      return matchesCategory && matchesQuery;
    });
  }, [blogs, query, activeCategory]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <section className="blogs-page feature-page">
      {loading && <p className="blogs-empty">Loading blogs...</p>}
      {error && <p className="blogs-empty">Could not load blogs.</p>}

      <label className="blogs-search">
        <Search size={17} aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Search blogs..."
          aria-label="Search blogs"
        />
      </label>

      <div className="blogs-category-chips">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`blogs-chip ${activeCategory === cat ? "active" : ""}`}
            onClick={() => {
              setActiveCategory(cat);
              setPage(1);
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="blogs-grid">
        {pageItems.map((blog) => (
          <article key={blog.id} className="blogs-card" onClick={() => navigate(`/blogs/${blog.id}`)}>
            <div className="blogs-card-image" style={blog.imageUrl ? { backgroundImage: `url(${blog.imageUrl})` } : undefined} />
            <div className="blogs-card-body">
              <div className="blogs-meta-row">
                {blog.category && <span className="blogs-badge">{blog.category}</span>}
                <span>{formatDate(blog.assignedDate || blog.createdAt)}</span>
              </div>
              <h3>{blog.title}</h3>
              <p>{stripHtml(blog.content).slice(0, 110)}…</p>
              <div className="blogs-card-footer">
                {blog.author && <span>By {blog.author}</span>}
                <span className="blogs-card-arrow">→</span>
              </div>
            </div>
          </article>
        ))}
        {!loading && pageItems.length === 0 && <p className="blogs-empty">No blogs match your search.</p>}
      </div>

      {totalPages > 1 && (
        <div className="blogs-pagination">
          <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            ‹
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" className={page === n ? "active" : ""} onClick={() => setPage(n)}>
              {n}
            </button>
          ))}
          <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
            ›
          </button>
        </div>
      )}
    </section>
  );
}
