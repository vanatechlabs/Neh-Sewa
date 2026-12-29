import { useCallback, useEffect, useState } from "react";
import type { JSONContent } from "@tiptap/react";
import { ExternalLink, ImageIcon, Newspaper, Pencil, Plus, Trash2 } from "lucide-react";
import { api, day, fileUrl, lastSeen, message, website } from "./api";

export interface Version {
  title: string;
  excerpt: string;
  body: JSONContent | null;
}
export interface Article {
  slug: string;
  date: string;
  category: string;
  cover: string;
  en: Version;
  hi: Version;
}
export interface SavedArticle {
  id: string;
  published: boolean;
  updatedAt: string;
  data: Article;
}
export const categories: Record<string, string> = { guide: "Guide", story: "Story", update: "Update", news: "News" };

export function BlogPage() {
  const [posts, setPosts] = useState(lastSeen.posts as SavedArticle[] | undefined);
  const [error, setError] = useState("");
  const load = useCallback(
    () =>
      api<SavedArticle[]>("/content/blog").then(
        (rows) => {
          lastSeen.posts = rows;
          setPosts(rows);
          setError("");
        },
        (err) => setError(message(err)),
      ),
    [],
  );
  useEffect(() => void load(), [load]);

  const remove = async (post: SavedArticle) => {
    const where = post.published ? "It will also disappear from the website. " : "";
    if (!confirm(`Delete "${post.data.en.title || post.data.hi.title}"? ${where}This cannot be undone.`)) return;
    try {
      await api(`/content/blog/${post.id}`, "DELETE");
      await load();
    } catch (err) {
      setError(message(err));
    }
  };
  const write = (
    <a className="button primary" href="#/blog/new">
      <Plus size={18} aria-hidden="true" /> Write article
    </a>
  );

  return (
    <>
      <header className="title">
        <div>
          <h1>Blog</h1>
          <p className="hint">Articles on the website. A draft stays here until you publish it.</p>
        </div>
        {write}
      </header>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {posts?.length === 0 && (
        <div className="empty">
          <Newspaper size={44} strokeWidth={1.4} aria-hidden="true" />
          <h2>No articles yet</h2>
          <p>Write about a drive, share a tip, or tell someone&apos;s story.</p>
          {write}
        </div>
      )}
      <div className="posts">
        {posts?.map((post) => {
          const { data: d } = post;
          const written = [d.en.title && "English", d.hi.title && "Hindi"].filter(Boolean).join(" + ");
          return (
            <article key={post.id} className="card post">
              <a href={`#/blog/${post.id}`} className="cover" tabIndex={-1} aria-hidden="true">
                {d.cover ? <img src={fileUrl(d.cover)} alt="" loading="lazy" /> : <ImageIcon size={30} />}
              </a>
              <div>
                <p className="hint">
                  <span className="badge" data-status={post.published ? "verified" : "draft"}>
                    {post.published ? "On the website" : "Draft"}
                  </span>
                  {categories[d.category]} · {day(d.date)} · {written}
                </p>
                <h2>
                  <a href={`#/blog/${post.id}`}>{d.en.title || d.hi.title}</a>
                </h2>
                <p className="excerpt">{d.en.excerpt || d.hi.excerpt}</p>
                <div className="actions">
                  <a className="button small" href={`#/blog/${post.id}`}>
                    <Pencil size={15} aria-hidden="true" /> Edit
                  </a>
                  {post.published && (
                    <a
                      className="button small"
                      href={`${website}/en/blog/${d.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={15} aria-hidden="true" /> View
                    </a>
                  )}
                  <button className="button small danger" onClick={() => remove(post)}>
                    <Trash2 size={15} aria-hidden="true" /> Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
