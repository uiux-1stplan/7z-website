/**
 * 7Z MAGIC — NEXUS ACADEMY ADMIN CLIENT ENGINE
 * Full-stack Course, Curriculum & Student Administration
 * Strict CSP (Zero inline code, zero inline styles)
 */

(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  let state = {
    courses: [],
    students: [],
    currentCourseId: null,
    lessons: []
  };

  const API_URL = "/api/admin/course-engine";

  let activeLessonResources = [];
  let activeLessonCaptions = [];

  function detectFileType(fileNameOrUrl) {
    const str = String(fileNameOrUrl || "").toLowerCase().split("?")[0];
    if (str.endsWith(".pptx") || str.endsWith(".ppt")) return "pptx";
    if (str.endsWith(".docx") || str.endsWith(".doc")) return "docx";
    if (str.endsWith(".xlsx") || str.endsWith(".xls") || str.endsWith(".csv")) return "xlsx";
    if (str.endsWith(".pdf")) return "pdf";
    if (str.endsWith(".zip") || str.endsWith(".rar") || str.endsWith(".7z") || str.endsWith(".tar") || str.endsWith(".gz")) return "zip";
    return "link";
  }

  function renderLessonResources() {
    const container = $("#nexus-res-tags-container");
    const hiddenInput = $("#nexus-lesson-resources");
    if (!container) return;
    container.innerHTML = "";

    if (!activeLessonResources || activeLessonResources.length === 0) {
      const note = document.createElement("small");
      note.className = "text-muted";
      note.textContent = "No attachments added yet. Choose a file or enter Title & URL above and click + Add.";
      container.appendChild(note);
    } else {
      activeLessonResources.forEach((res, idx) => {
        const pill = document.createElement("div");
        pill.className = "nexus-res-pill";

        const fType = res.fileType || detectFileType(res.name || res.url);
        const typeBadge = document.createElement("span");
        typeBadge.className = `nexus-res-type-badge badge-${fType}`;
        typeBadge.textContent = fType.toUpperCase();

        const titleSpan = document.createElement("span");
        titleSpan.className = "nexus-res-pill-title";
        titleSpan.textContent = res.name || "Attachment";
        titleSpan.title = `${res.name} (${res.url})`;

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "nexus-res-del-btn";
        delBtn.textContent = "×";
        delBtn.setAttribute("aria-label", `Remove ${res.name || "resource"}`);
        delBtn.addEventListener("click", () => {
          activeLessonResources.splice(idx, 1);
          renderLessonResources();
        });

        pill.appendChild(typeBadge);
        pill.appendChild(titleSpan);
        pill.appendChild(delBtn);
        container.appendChild(pill);
      });
    }

    if (hiddenInput) {
      hiddenInput.value = JSON.stringify(activeLessonResources);
    }
  }

  function renderLessonCaptions() {
    const container = $("#nexus-cap-tags-container");
    const hiddenInput = $("#nexus-lesson-captions");
    if (!container) return;
    container.innerHTML = "";

    if (!activeLessonCaptions || activeLessonCaptions.length === 0) {
      const note = document.createElement("small");
      note.className = "text-muted";
      note.textContent = "No subtitle tracks added yet. Choose language and enter URL or paste raw text above.";
      container.appendChild(note);
    } else {
      activeLessonCaptions.forEach((cap, idx) => {
        const pill = document.createElement("div");
        pill.className = "nexus-cap-pill";

        const langBadge = document.createElement("span");
        langBadge.className = "nexus-cap-lang-badge";
        langBadge.textContent = (cap.lang || "en").toUpperCase();

        const labelSpan = document.createElement("span");
        labelSpan.className = "nexus-cap-label";
        labelSpan.textContent = cap.label || cap.lang;

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "nexus-cap-del-btn";
        delBtn.textContent = "×";
        delBtn.setAttribute("aria-label", `Remove ${cap.label || "track"}`);
        delBtn.addEventListener("click", () => {
          activeLessonCaptions.splice(idx, 1);
          renderLessonCaptions();
        });

        pill.appendChild(langBadge);
        pill.appendChild(labelSpan);
        pill.appendChild(delBtn);
        container.appendChild(pill);
      });
    }

    if (hiddenInput) {
      hiddenInput.value = JSON.stringify(activeLessonCaptions);
    }
  }

  // Toast feedback helper
  function notify(message, isError = false) {
    const existing = $("#nexus-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.id = "nexus-toast";
    toast.className = `admin-toast ${isError ? "toast-error" : "toast-success"}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("toast-fadeout");
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  }

  // Extract video ID helper for YouTube & Google Drive
  function extractVideoMeta(input, preferredType = null) {
    const raw = String(input || "").trim();
    if (!raw) return { sourceType: "youtube", sourceId: "" };

    if (preferredType === "gdrive" || raw.includes("drive.google.com")) {
      const match = raw.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
                    raw.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
                    raw.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
      return {
        sourceType: "gdrive",
        sourceId: match ? match[1] : raw
      };
    }

    const ytMatch = raw.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/) ||
                    raw.match(/^([\w-]{11})$/);
    return {
      sourceType: "youtube",
      sourceId: ytMatch ? ytMatch[1] : raw
    };
  }

  async function apiPost(action, payload = {}) {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...payload })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
  }

  // Load courses & students
  async function loadNexusData() {
    try {
      const res = await fetch(`${API_URL}?action=nexus-data`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.courses = data.courses || [];
      state.students = data.students || [];

      // Update counters
      const courseCountEl = $("#nexus-courses-count");
      const studentCountEl = $("#nexus-students-count");
      if (courseCountEl) courseCountEl.textContent = state.courses.length;
      if (studentCountEl) studentCountEl.textContent = state.students.length;

      renderCourses();
      populateCourseSelects();
      renderStudents();

      if (state.courses.length > 0 && !state.currentCourseId) {
        state.currentCourseId = state.courses[0].id;
        loadLessons(state.currentCourseId);
      }
    } catch (err) {
      console.error("[Nexus Admin] Failed to load data:", err);
      notify("Failed to load Nexus Academy data: " + err.message, true);
    }
  }

  // Load lessons for a specific course
  async function loadLessons(courseId) {
    if (!courseId) {
      state.currentCourseId = null;
      state.lessons = [];
      const lessonCountEl = $("#nexus-lessons-count");
      if (lessonCountEl) lessonCountEl.textContent = 0;
      const titleEl = $("#nexus-current-course-title");
      if (titleEl) titleEl.textContent = "Curriculum Structure";
      renderLessons();
      return;
    }

    state.currentCourseId = courseId;
    try {
      const res = await fetch(`${API_URL}?action=nexus-lessons&courseId=${encodeURIComponent(courseId)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.lessons = data.lessons || [];

      const lessonCountEl = $("#nexus-lessons-count");
      if (lessonCountEl) lessonCountEl.textContent = state.lessons.length;

      const currentCourse = state.courses.find(c => String(c.id) === String(courseId) || String(c.slug) === String(courseId));
      const titleEl = $("#nexus-current-course-title");
      if (titleEl && currentCourse) {
        titleEl.textContent = `Curriculum: ${currentCourse.title_en || currentCourse.title_ar}`;
      }

      renderLessons();
    } catch (err) {
      console.error("[Nexus Admin] Failed to load lessons:", err);
      notify("Failed to load lessons: " + err.message, true);
    }
  }

  // 1. Render Courses Table
  function renderCourses() {
    const tbody = $("#nexus-courses-tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    if (state.courses.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7">
            <div class="nexus-empty-state-card">
              <span class="nexus-empty-state-icon">🎬</span>
              <h4 class="nexus-empty-state-title">No Masterclasses Created Yet</h4>
              <p class="nexus-empty-state-desc">Get started by creating your first cinematic masterclass. You can set pricing, Drive repository links, and marketplace associations.</p>
              <button type="button" class="button button-primary" id="nexus-empty-create-course-btn">+ Create First Masterclass</button>
            </div>
          </td>
        </tr>
      `;
      $("#nexus-empty-create-course-btn")?.addEventListener("click", () => openCourseDialog());
      return;
    }

    state.courses.forEach(c => {
      const tr = document.createElement("tr");

      const tdCourse = document.createElement("td");
      const titleBold = document.createElement("strong");
      titleBold.textContent = c.title_en || c.title_ar;
      const titleSub = document.createElement("small");
      titleSub.className = "d-block text-muted";
      titleSub.textContent = c.title_ar;
      tdCourse.appendChild(titleBold);
      tdCourse.appendChild(titleSub);

      const tdSlug = document.createElement("td");
      const codeSlug = document.createElement("code");
      codeSlug.textContent = c.slug;
      tdSlug.appendChild(codeSlug);

      const tdPrice = document.createElement("td");
      tdPrice.textContent = `$${Number(c.price_usd || 0).toFixed(2)}`;

      const tdLessons = document.createElement("td");
      const btnViewLessons = document.createElement("button");
      btnViewLessons.type = "button";
      btnViewLessons.className = "button button-secondary button-small";
      btnViewLessons.textContent = "View Lessons ↗";
      btnViewLessons.addEventListener("click", () => {
        selectSubTab("lessons");
        const select = $("#nexus-lessons-course-select");
        if (select) select.value = c.id;
        loadLessons(c.id);
      });
      tdLessons.appendChild(btnViewLessons);

      const tdDrive = document.createElement("td");
      const sourceType = c.storage_source_type || (c.drive_folder_url ? "gdrive" : "mixed");
      const badgeSource = document.createElement("span");
      if (sourceType === "youtube") {
        badgeSource.className = "tag tag-sky mr-1";
        badgeSource.textContent = "YouTube";
      } else if (sourceType === "gdrive") {
        badgeSource.className = "tag tag-sky mr-1";
        badgeSource.textContent = "Google Drive";
      } else {
        badgeSource.className = "tag tag-emerald mr-1";
        badgeSource.textContent = "Hybrid";
      }
      tdDrive.appendChild(badgeSource);

      if (c.drive_folder_url) {
        const linkVault = document.createElement("a");
        linkVault.href = c.drive_folder_url;
        linkVault.target = "_blank";
        linkVault.rel = "noopener noreferrer";
        linkVault.className = "button button-secondary button-small";
        linkVault.textContent = "Vault ↗";
        tdDrive.appendChild(linkVault);
      } else {
        const spanNoVault = document.createElement("span");
        spanNoVault.className = "text-muted";
        spanNoVault.textContent = "—";
        tdDrive.appendChild(spanNoVault);
      }

      const tdStatus = document.createElement("td");
      const tagStatus = document.createElement("span");
      tagStatus.className = c.is_published ? "tag tag-emerald" : "tag tag-slate";
      tagStatus.textContent = c.is_published ? "Published" : "Draft";
      tdStatus.appendChild(tagStatus);

      const tdActions = document.createElement("td");
      const btnEdit = document.createElement("button");
      btnEdit.type = "button";
      btnEdit.className = "button button-secondary button-small mr-1";
      btnEdit.textContent = "Edit";
      btnEdit.addEventListener("click", () => openCourseDialog(c));

      const btnDelete = document.createElement("button");
      btnDelete.type = "button";
      btnDelete.className = "button button-danger button-small";
      btnDelete.textContent = "Delete";
      btnDelete.addEventListener("click", async () => {
        if (!confirm(`Are you sure you want to delete course "${c.title_en || c.title_ar}" and all its lessons?`)) return;
        try {
          await apiPost("delete-nexus-course", { id: c.id });
          notify("Course deleted successfully");
          loadNexusData();
        } catch (err) {
          notify("Delete failed: " + err.message, true);
        }
      });

      tdActions.appendChild(btnEdit);
      tdActions.appendChild(btnDelete);

      tr.appendChild(tdCourse);
      tr.appendChild(tdSlug);
      tr.appendChild(tdPrice);
      tr.appendChild(tdLessons);
      tr.appendChild(tdDrive);
      tr.appendChild(tdStatus);
      tr.appendChild(tdActions);

      tbody.appendChild(tr);
    });
  }

  // Populate course dropdowns
  function populateCourseSelects() {
    const lessonCourseSelect = $("#nexus-lessons-course-select");
    const studentCourseSelect = $("#nexus-student-course-select");

    if (lessonCourseSelect) {
      const prevVal = lessonCourseSelect.value || state.currentCourseId;
      lessonCourseSelect.innerHTML = "";

      const defaultOpt = document.createElement("option");
      defaultOpt.value = "";
      defaultOpt.textContent = "-- Select a Masterclass Course --";
      lessonCourseSelect.appendChild(defaultOpt);

      state.courses.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = `${c.title_en || c.title_ar} (${c.slug})`;
        lessonCourseSelect.appendChild(opt);
      });

      if (prevVal && state.courses.some(c => String(c.id) === String(prevVal))) {
        lessonCourseSelect.value = prevVal;
      } else if (state.courses.length > 0) {
        lessonCourseSelect.value = state.courses[0].id;
        state.currentCourseId = state.courses[0].id;
        loadLessons(state.currentCourseId);
      }
    }

    if (studentCourseSelect) {
      studentCourseSelect.innerHTML = "";
      state.courses.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = `${c.title_en || c.title_ar} (${c.slug})`;
        studentCourseSelect.appendChild(opt);
      });
    }
  }

  // 2. Render Lessons Table
  function renderLessons() {
    const tbody = $("#nexus-lessons-tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    if (!state.currentCourseId) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8">
            <div class="nexus-empty-state-card">
              <span class="nexus-empty-state-icon">📚</span>
              <h4 class="nexus-empty-state-title">No Course Selected</h4>
              <p class="nexus-empty-state-desc">Select a masterclass course from the dropdown above to view or construct its curriculum modules and video lessons.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    if (state.lessons.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8">
            <div class="nexus-empty-state-card">
              <span class="nexus-empty-state-icon">🎥</span>
              <h4 class="nexus-empty-state-title">Curriculum is Empty</h4>
              <p class="nexus-empty-state-desc">This masterclass does not have any lessons yet. Add your first lesson, paste a YouTube Unlisted or Google Drive video link, and attach resources.</p>
              <button type="button" class="button button-primary" id="nexus-empty-create-lesson-btn">+ Add First Lesson</button>
            </div>
          </td>
        </tr>
      `;
      $("#nexus-empty-create-lesson-btn")?.addEventListener("click", () => openLessonDialog());
      return;
    }

    state.lessons.forEach(l => {
      const tr = document.createElement("tr");

      const tdOrder = document.createElement("td");
      tdOrder.textContent = `${l.module_order}.${l.lesson_order}`;

      const tdModule = document.createElement("td");
      tdModule.textContent = l.module_title;

      const tdTitle = document.createElement("td");
      const titleStrong = document.createElement("strong");
      titleStrong.textContent = l.title_en || l.title_ar;
      const titleSub = document.createElement("small");
      titleSub.className = "d-block text-muted";
      titleSub.textContent = l.title_ar;
      tdTitle.appendChild(titleStrong);
      tdTitle.appendChild(titleSub);

      const tdSource = document.createElement("td");
      const tagSource = document.createElement("span");
      tagSource.className = l.source_type === "youtube" ? "tag tag-sky" : "tag tag-sky";
      tagSource.textContent = l.source_type === "youtube" ? "YouTube" : "Google Drive";
      tdSource.appendChild(tagSource);

      const tdSourceId = document.createElement("td");
      const codeId = document.createElement("code");
      codeId.textContent = l.source_id;
      tdSourceId.appendChild(codeId);

      const tdDuration = document.createElement("td");
      tdDuration.textContent = l.duration_label || "—";

      const tdPreview = document.createElement("td");
      const tagPrev = document.createElement("span");
      tagPrev.className = l.is_free_preview ? "tag tag-emerald" : "tag tag-slate";
      tagPrev.textContent = l.is_free_preview ? "Free Preview" : "Protected";
      tdPreview.appendChild(tagPrev);

      const tdActions = document.createElement("td");
      const btnEdit = document.createElement("button");
      btnEdit.type = "button";
      btnEdit.className = "button button-secondary button-small mr-1";
      btnEdit.textContent = "Edit";
      btnEdit.addEventListener("click", () => openLessonDialog(l));

      const btnDelete = document.createElement("button");
      btnDelete.type = "button";
      btnDelete.className = "button button-danger button-small";
      btnDelete.textContent = "Delete";
      btnDelete.addEventListener("click", async () => {
        if (!confirm(`Delete lesson "${l.title_en || l.title_ar}"?`)) return;
        try {
          await apiPost("delete-nexus-lesson", { id: l.id });
          notify("Lesson deleted");
          loadLessons(state.currentCourseId);
        } catch (err) {
          notify("Delete failed: " + err.message, true);
        }
      });

      tdActions.appendChild(btnEdit);
      tdActions.appendChild(btnDelete);

      tr.appendChild(tdOrder);
      tr.appendChild(tdModule);
      tr.appendChild(tdTitle);
      tr.appendChild(tdSource);
      tr.appendChild(tdSourceId);
      tr.appendChild(tdDuration);
      tr.appendChild(tdPreview);
      tr.appendChild(tdActions);

      tbody.appendChild(tr);
    });
  }

  // 3. Render Students Table
  function renderStudents(filterTerm = "") {
    const tbody = $("#nexus-students-tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    let list = state.students || [];
    if (filterTerm) {
      const q = filterTerm.toLowerCase();
      list = list.filter(s =>
        (s.full_name || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.phone || "").toLowerCase().includes(q)
      );
    }

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6">
            <div class="nexus-empty-state-card">
              <span class="nexus-empty-state-icon">🎓</span>
              <h4 class="nexus-empty-state-title">${filterTerm ? "No Students Matching Search" : "No Enrolled Students Yet"}</h4>
              <p class="nexus-empty-state-desc">${filterTerm ? "Try searching by another name, email address, or phone number." : "Students enrolled via Marketplace will automatically appear here. You can also manually enroll students and grant instant portal access."}</p>
              ${filterTerm ? "" : '<button type="button" class="button button-primary" id="nexus-empty-create-student-btn">+ Enroll First Student</button>'}
            </div>
          </td>
        </tr>
      `;
      $("#nexus-empty-create-student-btn")?.addEventListener("click", () => openStudentDialog());
      return;
    }

    list.forEach(s => {
      const tr = document.createElement("tr");

      const tdName = document.createElement("td");
      const strongName = document.createElement("strong");
      strongName.textContent = s.full_name || "Student";
      tdName.appendChild(strongName);

      const tdEmail = document.createElement("td");
      const spanEmail = document.createElement("span");
      spanEmail.textContent = s.email;
      const btnCopyEmail = document.createElement("button");
      btnCopyEmail.type = "button";
      btnCopyEmail.className = "button button-secondary button-small ml-2";
      btnCopyEmail.title = "Copy email for Google Drive sharing";
      btnCopyEmail.textContent = "Copy 📋";
      btnCopyEmail.addEventListener("click", () => {
        navigator.clipboard.writeText(s.email).then(() => {
          btnCopyEmail.textContent = "Copied! ✓";
          setTimeout(() => { btnCopyEmail.textContent = "Copy 📋"; }, 2000);
          notify(`Copied email for Google Drive: ${s.email}`);
        }).catch(() => {
          notify("Clipboard access denied", true);
        });
      });
      tdEmail.appendChild(spanEmail);
      tdEmail.appendChild(btnCopyEmail);

      const tdPhone = document.createElement("td");
      tdPhone.textContent = s.phone || "—";

      const tdEnrollments = document.createElement("td");
      const enrollments = s.enrollments || [];
      if (enrollments.length === 0) {
        const spanNone = document.createElement("span");
        spanNone.className = "tag tag-slate";
        spanNone.textContent = "Not Enrolled";
        tdEnrollments.appendChild(spanNone);
      } else {
        enrollments.forEach(en => {
          const badge = document.createElement("span");
          badge.className = `tag ${en.status === "active" ? "tag-emerald" : "tag-sky"} mr-1 mb-1 pointer`;
          badge.textContent = `${en.course_slug || en.course_title_en || en.course_id} (${en.status})`;
          badge.title = "Click to toggle Active / Suspended";
          badge.addEventListener("click", async () => {
            const nextStatus = en.status === "active" ? "suspended" : "active";
            try {
              await apiPost("toggle-nexus-enrollment", {
                studentId: s.id,
                courseId: en.course_id,
                status: nextStatus
              });
              notify(`Course enrollment set to ${nextStatus}`);
              loadNexusData();
            } catch (err) {
              notify("Toggle failed: " + err.message, true);
            }
          });
          tdEnrollments.appendChild(badge);
        });
      }

      const tdSession = document.createElement("td");
      const tagSess = document.createElement("span");
      tagSess.className = s.active_session_token ? "tag tag-sky" : "tag tag-slate";
      tagSess.textContent = s.active_session_token ? "1 Session Active" : "No Active Device";
      tdSession.appendChild(tagSess);

      const tdActions = document.createElement("td");
      const btnActivate = document.createElement("button");
      btnActivate.type = "button";
      btnActivate.className = "button button-secondary button-small mr-1";
      btnActivate.textContent = "Send Activation ✉";
      btnActivate.title = "Email student activation / password setup link";
      btnActivate.addEventListener("click", async () => {
        try {
          btnActivate.disabled = true;
          const res = await apiPost("send-student-activation", { studentId: s.id });
          notify("Activation email sent successfully to " + s.email);
        } catch (err) {
          notify("Email dispatch error: " + err.message, true);
        } finally {
          btnActivate.disabled = false;
        }
      });

      const btnEdit = document.createElement("button");
      btnEdit.type = "button";
      btnEdit.className = "button button-secondary button-small mr-1";
      btnEdit.textContent = "Edit";
      btnEdit.addEventListener("click", () => openStudentDialog(s));

      const btnDelete = document.createElement("button");
      btnDelete.type = "button";
      btnDelete.className = "button button-danger button-small";
      btnDelete.textContent = "Delete";
      btnDelete.addEventListener("click", async () => {
        if (!confirm(`Delete student account for "${s.full_name} (${s.email})"?`)) return;
        try {
          await apiPost("delete-nexus-student", { id: s.id });
          notify("Student deleted");
          loadNexusData();
        } catch (err) {
          notify("Delete failed: " + err.message, true);
        }
      });

      tdActions.appendChild(btnActivate);
      tdActions.appendChild(btnEdit);
      tdActions.appendChild(btnDelete);

      tr.appendChild(tdName);
      tr.appendChild(tdEmail);
      tr.appendChild(tdPhone);
      tr.appendChild(tdEnrollments);
      tr.appendChild(tdSession);
      tr.appendChild(tdActions);

      tbody.appendChild(tr);
    });
  }

  // Dialog Helpers
  function openCourseDialog(course = null) {
    const dialog = $("#nexus-course-dialog");
    if (!dialog) return;

    $("#nexus-course-id").value = course?.id || "";
    $("#nexus-course-title-en").value = course?.title_en || "";
    $("#nexus-course-title-ar").value = course?.title_ar || "";
    $("#nexus-course-slug").value = course?.slug || "";
    $("#nexus-course-price").value = course?.price_usd ?? 250;
    const srcTypeSelect = $("#nexus-course-source-type");
    if (srcTypeSelect) srcTypeSelect.value = course?.storage_source_type || "mixed";
    $("#nexus-course-drive").value = course?.drive_folder_url || "";
    $("#nexus-course-cover").value = course?.cover_image || "/media/posters/film/1.webp";
    $("#nexus-course-desc-ar").value = course?.description_ar || "";
    $("#nexus-course-desc-en").value = course?.description_en || "";
    $("#nexus-course-published").checked = course ? Boolean(course.is_published) : true;

    $("#nexus-course-dialog-title").textContent = course ? "Edit Masterclass" : "Create New Masterclass";
    dialog.showModal();
  }

  function openLessonDialog(lesson = null) {
    const dialog = $("#nexus-lesson-dialog");
    if (!dialog) return;

    $("#nexus-lesson-id").value = lesson?.id || "";
    $("#nexus-lesson-course-id").value = lesson?.course_id || state.currentCourseId || "";
    $("#nexus-lesson-mod-order").value = lesson?.module_order || 1;
    $("#nexus-lesson-mod-title").value = lesson?.module_title || "Module 1";
    $("#nexus-lesson-order").value = lesson?.lesson_order || 1;
    $("#nexus-lesson-title-en").value = lesson?.title_en || "";
    $("#nexus-lesson-title-ar").value = lesson?.title_ar || "";
    $("#nexus-lesson-source-type").value = lesson?.source_type || "youtube";
    $("#nexus-lesson-source-id").value = lesson?.source_id || "";
    $("#nexus-lesson-duration").value = lesson?.duration_label || "15:00";
    $("#nexus-lesson-summary").value = lesson?.summary || "";
    $("#nexus-lesson-preview").checked = Boolean(lesson?.is_free_preview);

    // Initialize visual zero-JSON subtitles builder
    activeLessonCaptions = Array.isArray(lesson?.captions_json) ? [...lesson.captions_json] : [];
    renderLessonCaptions();
    const capLabelInput = $("#nexus-cap-label-input");
    const capUrlInput = $("#nexus-cap-url-input");
    const capTextInput = $("#nexus-cap-text-input");
    if (capLabelInput) capLabelInput.value = "";
    if (capUrlInput) capUrlInput.value = "";
    if (capTextInput) capTextInput.value = "";

    // Initialize visual zero-JSON resource builder
    activeLessonResources = Array.isArray(lesson?.resources_json) ? [...lesson.resources_json] : [];
    renderLessonResources();
    const resNameInput = $("#nexus-res-name-input");
    const resUrlInput = $("#nexus-res-url-input");
    if (resNameInput) resNameInput.value = "";
    if (resUrlInput) resUrlInput.value = "";

    const helperText = $("#nexus-lesson-source-helper");
    if (helperText) helperText.textContent = lesson?.source_id ? `Source ID: ${lesson.source_id}` : "";

    $("#nexus-lesson-dialog-title").textContent = lesson ? "Edit Lesson" : "Add Lesson to Curriculum";
    dialog.showModal();
  }

  function openStudentDialog(student = null) {
    const dialog = $("#nexus-student-dialog");
    if (!dialog) return;

    $("#nexus-student-id").value = student?.id || "";
    $("#nexus-student-name").value = student?.full_name || "";
    $("#nexus-student-email").value = student?.email || "";
    $("#nexus-student-phone").value = student?.phone || "";
    $("#nexus-student-password").value = "";
    $("#nexus-student-activation").checked = true;

    // Render Student Multi-Course Access Matrix
    const matrixContainer = $("#nexus-student-matrix-container");
    if (matrixContainer) {
      matrixContainer.innerHTML = "";
      const studentEnrollments = student?.enrollments || [];
      const enrolledCourseIds = new Set(
        studentEnrollments
          .filter(e => e.status !== "suspended")
          .map(e => String(e.course_id))
      );

      if (state.courses.length === 0) {
        matrixContainer.innerHTML = '<small class="text-muted">No courses available yet. Create masterclass courses first.</small>';
      } else {
        state.courses.forEach(course => {
          const isEnrolled = enrolledCourseIds.has(String(course.id));
          const row = document.createElement("div");
          row.className = "nexus-matrix-row";

          const info = document.createElement("div");
          info.className = "nexus-matrix-course-info";
          const title = document.createElement("strong");
          title.textContent = course.title_en || course.title_ar;
          const slug = document.createElement("code");
          slug.textContent = course.slug;
          info.appendChild(title);
          info.appendChild(slug);

          const toggleWrap = document.createElement("div");
          toggleWrap.className = "nexus-matrix-toggle-wrap";

          const statusBadge = document.createElement("span");
          statusBadge.className = `tag ${isEnrolled ? "tag-emerald" : "tag-slate"} nexus-matrix-status-badge`;
          statusBadge.textContent = isEnrolled ? "Granted" : "Revoked";

          const switchLabel = document.createElement("label");
          switchLabel.className = "nexus-switch";

          const input = document.createElement("input");
          input.type = "checkbox";
          input.className = "nexus-matrix-toggle";
          input.dataset.courseId = course.id;
          input.checked = isEnrolled;
          input.addEventListener("change", () => {
            const checked = input.checked;
            statusBadge.className = `tag ${checked ? "tag-emerald" : "tag-slate"} nexus-matrix-status-badge`;
            statusBadge.textContent = checked ? "Granted" : "Revoked";
          });

          const slider = document.createElement("span");
          slider.className = "nexus-slider";

          switchLabel.appendChild(input);
          switchLabel.appendChild(slider);

          toggleWrap.appendChild(statusBadge);
          toggleWrap.appendChild(switchLabel);

          row.appendChild(info);
          row.appendChild(toggleWrap);
          matrixContainer.appendChild(row);
        });
      }
    }

    $("#nexus-student-dialog-title").textContent = student ? "Edit Student Record & Permissions" : "Enroll New Student";
    dialog.showModal();
  }

  // Sub-tab switcher
  function selectSubTab(tabName) {
    const tabs = {
      courses: { btn: $("#nexus-sub-courses-tab"), panel: $("#nexus-courses-subpanel") },
      lessons: { btn: $("#nexus-sub-lessons-tab"), panel: $("#nexus-lessons-subpanel") },
      students: { btn: $("#nexus-sub-students-tab"), panel: $("#nexus-students-subpanel") }
    };

    Object.keys(tabs).forEach(k => {
      const item = tabs[k];
      if (!item.btn || !item.panel) return;
      const isTarget = k === tabName;
      item.btn.classList.toggle("active", isTarget);
      item.btn.classList.toggle("is-active", isTarget);
      item.btn.setAttribute("aria-selected", isTarget ? "true" : "false");
      item.panel.hidden = !isTarget;
      item.panel.classList.toggle("hidden", !isTarget);
    });
  }

  // Initialize event listeners cleanly (No inline code)
  function init() {
    // 1. Sub-nav tabs
    $("#nexus-sub-courses-tab")?.addEventListener("click", () => selectSubTab("courses"));
    $("#nexus-sub-lessons-tab")?.addEventListener("click", () => selectSubTab("lessons"));
    $("#nexus-sub-students-tab")?.addEventListener("click", () => selectSubTab("students"));

    // 2. Action buttons
    $("#nexus-refresh-btn")?.addEventListener("click", loadNexusData);
    $("#nexus-add-course-btn")?.addEventListener("click", () => openCourseDialog());
    $("#nexus-add-student-btn")?.addEventListener("click", () => openStudentDialog());
    $("#nexus-add-lesson-btn")?.addEventListener("click", () => openLessonDialog());

    // 3. Lessons course selector
    $("#nexus-lessons-course-select")?.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val) {
        loadLessons(val);
      } else {
        loadLessons(null);
      }
    });

    // 4. Student search input
    $("#nexus-student-search")?.addEventListener("input", (e) => {
      renderStudents(e.target.value);
    });

    // 5. Visual Resource Builder + Add button
    $("#nexus-res-add-btn")?.addEventListener("click", () => {
      const nameInput = $("#nexus-res-name-input");
      const urlInput = $("#nexus-res-url-input");
      const name = (nameInput?.value || "").trim();
      const url = (urlInput?.value || "").trim();

      if (!name || !url) {
        notify("Please provide both resource title and URL", true);
        return;
      }

      const fType = detectFileType(name || url);
      activeLessonResources.push({ name, url, fileType: fType });
      if (nameInput) nameInput.value = "";
      if (urlInput) urlInput.value = "";
      renderLessonResources();
    });

    // 5b. Local File Picker & Uploader
    $("#nexus-res-browse-btn")?.addEventListener("click", () => {
      $("#nexus-res-file-picker")?.click();
    });

    $("#nexus-res-file-picker")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const browseBtn = $("#nexus-res-browse-btn");
      if (browseBtn) browseBtn.textContent = "Processing...";

      const nameInput = $("#nexus-res-name-input");
      const urlInput = $("#nexus-res-url-input");
      if (nameInput && !nameInput.value) {
        nameInput.value = file.name;
      }

      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result;
        try {
          const res = await apiPost("upload-lesson-asset", {
            fileName: file.name,
            fileData: base64Data
          });
          if (res?.fileUrl && urlInput) {
            urlInput.value = res.fileUrl;
          } else if (urlInput) {
            urlInput.value = base64Data;
          }
          notify(`File attached: ${file.name}`);
        } catch (err) {
          if (urlInput) urlInput.value = base64Data;
          notify(`Using local file payload: ${file.name}`);
        } finally {
          if (browseBtn) browseBtn.textContent = "📁 Choose File";
        }
      };
      reader.onerror = () => {
        notify("Failed to read file from disk", true);
        if (browseBtn) browseBtn.textContent = "📁 Choose File";
      };
      reader.readAsDataURL(file);
    });

    // 5c. Subtitles & Captions Track Add Button
    $("#nexus-cap-add-btn")?.addEventListener("click", () => {
      const lang = $("#nexus-cap-lang-select")?.value || "en";
      const labelInput = $("#nexus-cap-label-input");
      const urlInput = $("#nexus-cap-url-input");
      const textInput = $("#nexus-cap-text-input");

      const label = (labelInput?.value || "").trim() || (lang === "ar" ? "العربية [CC]" : "English [CC]");
      let url = (urlInput?.value || "").trim();
      const rawText = (textInput?.value || "").trim();

      if (!url && !rawText) {
        notify("Please enter a subtitle URL (.vtt/.srt) or paste subtitle text", true);
        return;
      }

      if (!url && rawText) {
        let vttText = rawText;
        if (!vttText.startsWith("WEBVTT")) {
          vttText = "WEBVTT\n\n" + vttText;
        }
        url = "data:text/vtt;charset=utf-8," + encodeURIComponent(vttText);
      }

      activeLessonCaptions.push({ lang, label, url });
      if (labelInput) labelInput.value = "";
      if (urlInput) urlInput.value = "";
      if (textInput) textInput.value = "";
      renderLessonCaptions();
      notify(`Added subtitle track: ${label} (${lang})`);
    });

    // 6. Live video source extractor on input
    $("#nexus-lesson-source-id")?.addEventListener("input", (e) => {
      const prefType = $("#nexus-lesson-source-type")?.value || null;
      const meta = extractVideoMeta(e.target.value, prefType);
      const helper = $("#nexus-lesson-source-helper");
      if (helper) {
        helper.textContent = meta.sourceId ? `Detected ${meta.sourceType.toUpperCase()} ID: ${meta.sourceId}` : "";
      }
    });

    // 7. Course Form Submission
    $("#nexus-course-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        id: $("#nexus-course-id").value || undefined,
        title_en: $("#nexus-course-title-en").value,
        title_ar: $("#nexus-course-title-ar").value,
        slug: $("#nexus-course-slug").value,
        price_usd: Number($("#nexus-course-price").value || 0),
        storage_source_type: $("#nexus-course-source-type")?.value || "mixed",
        drive_folder_url: $("#nexus-course-drive").value,
        cover_image: $("#nexus-course-cover").value,
        description_ar: $("#nexus-course-desc-ar").value,
        description_en: $("#nexus-course-desc-en").value,
        is_published: $("#nexus-course-published").checked
      };
      try {
        await apiPost("save-nexus-course", payload);
        notify("Course saved successfully!");
        $("#nexus-course-dialog")?.close();
        loadNexusData();
      } catch (err) {
        notify("Failed to save course: " + err.message, true);
      }
    });

    $("#nexus-course-cancel")?.addEventListener("click", () => {
      $("#nexus-course-dialog")?.close();
    });
    $("#nexus-course-close-btn")?.addEventListener("click", () => {
      $("#nexus-course-dialog")?.close();
    });

    // 8. Lesson Form Submission
    $("#nexus-lesson-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      let resJson = [];
      try {
        resJson = JSON.parse($("#nexus-lesson-resources").value || "[]");
      } catch {
        resJson = activeLessonResources || [];
      }

      let capJson = [];
      try {
        capJson = JSON.parse($("#nexus-lesson-captions")?.value || "[]");
      } catch {
        capJson = activeLessonCaptions || [];
      }

      const payload = {
        id: $("#nexus-lesson-id").value || undefined,
        course_id: $("#nexus-lesson-course-id").value || state.currentCourseId,
        module_order: Number($("#nexus-lesson-mod-order").value || 1),
        module_title: $("#nexus-lesson-mod-title").value,
        lesson_order: Number($("#nexus-lesson-order").value || 1),
        title_en: $("#nexus-lesson-title-en").value,
        title_ar: $("#nexus-lesson-title-ar").value,
        source_type: $("#nexus-lesson-source-type").value,
        source_id: $("#nexus-lesson-source-id").value,
        duration_label: $("#nexus-lesson-duration").value,
        summary: $("#nexus-lesson-summary").value,
        captions_json: capJson,
        resources_json: resJson,
        is_free_preview: $("#nexus-lesson-preview").checked
      };

      try {
        await apiPost("save-nexus-lesson", payload);
        notify("Lesson saved successfully!");
        $("#nexus-lesson-dialog")?.close();
        loadLessons(payload.course_id);
      } catch (err) {
        notify("Failed to save lesson: " + err.message, true);
      }
    });

    $("#nexus-lesson-cancel")?.addEventListener("click", () => {
      $("#nexus-lesson-dialog")?.close();
    });
    $("#nexus-lesson-close-btn")?.addEventListener("click", () => {
      $("#nexus-lesson-dialog")?.close();
    });

    // 9. Student Form Submission
    $("#nexus-student-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const toggles = $$(".nexus-matrix-toggle");
      const permissions = toggles.map(input => ({
        courseId: input.dataset.courseId,
        granted: Boolean(input.checked)
      }));

      const payload = {
        id: $("#nexus-student-id").value || undefined,
        full_name: $("#nexus-student-name").value,
        email: $("#nexus-student-email").value,
        phone: $("#nexus-student-phone").value,
        permissions,
        password: $("#nexus-student-password").value || undefined,
        sendActivation: $("#nexus-student-activation").checked
      };

      try {
        await apiPost("save-nexus-student", payload);
        notify("Student record & course permissions saved!");
        $("#nexus-student-dialog")?.close();
        loadNexusData();
      } catch (err) {
        notify("Failed to save student: " + err.message, true);
      }
    });

    $("#nexus-student-cancel")?.addEventListener("click", () => {
      $("#nexus-student-dialog")?.close();
    });
    $("#nexus-student-close-btn")?.addEventListener("click", () => {
      $("#nexus-student-dialog")?.close();
    });

    // Load initial data
    loadNexusData();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
