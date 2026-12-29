import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, ImagePlus } from "lucide-react";
import { api, ApiError, fileUrl, message, today, website } from "./api";
import { categories, type Article, type SavedArticle, type Version } from "./BlogPage";
import { RichEditor, uploadPhoto } from "./RichEditor";
import { replaceAddress, useUnsaved } from "./unsaved";

const blank = (): Version => ({ title: "", excerpt: "", body: null });
const newArticle = (): Article => ({ slug: "", date: today(), category: "update", cover: "", en: blank(), hi: blank() });
const languages = { en: "English", hi: "हिन्दी" };
type Lang = keyof typeof languages;

export function BlogEditor({ id: openedId }: { id: string }) {
  const isNew = openedId === "new";
  const [id, setId] = useState(isNew ? "" : openedId);
  const [article, setArticle] = useState<Article | undefined>(isNew ? newArticle : undefined);
  const [published, setPublished] = useState(false);
  /** The web address now on the website, which can differ from the one being typed. */
  const [liveSlug, setLiveSlug] = useState("");
  const [lang, setLang] = useState<Lang>("en");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  useUnsaved(dirty);

  useEffect(() => {
    if (isNew) return;
    let current = true;
    api<SavedArticle[]>("/content/blog").then(
      (rows) => {
        if (!current) return;
        const row = rows.find((r) => r.id === openedId);
        if (!row) return setErrors({ form: "This article was not found. It may have been deleted." });
        setArticle(row.data);
        setPublished(row.published);
        setLiveSlug(row.data.slug);
        if (!row.data.en.title && row.data.hi.title) setLang("hi");
      },
      (err) => current && setErrors({ form: message(err) }),
    );
    return () => {
      current = false;
    };
  }, [isNew, openedId]);

  const back = (
    <a className="back" href="#/blog">
      <ArrowLeft size={17} aria-hidden="true" /> All articles
    </a>
  );
  if (!article) {
    return (
      <>
        {back}
        <p className={errors.form ? "error" : "hint"}>{errors.form ?? "Loading…"}</p>
      </>
    );
  }

  // Updates build on the latest state, because a photo upload can finish after more typing.
  const update = (change: (a: Article) => Article) => {
    setArticle((a) => a && change(a));
    setDirty(true);
    setNotice("");
  };
  const set = (change: Partial<Article>) => update((a) => ({ ...a, ...change }));
  const setVersion = (change: Partial<Version>) => update((a) => ({ ...a, [lang]: { ...a[lang], ...change } }));

  const save = async (publish: boolean) => {
    if (published && !publish && !confirm("Take this article off the website? It stays here as a draft.")) return;
    setBusy("Saving…");
    setErrors({});
    setNotice("");
    try {
      const body = { data: article, published: publish };
      const saved = id
        ? await api<{ id: string; slug: string }>(`/content/blog/${id}`, "PUT", body)
        : await api<{ id: string; slug: string }>("/content/blog", "POST", body);
      setArticle((a) => a && { ...a, slug: saved.slug });
      setId(saved.id);
      if (!id) replaceAddress(`#/blog/${saved.id}`);
      setLiveSlug(saved.slug);
      setPublished(publish);
      setDirty(false);
      setNotice(publish ? "Saved. The article is on the website." : "Draft saved. It is not on the website.");
    } catch (err) {
      setErrors({ ...(err instanceof ApiError ? err.fields : {}), form: message(err) });
    }
    setBusy("");
  };
  const chooseCover = async (file: File | undefined) => {
    if (!file) return;
    setBusy("Uploading photo…");
    setErrors({});
    try {
      set({ cover: await uploadPhoto(file) });
    } catch (err) {
      setErrors({ cover: message(err) });
    }
    setBusy("");
  };
  const version = article[lang];
  const problem = (...keys: string[]) => {
    const key = keys.find((k) => errors[k]);
    return key && <span className="error">{errors[key]}</span>;
  };

  return (
    <>
      {back}
      <header className="title sticky">
        <div>
          <h1>{id ? "Edit article" : "New article"}</h1>
          <p className="hint" role="status">
            {busy || notice || (dirty ? "Changes not saved" : published ? "On the website" : id ? "Draft" : "Not saved yet")}
          </p>
        </div>
        <div className="actions">
          {published && (
            <a
              className="button"
              href={`${website}/${lang}/blog/${liveSlug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={16} aria-hidden="true" /> View
            </a>
          )}
          <button className="button" disabled={Boolean(busy)} onClick={() => save(false)}>
            {published ? "Take off website" : "Save draft"}
          </button>
          <button className="button primary" disabled={Boolean(busy)} onClick={() => save(true)}>
            {published ? "Save changes" : "Publish"}
          </button>
        </div>
      </header>
      {errors.form && (
        <p className="error box" role="alert">
          {errors.form}
          {(errors.title || errors.body || errors.cover || errors.slug) && " See the note next to each part below."}
        </p>
      )}

      <div className="editor">
        <section className="card paper">
          <div className="tabs" role="group" aria-label="Language">
            {(Object.keys(languages) as Lang[]).map((key) => (
              <button key={key} aria-pressed={lang === key} onClick={() => setLang(key)}>
                {languages[key]}
              </button>
            ))}
          </div>
          <p className="hint">Write in one language or both. If you skip one, the website shows the other in its place.</p>
          <textarea
            className="headline"
            rows={1}
            lang={lang}
            aria-label="Title"
            placeholder={lang === "hi" ? "शीर्षक" : "Title"}
            maxLength={160}
            value={version.title}
            onChange={(e) => setVersion({ title: e.target.value.replace(/\n/g, " ") })}
          />
          {problem("title", `${lang}.title`)}
          <textarea
            className="summary"
            rows={2}
            lang={lang}
            aria-label="Short summary"
            placeholder={lang === "hi" ? "एक-दो लाइन में सार (वैकल्पिक)" : "Short summary, one or two lines (optional)"}
            maxLength={400}
            value={version.excerpt}
            onChange={(e) => setVersion({ excerpt: e.target.value })}
          />
          {problem(`${lang}.excerpt`)}
          {problem("body")}
          <RichEditor key={lang} lang={lang} content={version.body} onChange={(body) => setVersion({ body })} />
        </section>

        <section className="card settings">
          <div className="field">
            Cover photo
            <label className="cover-pick">
              {article.cover ? <img src={fileUrl(article.cover)} alt="Cover" /> : <ImagePlus size={30} aria-hidden="true" />}
              <span>{article.cover ? "Change photo" : "Choose a photo"}</span>
              <input
                type="file"
                className="sr-only"
                accept="image/jpeg,image/png,image/webp"
                disabled={Boolean(busy)}
                onChange={(e) => {
                  void chooseCover(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {problem("cover")}
          </div>
          <label className="field">
            Type
            <select value={article.category} onChange={(e) => set({ category: e.target.value })}>
              {Object.entries(categories).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Date
            <input type="date" value={article.date} onChange={(e) => set({ date: e.target.value })} />
            {problem("date")}
          </label>
          <label className="field">
            Web address
            <input
              value={article.slug}
              maxLength={90}
              placeholder="Made from the title"
              onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/[\s_]+/g, "-") })}
            />
            <span className="hint">
              /blog/{article.slug || "…"}
              {published && article.slug !== liveSlug && ". Links you already shared will stop working."}
            </span>
            {problem("slug")}
          </label>
        </section>
      </div>
    </>
  );
}
