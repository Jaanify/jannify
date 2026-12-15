"use client";

import { useEffect, useState } from "react";

const SECTION_LABELS = {
  hero: "Hero (Homepage Top)",
  about: "About",
  features: "Features",
  screens: "App Preview / Screens",
  premium: "Jaanify Plus Plans",
  how: "How It Works",
  rewards: "Rewards & Referrals",
  blogPreview: "Blog Preview",
  faqs: "FAQs",
  contactSettings: "Contact Page Settings",
  finalCta: "Final Call-To-Action",
};

function labelFor(key) {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^[a-z]/, (c) => c.toUpperCase());
}

function isLongText(value) {
  return value.length > 90 || value.includes("\n");
}

/** Generic scalar/list-of-strings field. */
function ScalarField({ label, value, onChange }) {
  if (typeof value === "boolean") {
    return (
      <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 0.9 }}>
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        <span>{label}</span>
      </label>
    );
  }
  if (typeof value === "number") {
    return (
      <div className="adm-field">
        <label>{label}</label>
        <input type="number" className="adm-input" value={value}
          onChange={(e) => onChange(Number(e.target.value))} />
      </div>
    );
  }
  if (Array.isArray(value)) {
    // List of strings — one item per line.
    return (
      <div className="adm-field">
        <label>{label} <span style={{ color: "var(--adm-muted)", fontWeight: 400 }}>(one per line)</span></label>
        <textarea className="adm-textarea" rows={Math.max(2, value.length + 1)}
          value={value.join("\n")}
          onChange={(e) => onChange(e.target.value.split("\n"))} />
      </div>
    );
  }
  return (
    <div className="adm-field">
      <label>{label}</label>
      {isLongText(String(value || "")) ? (
        <textarea className="adm-textarea" rows={4} value={value || ""}
          onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type="text" className="adm-input" value={value || ""}
          onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

/** Renders a value (object / scalar / array) with change propagation. */
function ValueEditor({ value, onChange }) {
  if (Array.isArray(value)) {
    const isStringList = value.every((item) => typeof item === "string");
    if (isStringList) {
      return (
        <textarea className="adm-textarea" rows={Math.max(2, value.length + 1)} style={{ width: "100%" }}
          value={value.join("\n")}
          onChange={(e) => onChange(e.target.value.split("\n"))}
          aria-label="List items, one per line" />
      );
    }
    return (
      <div style={{ display: "grid", gap: 12 }}>
        {value.map((item, index) => (
          <div key={index} style={{ border: "1px solid var(--adm-border)", borderRadius: 12, padding: 14, background: "#fff" }}>
            <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 0.88 }}>Item {index + 1}</strong>
              <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                <button type="button" className="adm-btn sec sm" disabled={index === 0}
                  onClick={() => { const next = [...value]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; onChange(next); }}>↑</button>
                <button type="button" className="adm-btn sec sm" disabled={index === value.length - 1}
                  onClick={() => { const next = [...value]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; onChange(next); }}>↓</button>
                <button type="button" className="adm-btn danger sm"
                  onClick={() => onChange(value.filter((_, i) => i !== index))}>Remove</button>
              </span>
            </div>
            <ValueEditor value={item} onChange={(next) => { const copy = [...value]; copy[index] = next; onChange(copy); }} />
          </div>
        ))}
        <button type="button" className="adm-btn sec sm" style={{ justifySelf: "start" }}
          onClick={() => {
            const template = value[0] && typeof value[0] === "object"
              ? Object.fromEntries(Object.entries(value[0]).map(([k, v]) => [k, Array.isArray(v) ? [] : typeof v === "number" ? 0 : typeof v === "boolean" ? false : ""]))
              : "";
            onChange([...value, template]);
          }}>
          + Add Item
        </button>
      </div>
    );
  }

  if (value && typeof value === "object") {
    return (
      <div className="adm-form-grid">
        {Object.entries(value).map(([key, fieldValue]) => (
          <div key={key} className={Array.isArray(fieldValue) || (typeof fieldValue === "string" && isLongText(fieldValue)) ? "adm-form-wide" : ""}>
            {Array.isArray(fieldValue) || (fieldValue && typeof fieldValue === "object") ? (
              <div className="adm-field">
                <label>{labelFor(key)}</label>
                <ValueEditor value={fieldValue}
                  onChange={(next) => onChange({ ...value, [key]: next })} />
              </div>
            ) : (
              <ScalarField label={labelFor(key)} value={fieldValue}
                onChange={(next) => onChange({ ...value, [key]: next })} />
            )}
          </div>
        ))}
      </div>
    );
  }

  return <ScalarField label="Value" value={value} onChange={onChange} />;
}

export default function AdminContentPage() {
  const [content, setContent] = useState(null);
  const [activeSection, setActiveSection] = useState("hero");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/content", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Failed to load website content.");
        setContent(data.content || {});
        const first = Object.keys(data.content || {})[0];
        if (first) setActiveSection(first);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSave() {
    if (!content?.[activeSection]) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: activeSection, data: content[activeSection] }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save this section.");
      setContent((prev) => ({ ...prev, [activeSection]: data.data }));
      setSuccess(`“${SECTION_LABELS[activeSection] || activeSection}” saved. The live website has been updated.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="adm-main">
        <div className="adm-card"><p className="adm-login-sub">Loading website content…</p></div>
      </div>
    );
  }

  const sections = content ? Object.keys(content) : [];

  return (
    <div className="adm-main">
      <header className="adm-page-head">
        <div>
          <h1>Website Content</h1>
          <p>Update homepage sections, FAQs, plans and more — no code changes needed. Changes go live instantly after saving.</p>
        </div>
      </header>

      {error && <div className="adm-alert error" role="alert">{error}</div>}
      {success && <div className="adm-alert success" role="status">{success}</div>}

      {!content || sections.length === 0 ? (
        <div className="adm-card">
          <div className="adm-alert error">No editable content is available.</div>
        </div>
      ) : (
        <div className="adm-inbox" style={{ gridTemplateColumns: "minmax(220px, 280px) minmax(0, 1fr)" }}>
          <nav className="adm-card" aria-label="Content sections" style={{ padding: 14 }}>
            <div style={{ display: "grid", gap: 6 }}>
              {sections.map((section) => (
                <button
                  key={section}
                  type="button"
                  className={`adm-btn ${section === activeSection ? "pri" : "sec"}`}
                  style={{ justifyContent: "flex-start" }}
                  onClick={() => { setActiveSection(section); setSuccess(""); setError(""); }}
                  aria-current={section === activeSection ? "true" : undefined}
                >
                  {SECTION_LABELS[section] || labelFor(section)}
                </button>
              ))}
            </div>
            <p style={{ fontSize: 0.8, color: "var(--adm-muted)", marginTop: 16, lineHeight: 1.6 }}>
              Tip: use the FAQ section to add, edit, reorder or remove questions. Lists are edited
              one item per line; cards can be added, removed and reordered with ↑ ↓.
            </p>
          </nav>

          <section className="adm-card" key={activeSection}>
            <h2 style={{ marginBottom: 16 }}>{SECTION_LABELS[activeSection] || labelFor(activeSection)}</h2>
            <ValueEditor
              value={content[activeSection]}
              onChange={(next) => setContent((prev) => ({ ...prev, [activeSection]: next }))}
            />
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}>
              <button type="button" className="adm-btn pri" onClick={handleSave} disabled={saving} style={{ minWidth: 170 }}>
                {saving ? "Saving…" : "Save Section"}
              </button>
              <a className="adm-btn sec" href="/" target="_blank" rel="noopener noreferrer">
                View Live Website ↗
              </a>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
