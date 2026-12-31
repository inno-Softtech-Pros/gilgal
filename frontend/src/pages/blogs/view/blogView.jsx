// frontend/src/pages/blogs/view/blogView.jsx
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DOMPurify from "dompurify";
import { ArrowLeft, Share2 } from "lucide-react";
import { publicApiClient, isCancel } from "../../../config/axios";
import "./blogView.css";

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB").split("/").join("-");
}

export default function BlogView() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchBlog = async () => {
      setLoading(true);
      setError(null);
      setNotFound(false);
      try {
        const res = await publicApiClient.get(`/public/blogs/${id}`, { signal: controller.signal });
        setBlog(res.data);
      } catch (err) {
        if (isCancel(err)) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
    return () => controller.abort();
  }, [id]);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: blog?.title, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Share cancelled or unsupported — no action needed
    }
  };

  const sanitizedContent = blog?.content ? DOMPurify.sanitize(blog.content) : "";

  return (
    <section className="blog-view-page feature-page">
      <div className="blog-view-top">
        <button type="button" className="blog-view-back" onClick={() => navigate("/blogs")}>
          <ArrowLeft size={16} /> Back to All Blogs
        </button>
        {blog && (
          <button type="button" className="blog-view-share" onClick={handleShare} aria-label="Share">
            <Share2 size={16} />
          </button>
        )}
      </div>

      {loading && <p className="blogs-empty">Loading blog...</p>}
      {notFound && <p className="blogs-empty">This blog could not be found.</p>}
      {error && <p className="blogs-empty">Could not load this blog.</p>}
      {copied && <p className="blog-view-copied">Link copied to clipboard.</p>}

      {blog && !loading && (
        <>
          <header className="blog-view-header">
            <div className="blog-view-meta">
              {blog.category && <span className="blogs-badge">{blog.category}</span>}
              <span>{formatDate(blog.assignedDate || blog.createdAt)}</span>
            </div>
            <h1>{blog.title}</h1>
            {blog.author && <p className="blog-view-author">By {blog.author}</p>}
            {blog.imageUrl && <img className="blog-view-image" src={blog.imageUrl} alt={blog.title} />}
          </header>

          <div className="blog-view-content" dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
        </>
      )}
    </section>
  );
}
