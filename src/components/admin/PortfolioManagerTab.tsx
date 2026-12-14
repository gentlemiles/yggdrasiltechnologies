"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Edit3, Loader2, Plus, Star, Trash2 } from "lucide-react";
import type { PortfolioProject } from "@/db/schema";
import { SpringDrawer } from "@/components/motion/MotionPrimitives";

interface PortfolioManagerTabProps {
  projects: PortfolioProject[];
  onRefresh: () => Promise<void>;
}

interface ProjectForm {
  id: string | null;
  title: string;
  category: string;
  summary: string;
  stackTagsCsv: string;
  liveUrl: string;
  repoUrl: string;
  caseStudyMd: string;
  thumbnailUrl: string;
  isFeatured: boolean;
  sortOrder: string;
}

const EMPTY_PROJECT: ProjectForm = {
  id: null,
  title: "",
  category: "Full-Stack Platform",
  summary: "",
  stackTagsCsv: "TypeScript, Next.js, PostgreSQL",
  liveUrl: "",
  repoUrl: "",
  caseStudyMd: "### Challenge\n\n### Architecture & Execution\n\n### Impact\n",
  thumbnailUrl: "/images/salvaged/clean-browser-mockup.png",
  isFeatured: true,
  sortOrder: "10",
};

export function PortfolioManagerTab({ projects, onRefresh }: PortfolioManagerTabProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState<ProjectForm>(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function openNew() {
    setErrorMsg(null);
    setForm({ ...EMPTY_PROJECT, sortOrder: String(projects.length + 1) });
    setDrawerOpen(true);
  }

  function openEdit(p: PortfolioProject) {
    setErrorMsg(null);
    setForm({
      id: p.id,
      title: p.title,
      category: p.category,
      summary: p.summary,
      stackTagsCsv: p.stackTags.join(", "),
      liveUrl: p.liveUrl || "",
      repoUrl: p.repoUrl || "",
      caseStudyMd: p.caseStudyMd,
      thumbnailUrl: p.thumbnailUrl,
      isFeatured: p.isFeatured,
      sortOrder: String(p.sortOrder),
    });
    setDrawerOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const payload = {
        title: form.title,
        category: form.category,
        summary: form.summary,
        stackTags: form.stackTagsCsv
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        liveUrl: form.liveUrl.trim() || null,
        repoUrl: form.repoUrl.trim() || null,
        caseStudyMd: form.caseStudyMd,
        thumbnailUrl: form.thumbnailUrl,
        isFeatured: form.isFeatured,
        sortOrder: Number(form.sortOrder || 0),
      };

      const url = form.id ? `/api/admin/portfolio/${form.id}` : "/api/admin/portfolio";
      const res = await fetch(url, {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to save project.");
        return;
      }

      setDrawerOpen(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function nudgeOrder(p: PortfolioProject, delta: number) {
    await fetch(`/api/admin/portfolio/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: p.title,
        category: p.category,
        summary: p.summary,
        stackTags: p.stackTags,
        liveUrl: p.liveUrl,
        repoUrl: p.repoUrl,
        caseStudyMd: p.caseStudyMd,
        thumbnailUrl: p.thumbnailUrl,
        isFeatured: p.isFeatured,
        sortOrder: Math.max(0, p.sortOrder + delta),
      }),
    });
    await onRefresh();
  }

  async function removeProject(id: string, title: string) {
    if (!window.confirm(`Delete portfolio project "${title}"?`)) return;
    await fetch(`/api/admin/portfolio/${id}`, { method: "DELETE" });
    await onRefresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-ink-muted">
          Add, edit, or reorder Featured Works rendered live on <code className="font-mono text-accent">/portfolio</code> without deploying code.
        </p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-on-accent hover:bg-accent-bright"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Case Study</span>
        </button>
      </div>

      <div className="space-y-2.5">
        {projects.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-surface-card p-4 sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-ink-subtle">#{p.sortOrder}</span>
                <h3 className="font-display text-sm font-bold text-ink">{p.title}</h3>
                {p.isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent-tint px-2 py-0.5 font-mono text-[10px] text-accent">
                    <Star className="h-2.5 w-2.5" aria-hidden="true" />
                    FEATURED
                  </span>
                )}
              </div>
              <p className="mt-1 line-clamp-1 text-xs text-ink-muted">{p.summary}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => nudgeOrder(p, -1)}
                aria-label={`Move ${p.title} earlier`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-canvas text-ink-muted hover:text-ink"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => nudgeOrder(p, 1)}
                aria-label={`Move ${p.title} later`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-canvas text-ink-muted hover:text-ink"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(p)}
                aria-label={`Edit ${p.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-canvas text-ink-muted hover:border-accent hover:text-accent"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => removeProject(p.id, p.title)}
                aria-label={`Delete ${p.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-canvas text-ink-muted hover:border-danger hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <SpringDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={form.id ? `Edit ${form.title}` : "Add Portfolio Case Study"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Project Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Category *</label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-muted">Short Summary *</label>
            <textarea
              rows={2}
              required
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="w-full rounded-lg border border-hairline bg-surface-card px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-muted">
              Stack Tags (comma separated) *
            </label>
            <input
              type="text"
              required
              value={form.stackTagsCsv}
              onChange={(e) => setForm({ ...form, stackTagsCsv: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 font-mono text-xs text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Live URL</label>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                placeholder="https://..."
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-ink-muted">GitHub Repo URL</label>
              <input
                type="url"
                value={form.repoUrl}
                onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                placeholder="https://github.com/gentlemiles/..."
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Thumbnail URL *</label>
              <input
                type="text"
                required
                value={form.thumbnailUrl}
                onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Sort Order</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-hairline bg-surface-card px-3 font-mono text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-muted">Case Study (Markdown) *</label>
            <textarea
              rows={6}
              required
              value={form.caseStudyMd}
              onChange={(e) => setForm({ ...form, caseStudyMd: e.target.value })}
              className="w-full rounded-lg border border-hairline bg-surface-card px-3 py-2 font-mono text-xs text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-ink-body">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="accent-[#FACC15]"
            />
            <span>Feature prominently in Featured Works rail</span>
          </label>

          {errorMsg && (
            <div className="rounded-lg border border-danger/40 bg-danger/10 p-3 text-xs text-danger">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-bright disabled:opacity-50"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{form.id ? "Update Case Study" : "Publish Case Study"}</span>
          </button>
        </form>
      </SpringDrawer>
    </div>
  );
}
