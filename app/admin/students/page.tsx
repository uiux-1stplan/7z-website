"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  KeyRound,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Edit2,
  BookOpen
} from "lucide-react";

interface CourseOption {
  id: string;
  slug: string;
  title_en: string;
}

interface Student {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  must_set_password: boolean;
  active_session_token?: string | null;
  last_ip?: string;
  last_login_at?: string;
  created_at: string;
  enrollments: Array<{ course_id: string; status: string }>;
  completed_lessons_count: number;
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingStudent, setEditingStudent] = useState<{
    student: Student;
    selectedCourses: string[];
  } | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin-v2/students");
      const data = await res.json();
      if (data.ok) {
        setStudents(data.students || []);
        setCourses(data.allCourses || []);
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: "Failed to load students." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleResetSession = async (studentId: string, fullName: string) => {
    if (!confirm(`Reset active session lock for ${fullName}? This will force re-login on their devices.`)) return;

    try {
      const student = students.find((s) => s.id === studentId);
      if (!student) return;

      const activeCourses = (student.enrollments || [])
        .filter((e) => e.status === "active")
        .map((e) => e.course_id);

      const res = await fetch("/api/admin-v2/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          fullName: student.full_name,
          email: student.email,
          phone: student.phone,
          courseIds: activeCourses,
          resetSession: true
        })
      });

      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: `Single-session lock cleared for ${fullName}.` });
        await fetchStudents();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleSaveMatrix = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    try {
      const res = await fetch("/api/admin-v2/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: editingStudent.student.id,
          fullName: editingStudent.student.full_name,
          email: editingStudent.student.email,
          phone: editingStudent.student.phone,
          courseIds: editingStudent.selectedCourses,
          resetSession: false
        })
      });

      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        setEditingStudent(null);
        await fetchStudents();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const filteredStudents = students.filter(
    (s) =>
      !searchQuery ||
      s.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.phone?.includes(searchQuery)
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--admin-text-main)" }}>
            Students &amp; Multi-Course Access Matrix
          </h2>
          <p style={{ fontSize: "13px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
            Single-Session Lock controls, multi-course enrollments &amp; lesson progress matrix.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <div style={{ position: "relative", minWidth: "260px" }}>
            <Search size={15} style={{ position: "absolute", left: "12px", top: "11px", color: "var(--admin-text-dim)" }} />
            <input
              type="text"
              placeholder="Search student by name, email..."
              className="form-input"
              style={{ paddingLeft: "34px", paddingRight: "12px", height: "36px", fontSize: "13px" }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button onClick={fetchStudents} className="btn btn-secondary btn-sm" disabled={loading}>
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

      {/* Table */}
      <div className="data-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Enrolled Courses</th>
                <th>Completed Lessons</th>
                <th>Session Lock Status</th>
                <th>Last Login</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((s) => {
                  const activeEnrollments = (s.enrollments || []).filter((e) => e.status === "active");

                  return (
                    <tr key={s.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{s.full_name}</div>
                        <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>{s.email}</div>
                        {s.phone && <div style={{ fontSize: "11px", color: "var(--tech-blue)" }}>{s.phone}</div>}
                      </td>
                      <td>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                          {activeEnrollments.length > 0 ? (
                            activeEnrollments.map((e, idx) => {
                              const course = courses.find((c) => c.id === e.course_id);
                              return (
                                <span key={idx} className="badge badge-tech-blue">
                                  {course?.title_en || "Enrolled"}
                                </span>
                              );
                            })
                          ) : (
                            <span style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>No active courses</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, color: "var(--admin-text-main)" }}>
                          {s.completed_lessons_count || 0}
                        </span>
                        <span style={{ fontSize: "11px", color: "var(--admin-text-dim)", marginLeft: "4px" }}>lessons</span>
                      </td>
                      <td>
                        {s.active_session_token ? (
                          <span className="badge badge-info">🔒 Locked (Active)</span>
                        ) : (
                          <span className="badge badge-success">Unlocked / Idle</span>
                        )}
                      </td>
                      <td style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>
                        {s.last_login_at ? new Date(s.last_login_at).toLocaleDateString() : "Never"}
                      </td>
                      <td style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>
                        {new Date(s.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            onClick={() =>
                              setEditingStudent({
                                student: s,
                                selectedCourses: (s.enrollments || [])
                                  .filter((e) => e.status === "active")
                                  .map((e) => e.course_id)
                              })
                            }
                            className="btn btn-secondary btn-sm"
                            title="Edit Multi-Course Access Matrix"
                          >
                            <Edit2 size={13} />
                            <span>Matrix</span>
                          </button>
                          {s.active_session_token && (
                            <button
                              onClick={() => handleResetSession(s.id, s.full_name)}
                              className="btn btn-danger btn-sm"
                              title="Clear Session Token (1-Click Reset Single-Session Lock)"
                            >
                              <KeyRound size={13} />
                              <span>Reset Session</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "40px", color: "var(--admin-text-muted)" }}>
                    No students matching search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Course Access Matrix Modal */}
      {editingStudent && (
        <div className="modal-overlay" onClick={() => setEditingStudent(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                Course Access Matrix: {editingStudent.student.full_name}
              </div>
              <button onClick={() => setEditingStudent(null)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleSaveMatrix}>
              <p style={{ fontSize: "13px", color: "var(--admin-text-muted)", marginBottom: "16px" }}>
                Toggle which courses this student has access to in Majara Academy.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" }}>
                {courses.map((course) => {
                  const isChecked = editingStudent.selectedCourses.includes(course.id);
                  return (
                    <label
                      key={course.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        padding: "12px 16px",
                        borderRadius: "8px",
                        backgroundColor: isChecked ? "var(--tech-blue-subtle)" : "var(--admin-surface)",
                        border: `1px solid ${isChecked ? "var(--tech-blue)" : "var(--admin-border)"}`,
                        cursor: "pointer"
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const nextCourses = e.target.checked
                            ? [...editingStudent.selectedCourses, course.id]
                            : editingStudent.selectedCourses.filter((id) => id !== course.id);
                          setEditingStudent({ ...editingStudent, selectedCourses: nextCourses });
                        }}
                        style={{ width: "16px", height: "16px" }}
                      />
                      <div>
                        <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--admin-text-main)" }}>
                          {course.title_en}
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>
                          Slug: {course.slug}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setEditingStudent(null)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Access Matrix
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
