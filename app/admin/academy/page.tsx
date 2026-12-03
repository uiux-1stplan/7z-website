"use client";

import React, { useEffect, useState } from "react";
import {
  GraduationCap,
  Plus,
  Edit2,
  Trash2,
  Video,
  FileText,
  Subtitles,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  FolderPlus,
  Play
} from "lucide-react";

interface Course {
  id: string;
  slug: string;
  title_en: string;
  title_ar: string;
  description_en?: string;
  description_ar?: string;
  price_usd: number;
  storage_source_type: string;
  drive_folder_url?: string;
  is_published: boolean;
}

interface Attachment {
  title: string;
  url: string;
  type?: string;
}

interface CaptionTrack {
  lang: string;
  label: string;
  url: string;
}

interface Lesson {
  id: string;
  course_id: string;
  module_order: number;
  module_title: string;
  lesson_order: number;
  title_en: string;
  title_ar: string;
  description_en?: string;
  description_ar?: string;
  summary: string;
  source_type: "youtube" | "gdrive";
  source_id: string;
  duration_label: string;
  is_free_preview: boolean;
  resources_json: Attachment[];
  captions_json: CaptionTrack[];
}

export default function AcademyBuilderPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [confirmDeleteCourseId, setConfirmDeleteCourseId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Course Modal State (Create / Edit / Archive)
  const [editingCourse, setEditingCourse] = useState<{
    id?: string;
    slug: string;
    titleEn: string;
    titleAr: string;
    descriptionEn: string;
    descriptionAr: string;
    priceUsd: number;
    storageSourceType: "youtube" | "gdrive" | "mixed";
    driveFolderUrl: string;
    isPublished: boolean;
    alsoListInMarketplace: boolean;
  } | null>(null);

  // Lesson Modal State (100% JSON-Free)
  const [editingLesson, setEditingLesson] = useState<{
    lessonId?: string;
    courseId: string;
    moduleOrder: number;
    moduleTitle: string;
    lessonOrder: number;
    titleEn: string;
    titleAr: string;
    descriptionEn: string;
    descriptionAr: string;
    summary: string;
    sourceType: "youtube" | "gdrive";
    sourceId: string;
    durationLabel: string;
    isFreePreview: boolean;
    attachments: Attachment[];
    captions: CaptionTrack[];
  } | null>(null);

  const fetchAcademy = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin-v2/academy");
      const data = await res.json();
      if (data.ok) {
        setCourses(data.courses || []);
        setLessons(data.lessons || []);
        if (data.courses?.length > 0 && !selectedCourseId) {
          setSelectedCourseId(data.courses[0].id);
        }
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: "Failed to load academy curriculum." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAcademy();
  }, []);

  const currentCourse = courses.find((c) => c.id === selectedCourseId);
  const currentLessons = lessons.filter((l) => l.course_id === selectedCourseId);

  // Group lessons by module
  const modulesMap = new Map<string, { moduleOrder: number; moduleTitle: string; lessons: Lesson[] }>();
  currentLessons.forEach((l) => {
    const key = `${l.module_order}-${l.module_title}`;
    if (!modulesMap.has(key)) {
      modulesMap.set(key, { moduleOrder: l.module_order, moduleTitle: l.module_title, lessons: [] });
    }
    modulesMap.get(key)!.lessons.push(l);
  });
  const modulesList = Array.from(modulesMap.values()).sort((a, b) => a.moduleOrder - b.moduleOrder);
  modulesList.forEach((m) => m.lessons.sort((a, b) => a.lesson_order - b.lesson_order));

  // Helper to extract video ID from URL
  const extractVideoSourceId = (input: string, type: "youtube" | "gdrive"): string => {
    const clean = input.trim();
    if (type === "youtube") {
      const ytMatch = clean.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
      return ytMatch ? ytMatch[1] : clean;
    } else {
      const gMatch = clean.match(/\/d\/([a-zA-Z0-9_-]+)/);
      return gMatch ? gMatch[1] : clean;
    }
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLesson) return;

    const sourceId = extractVideoSourceId(editingLesson.sourceId, editingLesson.sourceType);

    try {
      const res = await fetch("/api/admin-v2/academy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "lesson",
          lessonId: editingLesson.lessonId,
          data: {
            courseId: editingLesson.courseId,
            moduleOrder: Number(editingLesson.moduleOrder),
            moduleTitle: editingLesson.moduleTitle,
            lessonOrder: Number(editingLesson.lessonOrder),
            titleEn: editingLesson.titleEn,
            titleAr: editingLesson.titleAr,
            descriptionEn: editingLesson.descriptionEn,
            descriptionAr: editingLesson.descriptionAr,
            summary: editingLesson.summary,
            sourceType: editingLesson.sourceType,
            sourceId,
            durationLabel: editingLesson.durationLabel,
            isFreePreview: editingLesson.isFreePreview,
            resourcesJson: editingLesson.attachments,
            captionsJson: editingLesson.captions
          }
        })
      });

      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        setEditingLesson(null);
        await fetchAcademy();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;

    try {
      const res = await fetch("/api/admin-v2/academy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "course",
          courseId: editingCourse.id,
          data: {
            slug: editingCourse.slug.trim().toLowerCase(),
            titleEn: editingCourse.titleEn.trim(),
            titleAr: editingCourse.titleAr.trim(),
            descriptionEn: editingCourse.descriptionEn.trim(),
            descriptionAr: editingCourse.descriptionAr.trim(),
            priceUsd: Number(editingCourse.priceUsd || 0),
            storageSourceType: editingCourse.storageSourceType,
            driveFolderUrl: editingCourse.driveFolderUrl.trim() || null,
            isPublished: editingCourse.isPublished,
            alsoListInMarketplace: editingCourse.alsoListInMarketplace
          }
        })
      });

      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        setEditingCourse(null);
        const savedId = data.courseId;
        await fetchAcademy();
        if (savedId) setSelectedCourseId(savedId);
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to save course." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleDeleteCourse = async (id: string) => {
    setConfirmDeleteCourseId(null);
    try {
      const res = await fetch(`/api/admin-v2/academy?courseId=${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchAcademy();
        if (selectedCourseId === id) {
          const remaining = courses.filter((c) => c.id !== id);
          setSelectedCourseId(remaining.length > 0 ? remaining[0].id : "");
        }
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleDeleteLesson = async (id: string, title: string) => {
    if (!confirm(`Delete lesson '${title}'?`)) return;

    try {
      const res = await fetch(`/api/admin-v2/academy?lessonId=${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchAcademy();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--admin-text-main)" }}>
            Majara LMS &amp; Curriculum Builder
          </h2>
          <p style={{ fontSize: "13px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
            Visual, 100% JSON-free curriculum, multi-track CC subtitles &amp; downloadable vault attachments.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            onClick={() =>
              setEditingCourse({
                slug: "",
                titleEn: "",
                titleAr: "",
                descriptionEn: "",
                descriptionAr: "",
                priceUsd: 149,
                storageSourceType: "mixed",
                driveFolderUrl: "",
                isPublished: true,
                alsoListInMarketplace: true
              })
            }
            className="btn btn-secondary btn-sm"
          >
            <FolderPlus size={14} />
            <span>Create New Course</span>
          </button>
          {selectedCourseId && (
            <button
              onClick={() =>
                setEditingLesson({
                  courseId: selectedCourseId,
                  moduleOrder: modulesList.length + 1,
                  moduleTitle: `Module ${modulesList.length + 1}`,
                  lessonOrder: 1,
                  titleEn: "",
                  titleAr: "",
                  summary: "",
                  sourceType: "youtube",
                  sourceId: "",
                  durationLabel: "15:00",
                  isFreePreview: false,
                  attachments: [],
                  captions: []
                })
              }
              className="btn btn-primary btn-sm"
            >
              <Plus size={14} />
              <span>Add New Lesson</span>
            </button>
          )}
          <button onClick={fetchAcademy} className="btn btn-secondary btn-sm" disabled={loading}>
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {feedback && (
        <div
          style={{
            padding: "14px 18px",
            borderRadius: "8px",
            marginBottom: "20px",
            backgroundColor: feedback.type === "success" ? "var(--status-success-bg)" : "var(--status-danger-bg)",
            border: `1px solid ${feedback.type === "success" ? "var(--status-success)" : "var(--status-danger)"}`,
            color: feedback.type === "success" ? "var(--status-success)" : "var(--status-danger)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "13.5px"
          }}
        >
          {feedback.type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Course Bar with Selection & CRUD */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
        <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "4px", flex: 1 }}>
          {courses.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCourseId(c.id)}
              className={`btn btn-sm ${selectedCourseId === c.id ? "btn-primary" : "btn-secondary"}`}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <GraduationCap size={14} />
              <span>{c.title_en}</span>
              {!c.is_published && (
                <span style={{ fontSize: "10px", opacity: 0.8, padding: "1px 5px", borderRadius: "4px", backgroundColor: "rgba(0,0,0,0.25)" }}>
                  Draft
                </span>
              )}
            </button>
          ))}
        </div>

        {currentCourse && (
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <span className={`badge ${currentCourse.is_published ? "badge-success" : "badge-danger"}`}>
              {currentCourse.is_published ? "Published" : "Archived / Draft"}
            </span>
            <button
              onClick={() =>
                setEditingCourse({
                  id: currentCourse.id,
                  slug: currentCourse.slug,
                  titleEn: currentCourse.title_en,
                  titleAr: currentCourse.title_ar,
                  descriptionEn: currentCourse.description_en || "",
                  descriptionAr: currentCourse.description_ar || "",
                  priceUsd: Number(currentCourse.price_usd || 0),
                  storageSourceType: (currentCourse.storage_source_type as any) || "mixed",
                  driveFolderUrl: currentCourse.drive_folder_url || "",
                  isPublished: currentCourse.is_published,
                  alsoListInMarketplace: true
                })
              }
              className="btn btn-secondary btn-sm"
              title="Edit Course Settings & Pricing"
            >
              <Edit2 size={13} />
              <span>Edit Course</span>
            </button>
            {confirmDeleteCourseId === currentCourse.id ? (
              <div style={{ display: "inline-flex", gap: "6px" }}>
                <button
                  onClick={() => handleDeleteCourse(currentCourse.id)}
                  className="btn btn-danger btn-sm"
                  title="Confirm Delete Course"
                >
                  Confirm?
                </button>
                <button
                  onClick={() => setConfirmDeleteCourseId(null)}
                  className="btn btn-secondary btn-sm"
                  title="Cancel Delete"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDeleteCourseId(currentCourse.id)}
                className="btn btn-danger btn-sm"
                title="Delete Course (Blocked if student enrollments exist)"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Curriculum Tree */}
      {currentCourse ? (
        <div>
          {modulesList.length > 0 ? (
            modulesList.map((mod) => (
              <div key={`${mod.moduleOrder}-${mod.moduleTitle}`} className="data-card">
                <div className="data-card-header">
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span className="badge badge-tech-blue">Module {mod.moduleOrder}</span>
                    <span style={{ fontSize: "15px", fontWeight: 700, color: "var(--admin-text-main)" }}>
                      {mod.moduleTitle}
                    </span>
                    <span style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>
                      ({mod.lessons.length} lessons)
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      setEditingLesson({
                        courseId: selectedCourseId,
                        moduleOrder: mod.moduleOrder,
                        moduleTitle: mod.moduleTitle,
                        lessonOrder: mod.lessons.length + 1,
                        titleEn: "",
                        titleAr: "",
                        descriptionEn: "",
                        descriptionAr: "",
                        summary: "",
                        sourceType: "youtube",
                        sourceId: "",
                        durationLabel: "15:00",
                        isFreePreview: false,
                        attachments: [],
                        captions: []
                      })
                    }
                    className="btn btn-secondary btn-sm"
                  >
                    <Plus size={13} />
                    <span>Add Lesson to Module</span>
                  </button>
                </div>

                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Lesson Title (EN / AR)</th>
                        <th>Video Source</th>
                        <th>Duration</th>
                        <th>Subtitles</th>
                        <th>Vault Files</th>
                        <th>Preview</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mod.lessons.map((lsn) => (
                        <tr key={lsn.id}>
                          <td style={{ fontWeight: 700, color: "var(--tech-cyan)" }}>{lsn.lesson_order}</td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{lsn.title_en}</div>
                            <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }} dir="rtl">
                              {lsn.title_ar}
                            </div>
                            {(lsn.description_en || lsn.description_ar) && (
                              <div style={{ fontSize: "11px", color: "var(--tech-cyan)", marginTop: "3px" }}>
                                Caption: {(lsn.description_en || lsn.description_ar || "").slice(0, 60)}
                              </div>
                            )}
                          </td>
                          <td>
                            <span className="badge badge-tech-blue">
                              <Video size={11} />
                              {lsn.source_type} ({lsn.source_id.slice(0, 8)}...)
                            </span>
                          </td>
                          <td style={{ fontSize: "12px" }}>{lsn.duration_label || "—"}</td>
                          <td>
                            <span className="badge badge-info">
                              <Subtitles size={11} />
                              {Array.isArray(lsn.captions_json) ? lsn.captions_json.length : 0} Tracks
                            </span>
                          </td>
                          <td>
                            <span className="badge badge-tech-blue">
                              <FileText size={11} />
                              {Array.isArray(lsn.resources_json) ? lsn.resources_json.length : 0} Files
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${lsn.is_free_preview ? "badge-success" : "badge-tech-blue"}`}>
                              {lsn.is_free_preview ? "Free Preview" : "Enrolled Only"}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: "flex", gap: "6px" }}>
                              <button
                                onClick={() =>
                                  setEditingLesson({
                                    lessonId: lsn.id,
                                    courseId: lsn.course_id,
                                    moduleOrder: lsn.module_order,
                                    moduleTitle: lsn.module_title,
                                    lessonOrder: lsn.lesson_order,
                                    titleEn: lsn.title_en,
                                    titleAr: lsn.title_ar,
                                    descriptionEn: lsn.description_en || "",
                                    descriptionAr: lsn.description_ar || "",
                                    summary: lsn.summary || "",
                                    sourceType: lsn.source_type,
                                    sourceId: lsn.source_id,
                                    durationLabel: lsn.duration_label || "",
                                    isFreePreview: lsn.is_free_preview,
                                    attachments: Array.isArray(lsn.resources_json) ? lsn.resources_json : [],
                                    captions: Array.isArray(lsn.captions_json) ? lsn.captions_json : []
                                  })
                                }
                                className="btn btn-secondary btn-sm"
                                title="Edit Lesson"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                onClick={() => handleDeleteLesson(lsn.id, lsn.title_en)}
                                className="btn btn-danger btn-sm"
                                title="Delete Lesson"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          ) : (
            <div className="data-card" style={{ padding: "48px", textAlign: "center" }}>
              <p style={{ color: "var(--admin-text-muted)", marginBottom: "16px" }}>
                No lessons found for {currentCourse.title_en}.
              </p>
              <button
                onClick={() =>
                  setEditingLesson({
                    courseId: selectedCourseId,
                    moduleOrder: 1,
                    moduleTitle: "Module 1: Orientation",
                    lessonOrder: 1,
                    titleEn: "",
                    titleAr: "",
                    summary: "",
                    sourceType: "youtube",
                    sourceId: "",
                    durationLabel: "15:00",
                    isFreePreview: false,
                    attachments: [],
                    captions: []
                  })
                }
                className="btn btn-primary btn-sm"
              >
                <Plus size={14} />
                <span>Create First Lesson</span>
              </button>
            </div>
          )}
        </div>
      ) : null}

      {/* 100% JSON-Free Lesson Modal */}
      {editingLesson && (
        <div className="modal-overlay" onClick={() => setEditingLesson(null)}>
          <div className="modal-box" style={{ maxWidth: "720px" }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {editingLesson.lessonId ? "Edit Lesson" : "Create New Lesson"}
              </div>
              <button onClick={() => setEditingLesson(null)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleSaveLesson}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Module Number</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingLesson.moduleOrder}
                    onChange={(e) => setEditingLesson({ ...editingLesson, moduleOrder: Number(e.target.value) })}
                    min={1}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Module Title</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingLesson.moduleTitle}
                    onChange={(e) => setEditingLesson({ ...editingLesson, moduleTitle: e.target.value })}
                    placeholder="e.g. Module 1: Architectural Foundations"
                    required
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Lesson Title (English)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingLesson.titleEn}
                    onChange={(e) => setEditingLesson({ ...editingLesson, titleEn: e.target.value })}
                    placeholder="e.g. Masterclass Orientation & Setup"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Lesson Title (Arabic)</label>
                  <input
                    type="text"
                    className="form-input"
                    dir="rtl"
                    value={editingLesson.titleAr}
                    onChange={(e) => setEditingLesson({ ...editingLesson, titleAr: e.target.value })}
                    placeholder="e.g. التوجيه وتجهيز بيئة العمل"
                    required
                  />
                </div>
              </div>

              {/* Video Source */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Source Type</label>
                  <select
                    className="form-select"
                    value={editingLesson.sourceType}
                    onChange={(e) => setEditingLesson({ ...editingLesson, sourceType: e.target.value as any })}
                  >
                    <option value="youtube">YouTube Unlisted</option>
                    <option value="gdrive">Google Drive</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Video ID or URL (Auto-Extracted)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingLesson.sourceId}
                    onChange={(e) => setEditingLesson({ ...editingLesson, sourceId: e.target.value })}
                    placeholder="Paste full URL or ID..."
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration Label</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingLesson.durationLabel}
                    onChange={(e) => setEditingLesson({ ...editingLesson, durationLabel: e.target.value })}
                    placeholder="18:30"
                  />
                </div>
              </div>

              {/* Interactive Subtitles Tracks Builder (Zero JSON) */}
              <div className="form-group" style={{ marginTop: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <label className="form-label" style={{ margin: 0 }}>CC Subtitle Tracks</label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingLesson({
                        ...editingLesson,
                        captions: [
                          ...editingLesson.captions,
                          { lang: "ar", label: "العربية", url: "" }
                        ]
                      })
                    }
                    className="btn btn-secondary btn-sm"
                  >
                    <Plus size={12} />
                    <span>Add Subtitle Track</span>
                  </button>
                </div>
                {editingLesson.captions.map((cap, idx) => (
                  <div key={idx} style={{ display: "flex", gap: "10px", marginBottom: "8px" }}>
                    <input
                      type="text"
                      className="form-input"
                      style={{ width: "80px" }}
                      value={cap.lang}
                      onChange={(e) => {
                        const next = [...editingLesson.captions];
                        next[idx].lang = e.target.value;
                        setEditingLesson({ ...editingLesson, captions: next });
                      }}
                      placeholder="Lang (en/ar)"
                    />
                    <input
                      type="text"
                      className="form-input"
                      style={{ width: "120px" }}
                      value={cap.label}
                      onChange={(e) => {
                        const next = [...editingLesson.captions];
                        next[idx].label = e.target.value;
                        setEditingLesson({ ...editingLesson, captions: next });
                      }}
                      placeholder="Label"
                    />
                    <input
                      type="url"
                      className="form-input"
                      style={{ flex: 1 }}
                      value={cap.url}
                      onChange={(e) => {
                        const next = [...editingLesson.captions];
                        next[idx].url = e.target.value;
                        setEditingLesson({ ...editingLesson, captions: next });
                      }}
                      placeholder="Direct .vtt URL"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = editingLesson.captions.filter((_, i) => i !== idx);
                        setEditingLesson({ ...editingLesson, captions: next });
                      }}
                      className="btn btn-danger btn-sm"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Interactive Vault Files Builder (Zero JSON) */}
              <div className="form-group" style={{ marginTop: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <label className="form-label" style={{ margin: 0 }}>Downloadable Vault Attachments (.pdf, .pptx, .zip)</label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingLesson({
                        ...editingLesson,
                        attachments: [
                          ...editingLesson.attachments,
                          { title: "Lesson Resource", url: "", type: "pdf" }
                        ]
                      })
                    }
                    className="btn btn-secondary btn-sm"
                  >
                    <Plus size={12} />
                    <span>Add Attachment</span>
                  </button>
                </div>
                {editingLesson.attachments.map((att, idx) => (
                  <div key={idx} style={{ display: "flex", gap: "10px", marginBottom: "8px" }}>
                    <input
                      type="text"
                      className="form-input"
                      style={{ width: "200px" }}
                      value={att.title}
                      onChange={(e) => {
                        const next = [...editingLesson.attachments];
                        next[idx].title = e.target.value;
                        setEditingLesson({ ...editingLesson, attachments: next });
                      }}
                      placeholder="Resource Title"
                    />
                    <input
                      type="url"
                      className="form-input"
                      style={{ flex: 1 }}
                      value={att.url}
                      onChange={(e) => {
                        const next = [...editingLesson.attachments];
                        next[idx].url = e.target.value;
                        setEditingLesson({ ...editingLesson, attachments: next });
                      }}
                      placeholder="Download URL (https://...)"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = editingLesson.attachments.filter((_, i) => i !== idx);
                        setEditingLesson({ ...editingLesson, attachments: next });
                      }}
                      className="btn btn-danger btn-sm"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Bilingual Lesson Caption / Description */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "14px" }}>
                <div className="form-group">
                  <label className="form-label">LESSON CAPTION / DESCRIPTION (ENGLISH)</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    value={editingLesson.descriptionEn}
                    onChange={(e) => setEditingLesson({ ...editingLesson, descriptionEn: e.target.value })}
                    placeholder="Optional lesson caption or summary in English..."
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">LESSON CAPTION / DESCRIPTION (ARABIC)</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    dir="rtl"
                    value={editingLesson.descriptionAr}
                    onChange={(e) => setEditingLesson({ ...editingLesson, descriptionAr: e.target.value })}
                    placeholder="وصف أو تعليق اختياري للدرس بالعربية..."
                  />
                </div>
              </div>

              {/* Free Preview Toggle */}
              <div className="form-group" style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "14px" }}>
                <input
                  type="checkbox"
                  id="freePreviewCheck"
                  checked={editingLesson.isFreePreview}
                  onChange={(e) => setEditingLesson({ ...editingLesson, isFreePreview: e.target.checked })}
                  style={{ width: "16px", height: "16px" }}
                />
                <label htmlFor="freePreviewCheck" style={{ fontSize: "13px", fontWeight: 600, color: "var(--admin-text-main)", cursor: "pointer" }}>
                  Allow as Free Preview Lesson (Unlocked for unregistered visitors)
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setEditingLesson(null)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Lesson
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Course Modal (Create / Edit / Archive) */}
      {editingCourse && (
        <div className="modal-overlay" onClick={() => setEditingCourse(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {editingCourse.id ? `Edit Course: ${editingCourse.titleEn}` : "Create New Academy Course"}
              </div>
              <button onClick={() => setEditingCourse(null)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleSaveCourse}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Course Slug (e.g. ai-web, cinematic-film)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingCourse.slug}
                    onChange={(e) => setEditingCourse({ ...editingCourse, slug: e.target.value })}
                    placeholder="unique-course-slug"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (USD)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingCourse.priceUsd}
                    onChange={(e) => setEditingCourse({ ...editingCourse, priceUsd: Number(e.target.value) })}
                    min="0"
                    step="1"
                    required
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Course Title (English)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingCourse.titleEn}
                    onChange={(e) => setEditingCourse({ ...editingCourse, titleEn: e.target.value })}
                    placeholder="e.g. AI Cinema & Filmmaking Masterclass"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Course Title (Arabic)</label>
                  <input
                    type="text"
                    className="form-input"
                    dir="rtl"
                    value={editingCourse.titleAr}
                    onChange={(e) => setEditingCourse({ ...editingCourse, titleAr: e.target.value })}
                    placeholder="مثال: ماستر كلاس صناعة الأفلام السينمائية"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Course Description (English)</label>
                <textarea
                  className="form-textarea"
                  value={editingCourse.descriptionEn}
                  onChange={(e) => setEditingCourse({ ...editingCourse, descriptionEn: e.target.value })}
                  placeholder="Summary of course curriculum and learning outcomes..."
                  rows={2}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Course Description (Arabic)</label>
                <textarea
                  className="form-textarea"
                  dir="rtl"
                  value={editingCourse.descriptionAr}
                  onChange={(e) => setEditingCourse({ ...editingCourse, descriptionAr: e.target.value })}
                  placeholder="وصف محاور الدورة والمخرجات التعليمية..."
                  rows={2}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Storage Source Type</label>
                  <select
                    className="form-select"
                    value={editingCourse.storageSourceType}
                    onChange={(e) => setEditingCourse({ ...editingCourse, storageSourceType: e.target.value as any })}
                  >
                    <option value="mixed">Mixed (YouTube + Drive)</option>
                    <option value="youtube">YouTube Unlisted</option>
                    <option value="gdrive">Google Drive</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Google Drive Vault Folder URL (Optional)</label>
                  <input
                    type="url"
                    className="form-input"
                    value={editingCourse.driveFolderUrl}
                    onChange={(e) => setEditingCourse({ ...editingCourse, driveFolderUrl: e.target.value })}
                    placeholder="https://drive.google.com/drive/folders/..."
                  />
                </div>
              </div>

              {/* Publication Status & Marketplace Sync Toggles */}
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "14px" }}>
                <div className="form-group" style={{ display: "flex", alignItems: "center", gap: "10px", margin: 0 }}>
                  <input
                    type="checkbox"
                    id="coursePublishedCheck"
                    checked={editingCourse.isPublished}
                    onChange={(e) => setEditingCourse({ ...editingCourse, isPublished: e.target.checked })}
                    style={{ width: "16px", height: "16px" }}
                  />
                  <label htmlFor="coursePublishedCheck" style={{ fontSize: "13px", fontWeight: 600, color: "var(--admin-text-main)", cursor: "pointer" }}>
                    Publish Course (Active &amp; accessible in Majara Portal)
                  </label>
                </div>

                <div className="form-group" style={{ display: "flex", alignItems: "center", gap: "10px", margin: 0 }}>
                  <input
                    type="checkbox"
                    id="courseMarketplaceCheck"
                    checked={editingCourse.alsoListInMarketplace}
                    onChange={(e) => setEditingCourse({ ...editingCourse, alsoListInMarketplace: e.target.checked })}
                    style={{ width: "16px", height: "16px" }}
                  />
                  <label htmlFor="courseMarketplaceCheck" style={{ fontSize: "13px", fontWeight: 600, color: "var(--admin-text-main)", cursor: "pointer" }}>
                    Also list in Marketplace Catalog (Syncs to marketplace_products &amp; /admin/catalog)
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setEditingCourse(null)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  {editingCourse.id ? "Save Course Changes" : "Create Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
