"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const CATEGORIES = [
  "Relationships",
  "Communication",
  "Self Growth",
  "Long Distance",
  "Friendship",
  "Dating",
  "Wellness",
  "Technology & Love",
];

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function linesToArray(text) {
  return String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function paragraphsToArray(text) {
  return String(text || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function emptySection() {
  return {
    heading: "",
    paragraphsText: "",
    quote: "",
    listTitle: "",
    listText: "",
    orderedListText: "",
    image: "",
    imageAlt: "",
    caption: "",
  };
}

/** Convert a stored/API section (canonical or legacy type/content) to editor shape. */
function normalizeSection(section) {
  const base = emptySection();
  if (!section || typeof section !== "object") return base;

  if (Array.isArray(section.paragraphs) || section.heading) {
    return {
      ...base,
      heading: section.heading || "",
      paragraphsText: (section.paragraphs || []).join("\n\n"),
      quote: section.quote || "",
      listTitle: section.listTitle || "",
      listText: (section.list || []).join("\n"),
      orderedListText: (section.orderedList || []).join("\n"),
      image: section.image || "",
      imageAlt: section.imageAlt || "",
      caption: section.caption || "",
    };
  }

  // Legacy { type, content } shape created by earlier drafts.
  const content = section.content || "";
  if (section.type === "heading") return { ...base, heading: content };
  if (section.type === "quote") return { ...base, quote: content };
  if (section.type === "bulletList") return { ...base, listText: content };
  if (section.type === "numberedList") return { ...base, orderedListText: content };
  if (section.type === "image") {
    return { ...base, image: content, imageAlt: section.alt || "" };
  }
  return { ...base, paragraphsText: content };
}

/** Convert editor sections to the canonical shape rendered by the blog page. */
function sectionsToApi(sections) {
  const usedIds = new Set();
  return sections.map((section, index) => {
    let id = slugify(section.heading) || `section-${index + 1}`;
    let suffix = 2;
    const baseId = id;
    while (usedIds.has(id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(id);

    const api = {
      id,
      heading: section.heading.trim(),
      paragraphs: paragraphsToArray(section.paragraphsText),
    };
    if (section.quote.trim()) api.quote = section.quote.trim();
    const list = linesToArray(section.listText);
    const orderedList = linesToArray(section.orderedListText);
    if (list.length) api.list = list;
    if (orderedList.length) api.orderedList = orderedList;
    if ((list.length || orderedList.length) && section.listTitle.trim()) {
      api.listTitle = section.listTitle.trim();
    }
    if (section.image.trim()) {
      api.image = section.image.trim();
      if (section.imageAlt.trim()) api.imageAlt = section.imageAlt.trim();
      if (section.caption.trim()) api.caption = section.caption.trim();
    }
    return api;
  });
}

function imageSrc(image) {
  if (!image) return "";
  return image.startsWith("/") ? image : `/images/blog/${image}`;
}

export default function BlogForm({ mode = "create", blogId }) {
  const router = useRouter();
  const isEdit = mode === "edit";
  const fileInputRef = useRef(null);
  const uploadTargetRef = useRef(null); // null = featured image, number = section index

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [availableImages, setAvailableImages] = useState([]);
  const [slugTouched, setSlugTouched] = useState(isEdit);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    description: "",
    category: "Relationships",
    tagsText: "",
    authorName: "Maya Raza",
    authorRole: "Relationship writer",
    authorInitials: "MR",
    author: "maya",
    date: new Date().toISOString().slice(0, 10),
    readTime: 5,
    image: "small-ways-to-stay-close.svg",
    imageAlt: "",
    featured: false,
    popular: false,
    status: "draft",
    seoTitle: "",
    seoDescription: "",
    intro: "",
    sections: [emptySection()],
  });

  async function fetchImages() {
    try {
      const res = await fetch("/api/admin/blogs");
      if (res.ok) {
        const data = await res.json();
        setAvailableImages(data.availableImages || []);
      }
    } catch {
      // Image list is optional; upload still works.
    }
  }

  useEffect(() => {
    if (!isEdit) {
      fetchImages();
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/blogs/${blogId}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Blog not found.");
        if (cancelled) return;
        const blog = data.blog;
        setAvailableImages(data.availableImages || []);
        setForm({
          title: blog.title || "",
          slug: blog.slug || "",
          description: blog.description || "",
          category: blog.category || "Relationships",
          tagsText: (blog.tags || []).join(", "),
          authorName: blog.authorName || "",
          authorRole: blog.authorRole || "",
          authorInitials: blog.authorInitials || "",
          author: blog.author || "maya",
          date: blog.date || new Date().toISOString().slice(0, 10),
          readTime: blog.readTime || 5,
          image: blog.image || "",
          imageAlt: blog.imageAlt || "",
          featured: Boolean(blog.featured),
          popular: Boolean(blog.popular),
          status: blog.status || "draft",
          seoTitle: blog.seoTitle || "",
          seoDescription: blog.seoDescription || "",
          intro: blog.intro || "",
          sections:
            Array.isArray(blog.sections) && blog.sections.length
              ? blog.sections.map(normalizeSection)
              : [emptySection()],
        });
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, blogId]);

  function updateField(key, value) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "title" && !slugTouched) next.slug = slugify(value);
      if (key === "slug") setSlugTouched(true);
      return next;
    });
  }

  function updateSection(index, key, value) {
    setForm((prev) => {
      const sections = [...prev.sections];
      sections[index] = { ...sections[index], [key]: value };
      return { ...prev, sections };
    });
  }

  function addSection() {
    setForm((prev) => ({ ...prev, sections: [...prev.sections, emptySection()] }));
  }

  function removeSection(index) {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }));
  }

  function moveSection(index, direction) {
    setForm((prev) => {
      const sections = [...prev.sections];
      const target = index + direction;
      if (target < 0 || target >= sections.length) return prev;
      [sections[index], sections[target]] = [sections[target], sections[index]];
      return { ...prev, sections };
    });
  }

  function openUpload(target) {
    uploadTargetRef.current = target;
    fileInputRef.current?.click();
  }

  async function handleFileSelected(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      const url = data.url;
      const target = uploadTargetRef.current;
      if (target === null || target === undefined) {
        updateField("image", url);
      } else {
        updateSection(target, "image", url);
      }
      setSuccess("Image uploaded and selected.");
      fetchImages();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  const seoPreview = useMemo(() => {
    // NEXT_PUBLIC_SITE_URL must be set (real domain) in production; the
    // empty fallback avoids advertising a placeholder domain in previews.
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
    return {
      url: siteUrl
        ? `${siteUrl.replace(/\/$/, "")}/blog/${form.slug || slugify(form.title) || "post-slug"}`
        : `/blog/${form.slug || slugify(form.title) || "post-slug"}`,
      title: form.seoTitle.trim() || (form.title ? `${form.title} | Jaanify` : "Blog Post Title | Jaanify"),
      description:
        form.seoDescription.trim() ||
        form.description.trim() ||
        form.intro.trim() ||
        "Your meta description will appear here…",
    };
  }, [form.slug, form.title, form.seoTitle, form.seoDescription, form.description, form.intro]);

  function buildPayload() {
    return {
      title: form.title.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      category: form.category,
      tags: form.tagsText.split(",").map((t) => t.trim()).filter(Boolean),
      authorName: form.authorName.trim(),
      authorRole: form.authorRole.trim(),
      authorInitials: form.authorInitials.trim().toUpperCase(),
      author: form.author.trim(),
      date: form.date,
      readTime: Math.max(1, Number(form.readTime) || 1),
      image: form.image.trim(),
      imageAlt: form.imageAlt.trim(),
      featured: form.featured,
      popular: form.popular,
      status: form.status,
      seoTitle: form.seoTitle.trim() || `${form.title.trim()} | Jaanify`,
      seoDescription: form.seoDescription.trim() || form.description.trim(),
      intro: form.intro.trim(),
      sections: sectionsToApi(form.sections),
    };
  }

  function validate(payload) {
    if (!payload.title) return "Title is required.";
    if (!payload.slug) return "Slug is required.";
    if (!payload.description) return "Description is required.";
    if (!payload.intro) return "Intro is required.";
    if (!payload.image) return "Featured image is required (pick one or upload).";
    if (!payload.sections.length) return "Add at least one section.";
    for (const [i, section] of payload.sections.entries()) {
      if (!section.heading) return `Section ${i + 1}: heading is required.`;
      if (!section.paragraphs.length) return `Section ${i + 1}: add at least one paragraph.`;
    }
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess("");
    const payload = buildPayload();
    const validationError = validate(payload);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/admin/blogs/${blogId}` : "/api/admin/blogs", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save blog post.");
      if (!isEdit && data.blog?.id) {
        router.push(`/admin/blogs/${data.blog.id}`);
      } else {
        router.push("/admin/blogs");
      }
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete "${form.title || "this post"}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/blogs/${blogId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not delete blog post.");
      router.push("/admin/blogs");
      router.refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="adm-main" style={{ display: "grid", placeItems: "center", minHeight: "60vh" }}>
        <p className="adm-login-sub">Loading blog post…</p>
      </div>
    );
  }

  return (
    <div className="adm-main">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
        hidden
        onChange={handleFileSelected}
      />

      <header className="adm-page-head">
        <div>
          <h1>{isEdit ? "Edit Blog Post" : "New Blog Post"}</h1>
          <p>{isEdit ? form.title : "Create a new blog post for the Jaanify blog."}</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link className="adm-btn sec" href="/admin/blogs">
            ← Back to Blogs
          </Link>
          {isEdit && form.slug && (
            <a className="adm-btn sec" href={`/blog/${form.slug}`} target="_blank" rel="noopener noreferrer">
              Preview ↗
            </a>
          )}
        </div>
      </header>

      {error && <div className="adm-alert error" role="alert">{error}</div>}
      {success && <div className="adm-alert success" role="status">{success}</div>}
      {uploading && <div className="adm-alert" role="status">Uploading image…</div>}

      <div className="adm-editor-layout">
        <form onSubmit={handleSubmit}>
          <div className="adm-card" style={{ marginBottom: 20 }}>
            <h2 style={{ marginBottom: 16 }}>Basic Information</h2>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label htmlFor="title">Title *</label>
                <input id="title" className="adm-input" value={form.title}
                  onChange={(e) => updateField("title", e.target.value)} required />
              </div>
              <div className="adm-field">
                <label htmlFor="slug">Slug *</label>
                <input id="slug" className="adm-input" value={form.slug}
                  onChange={(e) => updateField("slug", e.target.value)} required />
              </div>
              <div className="adm-field adm-form-wide">
                <label htmlFor="description">Description *</label>
                <textarea id="description" className="adm-textarea" rows={3} value={form.description}
                  onChange={(e) => updateField("description", e.target.value)} required />
              </div>
              <div className="adm-field">
                <label htmlFor="category">Category *</label>
                <select id="category" className="adm-select" value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}>
                  {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="adm-field">
                <label htmlFor="tags">Tags (comma-separated)</label>
                <input id="tags" className="adm-input" value={form.tagsText}
                  onChange={(e) => updateField("tagsText", e.target.value)}
                  placeholder="communication, trust, boundaries" />
              </div>
            </div>
          </div>

          <div className="adm-card" style={{ marginBottom: 20 }}>
            <h2 style={{ marginBottom: 8 }}>Content</h2>
            <p style={{ fontSize: 0.85, color: "var(--adm-muted)", marginBottom: 16 }}>
              Each section has a heading and paragraphs. Separate paragraphs with a blank line.
              Bullet / numbered lists: one item per line. Leave optional fields empty to hide them.
            </p>

            <div className="adm-field" style={{ marginBottom: 20 }}>
              <label htmlFor="intro">Intro / Lead Paragraph *</label>
              <textarea id="intro" className="adm-textarea" rows={4} value={form.intro}
                onChange={(e) => updateField("intro", e.target.value)} required />
            </div>

            {form.sections.map((section, index) => (
              <div key={index} style={{ border: "1px solid var(--adm-border)", borderRadius: 12, padding: 16, marginBottom: 12, background: "#fff" }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12, flexWrap: "wrap" }}>
                  <strong style={{ fontSize: 0.9 }}>Section {index + 1}</strong>
                  <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                    <button type="button" className="adm-btn sec sm" onClick={() => moveSection(index, -1)} disabled={index === 0}>↑</button>
                    <button type="button" className="adm-btn sec sm" onClick={() => moveSection(index, 1)} disabled={index === form.sections.length - 1}>↓</button>
                    <button type="button" className="adm-btn danger sm" onClick={() => removeSection(index)} disabled={form.sections.length <= 1}>Remove</button>
                  </span>
                </div>

                <div className="adm-field" style={{ marginBottom: 12 }}>
                  <label>Heading *</label>
                  <input className="adm-input" value={section.heading}
                    onChange={(e) => updateSection(index, "heading", e.target.value)}
                    placeholder="Section heading" />
                </div>

                <div className="adm-field" style={{ marginBottom: 12 }}>
                  <label>Paragraphs * (blank line between paragraphs)</label>
                  <textarea className="adm-textarea" rows={5} value={section.paragraphsText}
                    onChange={(e) => updateSection(index, "paragraphsText", e.target.value)} />
                </div>

                <div className="adm-form-grid">
                  <div className="adm-field">
                    <label>Pull quote (optional)</label>
                    <textarea className="adm-textarea" rows={2} value={section.quote}
                      onChange={(e) => updateSection(index, "quote", e.target.value)} />
                  </div>
                  <div className="adm-field">
                    <label>List title (optional)</label>
                    <input className="adm-input" value={section.listTitle}
                      onChange={(e) => updateSection(index, "listTitle", e.target.value)} />
                  </div>
                  <div className="adm-field">
                    <label>Bullet list (one item per line)</label>
                    <textarea className="adm-textarea" rows={3} value={section.listText}
                      onChange={(e) => updateSection(index, "listText", e.target.value)} />
                  </div>
                  <div className="adm-field">
                    <label>Numbered list (one item per line)</label>
                    <textarea className="adm-textarea" rows={3} value={section.orderedListText}
                      onChange={(e) => updateSection(index, "orderedListText", e.target.value)} />
                  </div>
                </div>

                <div className="adm-form-grid" style={{ marginTop: 12 }}>
                  <div className="adm-field">
                    <label>Section image (optional)</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <select className="adm-select" value={section.image}
                        onChange={(e) => updateSection(index, "image", e.target.value)}>
                        <option value="">No image</option>
                        {availableImages.map((img) => (
                          <option key={img.value} value={img.value}>{img.label}</option>
                        ))}
                      </select>
                      <button type="button" className="adm-btn sec sm" onClick={() => openUpload(index)} disabled={uploading}>
                        Upload
                      </button>
                    </div>
                    <input className="adm-input" style={{ marginTop: 8 }} value={section.image}
                      onChange={(e) => updateSection(index, "image", e.target.value)}
                      placeholder="…or paste image URL / filename" />
                  </div>
                  <div>
                    <div className="adm-field">
                      <label>Image alt text</label>
                      <input className="adm-input" value={section.imageAlt}
                        onChange={(e) => updateSection(index, "imageAlt", e.target.value)} />
                    </div>
                    <div className="adm-field" style={{ marginTop: 8 }}>
                      <label>Image caption</label>
                      <input className="adm-input" value={section.caption}
                        onChange={(e) => updateSection(index, "caption", e.target.value)} />
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button type="button" className="adm-btn sec" onClick={addSection}>
              + Add Section
            </button>
          </div>

          <div className="adm-card" style={{ marginBottom: 20 }}>
            <h2 style={{ marginBottom: 16 }}>Media &amp; Display</h2>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label htmlFor="image">Featured Image *</label>
                <div style={{ display: "flex", gap: 8 }}>
                  <select id="image" className="adm-select" value={form.image}
                    onChange={(e) => updateField("image", e.target.value)}>
                    {availableImages.map((img) => (
                      <option key={img.value} value={img.value}>{img.label}</option>
                    ))}
                    {!availableImages.some((img) => img.value === form.image) && form.image && (
                      <option value={form.image}>{form.image}</option>
                    )}
                  </select>
                  <button type="button" className="adm-btn sec sm" onClick={() => openUpload(null)} disabled={uploading}>
                    Upload
                  </button>
                </div>
                <input className="adm-input" style={{ marginTop: 8 }} value={form.image}
                  onChange={(e) => updateField("image", e.target.value)}
                  placeholder="…or paste image URL / filename" />
              </div>
              <div className="adm-field">
                <label htmlFor="imageAlt">Image Alt Text</label>
                <input id="imageAlt" className="adm-input" value={form.imageAlt}
                  onChange={(e) => updateField("imageAlt", e.target.value)} />
              </div>
              <div className="adm-field">
                <label htmlFor="readTime">Read Time (minutes)</label>
                <input id="readTime" type="number" className="adm-input" value={form.readTime} min={1} max={60}
                  onChange={(e) => updateField("readTime", e.target.value)} />
              </div>
              <div className="adm-field">
                <label htmlFor="date">Published Date</label>
                <input id="date" type="date" className="adm-input" value={form.date}
                  onChange={(e) => updateField("date", e.target.value)} />
              </div>
            </div>

            {form.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageSrc(form.image)} alt={form.imageAlt || "Featured preview"}
                style={{ marginTop: 14, width: "100%", maxHeight: 240, objectFit: "cover", borderRadius: 12, border: "1px solid var(--adm-border)" }} />
            )}

            <div style={{ marginTop: 16, display: "flex", flexWrap: "wrap", gap: 16 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                <input type="checkbox" checked={form.featured}
                  onChange={(e) => updateField("featured", e.target.checked)} />
                <span>Featured post</span>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                <input type="checkbox" checked={form.popular}
                  onChange={(e) => updateField("popular", e.target.checked)} />
                <span>Mark as popular</span>
              </label>
            </div>
          </div>

          <div className="adm-card" style={{ marginBottom: 20 }}>
            <h2 style={{ marginBottom: 16 }}>Author &amp; Status</h2>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label htmlFor="authorName">Author Name</label>
                <input id="authorName" className="adm-input" value={form.authorName}
                  onChange={(e) => updateField("authorName", e.target.value)} />
              </div>
              <div className="adm-field">
                <label htmlFor="authorRole">Author Role</label>
                <input id="authorRole" className="adm-input" value={form.authorRole}
                  onChange={(e) => updateField("authorRole", e.target.value)} />
              </div>
              <div className="adm-field">
                <label htmlFor="authorInitials">Initials (2–4 chars)</label>
                <input id="authorInitials" className="adm-input" maxLength={4} value={form.authorInitials}
                  onChange={(e) => updateField("authorInitials", e.target.value.toUpperCase())} />
              </div>
              <div className="adm-field">
                <label htmlFor="author">Author Key (slug)</label>
                <input id="author" className="adm-input" value={form.author}
                  onChange={(e) => updateField("author", e.target.value)} />
              </div>
              <div className="adm-field">
                <label htmlFor="status">Status</label>
                <select id="status" className="adm-select" value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
          </div>

          <div className="adm-card" style={{ marginBottom: 20 }}>
            <h2 style={{ marginBottom: 16 }}>SEO Settings</h2>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label htmlFor="seoTitle">SEO Title</label>
                <input id="seoTitle" className="adm-input" maxLength={60} value={form.seoTitle}
                  onChange={(e) => updateField("seoTitle", e.target.value)}
                  placeholder="Auto: Title | Jaanify" />
                <div style={{ fontSize: 0.76, color: "var(--adm-muted)", marginTop: 4 }}>
                  {(form.seoTitle || seoPreview.title).length} / 60 chars
                </div>
              </div>
              <div className="adm-field adm-form-wide">
                <label htmlFor="seoDescription">SEO Description</label>
                <textarea id="seoDescription" className="adm-textarea" rows={3} maxLength={160} value={form.seoDescription}
                  onChange={(e) => updateField("seoDescription", e.target.value)}
                  placeholder="Auto: Description (150–160 chars recommended)" />
                <div style={{ fontSize: 0.76, color: "var(--adm-muted)", marginTop: 4, textAlign: "right" }}>
                  {(form.seoDescription || form.description).length} / 160 chars
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
            <button type="submit" className="adm-btn pri" disabled={saving || uploading} style={{ minWidth: 170 }}>
              {saving ? "Saving…" : isEdit ? "Save Changes" : form.status === "published" ? "Publish Post" : "Save as Draft"}
            </button>
            <Link className="adm-btn sec" href="/admin/blogs" style={{ minWidth: 140 }}>Cancel</Link>
            {isEdit && (
              <button type="button" className="adm-btn danger" onClick={handleDelete} style={{ minWidth: 140, marginLeft: "auto" }}>
                Delete Post
              </button>
            )}
          </div>
        </form>

        <aside style={{ position: "sticky", top: 100 }}>
          <div className="adm-card">
            <h3 style={{ marginBottom: 12 }}>Google Preview</h3>
            <div className="adm-seo-preview">
              <div className="adm-seo-url">{seoPreview.url}</div>
              <div className="adm-seo-title">{seoPreview.title}</div>
              <div className="adm-seo-desc">{seoPreview.description}</div>
            </div>
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--adm-border)" }}>
              <h3 style={{ marginBottom: 12 }}>Quick Tips</h3>
              <ul style={{ fontSize: 0.84, color: "var(--adm-muted)", lineHeight: 1.8, paddingLeft: 20, margin: 0 }}>
                <li>SEO title under 60 characters.</li>
                <li>Meta description 150–160 characters.</li>
                <li>Descriptive alt text helps accessibility &amp; SEO.</li>
                <li>Every section needs a heading + ≥1 paragraph.</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
