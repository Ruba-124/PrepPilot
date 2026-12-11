"use client";

import { useState } from "react";
import {
  X,
  Plus,
  Trash2,
  Pencil,
  ArrowUp,
  ArrowDown,
  Clock,
  Layers,
  Check,
  Loader2,
  ExternalLink,
} from "lucide-react";

export interface AdminModuleItem {
  id: string;
  learningPathId: string;
  title: string;
  description: string;
  content: string;
  resourceUrl: string;
  estimatedDuration: string;
  learningObjectives: string[];
  displayOrder: number;
}

export interface AdminPathItem {
  id: string;
  programId: string;
  title: string;
  description: string;
  domain: string;
  difficultyLevel: string;
  duration: string;
  status: string;
  displayOrder: number;
  modules: AdminModuleItem[];
}

export interface AdminProgramItem {
  id: string;
  title: string;
  description: string;
  domain: string;
  category: string;
  difficultyLevel: string;
  duration: string;
  status: "active" | "draft" | "inactive";
  enrollmentsCount: number;
  completedCount: number;
  avgCompletionRate: number;
  pathsCount: number;
  totalModulesCount: number;
  learningPaths: AdminPathItem[];
}

export function AdminSyllabusDrawer({
  program,
  onClose,
  onMutated,
  onToast,
}: {
  program: AdminProgramItem | null;
  onClose: () => void;
  onMutated: () => Promise<void>;
  onToast: (type: "success" | "error", text: string) => void;
}) {
  const [busy, setBusy] = useState(false);

  // Add Path Form
  const [newPathTitle, setNewPathTitle] = useState("");
  const [newPathDesc, setNewPathDesc] = useState("");
  const [newPathDuration, setNewPathDuration] = useState("3 Weeks");

  // Add / Edit Module State
  const [addingToPathId, setAddingToPathId] = useState<string | null>(null);
  const [editingModule, setEditingModule] = useState<AdminModuleItem | null>(null);
  const [modTitle, setModTitle] = useState("");
  const [modDesc, setModDesc] = useState("");
  const [modContent, setModContent] = useState("");
  const [modUrl, setModUrl] = useState("");
  const [modDuration, setModDuration] = useState("45 mins");
  const [modObjectives, setModObjectives] = useState("");

  if (!program) return null;

  async function handleCreatePath(e: React.FormEvent) {
    e.preventDefault();
    if (!program || !newPathTitle.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/learning-paths", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: "path",
          programId: program.id,
          title: newPathTitle.trim(),
          description: newPathDesc.trim(),
          domain: program.domain,
          difficultyLevel: program.difficultyLevel,
          duration: newPathDuration.trim() || "3 Weeks",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        onToast("error", json.error || "Failed to add syllabus path.");
        return;
      }
      setNewPathTitle("");
      setNewPathDesc("");
      await onMutated();
      onToast("success", "Syllabus path added!");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeletePath(pathId: string) {
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/learning-paths?entityType=path&id=${encodeURIComponent(pathId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        onToast("error", "Could not delete syllabus path.");
        return;
      }
      await onMutated();
      onToast("success", "Syllabus path deleted.");
    } finally {
      setBusy(false);
    }
  }

  function startAddModule(pathId: string) {
    setEditingModule(null);
    setAddingToPathId(pathId);
    setModTitle("");
    setModDesc("");
    setModContent("");
    setModUrl("");
    setModDuration("45 mins");
    setModObjectives("");
  }

  function startEditModule(mod: AdminModuleItem) {
    setAddingToPathId(null);
    setEditingModule(mod);
    setModTitle(mod.title);
    setModDesc(mod.description);
    setModContent(mod.content || "");
    setModUrl(mod.resourceUrl || "");
    setModDuration(mod.estimatedDuration || "45 mins");
    setModObjectives((mod.learningObjectives || []).join("\n"));
  }

  async function handleSaveModule(e: React.FormEvent) {
    e.preventDefault();
    if (!modTitle.trim()) return;
    setBusy(true);
    try {
      const isEdit = Boolean(editingModule);
      const res = await fetch("/api/admin/learning-paths", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: "module",
          id: editingModule?.id,
          learningPathId: addingToPathId || editingModule?.learningPathId,
          title: modTitle.trim(),
          description: modDesc.trim(),
          content: modContent.trim(),
          resourceUrl: modUrl.trim(),
          estimatedDuration: modDuration.trim() || "45 mins",
          learningObjectives: modObjectives,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        onToast("error", json.error || "Failed to save topic.");
        return;
      }
      setAddingToPathId(null);
      setEditingModule(null);
      await onMutated();
      onToast("success", isEdit ? "Topic updated!" : "Topic added to syllabus!");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteModule(moduleId: string) {
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/learning-paths?entityType=module&id=${encodeURIComponent(moduleId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        onToast("error", "Failed to delete topic.");
        return;
      }
      await onMutated();
      onToast("success", "Topic removed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleReorderModule(path: AdminPathItem, modIndex: number, dir: -1 | 1) {
    const targetIdx = modIndex + dir;
    if (targetIdx < 0 || targetIdx >= path.modules.length) return;
    const next = [...path.modules];
    const [moved] = next.splice(modIndex, 1);
    next.splice(targetIdx, 0, moved);

    setBusy(true);
    try {
      const res = await fetch("/api/admin/learning-paths", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: "module",
          action: "reorder",
          orderedIds: next.map((m) => m.id),
        }),
      });
      if (!res.ok) {
        onToast("error", "Failed to reorder topics.");
        return;
      }
      await onMutated();
      onToast("success", "Topic order updated.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Syllabus Builder for ${program.title}`}
    >
      <div
        className="w-full max-w-3xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/70 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#4F46E5] bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
              SYLLABUS BUILDER
            </span>
            <h2 className="font-heading text-xl font-bold text-slate-900 mt-1.5 truncate">
              {program.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {program.pathsCount} paths · {program.totalModulesCount} topics · Changes sync live to learner `/my-learning`
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#F8FAFC]">
          {/* Module Add/Edit Form Panel */}
          {(addingToPathId || editingModule) && (
            <form
              onSubmit={handleSaveModule}
              className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-sm font-bold text-slate-900">
                  {editingModule ? `Edit Topic: ${editingModule.title}` : "Add New Syllabus Topic"}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setAddingToPathId(null);
                    setEditingModule(null);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Topic Title *
                  </label>
                  <input
                    required
                    value={modTitle}
                    onChange={(e) => setModTitle(e.target.value)}
                    placeholder="e.g., B-Tree & Composite Index Tuning"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Estimated Duration
                  </label>
                  <input
                    value={modDuration}
                    onChange={(e) => setModDuration(e.target.value)}
                    placeholder="45 mins"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={modDesc}
                  onChange={(e) => setModDesc(e.target.value)}
                  placeholder="Brief overview of what the learner will master..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#4F46E5] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Study Note / Practical Exercise
                  </label>
                  <input
                    value={modContent}
                    onChange={(e) => setModContent(e.target.value)}
                    placeholder="Optional study note or assignment..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Reference Docs URL
                  </label>
                  <input
                    value={modUrl}
                    onChange={(e) => setModUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Key Interview Takeaways (one per line)
                </label>
                <textarea
                  rows={2}
                  value={modObjectives}
                  onChange={(e) => setModObjectives(e.target.value)}
                  placeholder="Explain trade-offs&#10;Identify index scan bottlenecks"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#4F46E5] focus:outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white px-4 py-2 text-xs font-semibold transition disabled:opacity-60"
                >
                  {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>{editingModule ? "Save Topic Changes" : "Add Topic"}</span>
                </button>
              </div>
            </form>
          )}

          {/* Existing Paths & Modules */}
          {program.learningPaths.map((lp, lpIdx) => (
            <div
              key={lp.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 text-[#4F46E5] border border-indigo-100 font-bold text-xs flex items-center justify-center shrink-0">
                    {lpIdx + 1}
                  </span>
                  <div>
                    <h3 className="font-heading text-sm font-bold text-slate-900">{lp.title}</h3>
                    <p className="text-xs text-slate-500">
                      {lp.duration} · {lp.modules.length} topic{lp.modules.length === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startAddModule(lp.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] border border-indigo-200 px-2.5 py-1.5 text-[11px] font-semibold transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Topic</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDeletePath(lp.id)}
                    title="Delete Syllabus Path"
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {lp.modules.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">
                  No topics in this path yet. Click &ldquo;Add Topic&rdquo; above.
                </p>
              ) : (
                <div className="space-y-2">
                  {lp.modules.map((mod, mIdx) => (
                    <div
                      key={mod.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-400">#{mIdx + 1}</span>
                          <p className="text-xs font-bold text-slate-900 truncate">{mod.title}</p>
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                            <Clock className="w-2.5 h-2.5" />
                            {mod.estimatedDuration}
                          </span>
                          {mod.resourceUrl && (
                            <a
                              href={mod.resourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] text-[#4F46E5] inline-flex items-center gap-0.5 hover:underline"
                            >
                              Docs <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                        {mod.description && (
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">{mod.description}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={busy || mIdx === 0}
                          onClick={() => handleReorderModule(lp, mIdx, -1)}
                          title="Move Up"
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-slate-900 disabled:opacity-40"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={busy || mIdx === lp.modules.length - 1}
                          onClick={() => handleReorderModule(lp, mIdx, 1)}
                          title="Move Down"
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-slate-900 disabled:opacity-40"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditModule(mod)}
                          title="Edit Topic"
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-[#4F46E5]"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteModule(mod.id)}
                          title="Delete Topic"
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-rose-600"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Add New Path Card */}
          <form
            onSubmit={handleCreatePath}
            className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 space-y-3"
          >
            <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#4F46E5]" />
              <span>Add New Syllabus Path</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={newPathTitle}
                onChange={(e) => setNewPathTitle(e.target.value)}
                placeholder="Path title (e.g., Distributed Caching)"
                className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#4F46E5] focus:outline-none"
              />
              <input
                value={newPathDuration}
                onChange={(e) => setNewPathDuration(e.target.value)}
                placeholder="3 Weeks"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                value={newPathDesc}
                onChange={(e) => setNewPathDesc(e.target.value)}
                placeholder="Short roadmap description..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#4F46E5] focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-semibold transition shrink-0 disabled:opacity-60"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Path</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
