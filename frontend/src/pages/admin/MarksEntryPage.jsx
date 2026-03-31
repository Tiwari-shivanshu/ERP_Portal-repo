import { useEffect, useState } from "react";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { SectionHero } from "../../components/SectionHero";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";

function normalizeApiList(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const directListKeys = ["data", "items", "results", "rows", "exams", "subjects"];

  for (const key of directListKeys) {
    if (Array.isArray(payload[key])) {
      return payload[key];
    }
  }

  const nestedObjectKeys = ["data", "result", "payload"];

  for (const key of nestedObjectKeys) {
    if (payload[key] && typeof payload[key] === "object") {
      const nestedList = normalizeApiList(payload[key]);
      if (nestedList.length > 0) {
        return nestedList;
      }
    }
  }

  return [];
}

export function MarksEntryPage() {
  const { auth } = useAuth();
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    enroll_no: "",
    exam_id: "",
    subject_id: "",
    marks_obtained: 0
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    Promise.all([
      api.get("/admin/exams", auth.token),
      api.get("/admin/subjects", auth.token)
    ])
      .then(([loadedExams, loadedSubjects]) => {
        setExams(normalizeApiList(loadedExams));
        setSubjects(normalizeApiList(loadedSubjects));
      })
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, [auth.token]);

  const loadedCounts = !loading
    ? `Exams: ${exams.length}, Subjects: ${subjects.length}`
    : "";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.enroll_no || !form.exam_id || !form.subject_id) {
      setError("Enrollment number, exam, and subject are required.");
      return;
    }

    const selectedSubject = subjects.find(
      (subject) => String(subject.subject_id) === String(form.subject_id)
    );

    if (selectedSubject && Number(form.marks_obtained) > Number(selectedSubject.max_marks)) {
      setError(`Marks cannot exceed ${selectedSubject.max_marks}.`);
      return;
    }

    try {
      await api.post(
        "/admin/marks",
        {
          enroll_no: form.enroll_no,
          exam_id: Number(form.exam_id),
          subject_id: Number(form.subject_id),
          marks_obtained: Number(form.marks_obtained)
        },
        auth.token
      );
      setSuccess(`Marks saved for enrollment ${form.enroll_no}.`);
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <div className="content-stack">
      <SectionHero
        eyebrow="Marks"
        title="Marks Entry"
        description="A dedicated form workspace for recording scores, separate from the ledger and optimized for clean operator flow."
      />

      <Feedback error={error} success={success} />

      <div className="editor-layout">
        <Panel
          title="Add or Update Marks"
          description="Use the same backend validation while making mark entry more streamlined."
        >
          {loadedCounts && <div className="panel-summary">{loadedCounts}</div>}
          {loading && <div className="empty-state">Loading exams and subjects...</div>}
          {!loading && !exams.length && (
            <div className="empty-state">Please add at least one exam first.</div>
          )}
          {!loading && !subjects.length && (
            <div className="empty-state">Please add at least one subject first.</div>
          )}

          {!loading && exams.length > 0 && subjects.length > 0 && (
            <form className="form-grid form-grid--two" onSubmit={handleSubmit}>
              <label>
                <span>Enrollment Number *</span>
                <input
                  value={form.enroll_no}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, enroll_no: event.target.value }))
                  }
                />
              </label>

              <label>
                <span>Exam *</span>
                <select
                  value={form.exam_id}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, exam_id: event.target.value }))
                  }
                >
                  <option value="">Select exam</option>
                  {exams.map((exam) => (
                    <option key={exam.exam_id} value={exam.exam_id}>
                      {exam.exam_name} (Sem {exam.semester}, {exam.year})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Subject *</span>
                <select
                  value={form.subject_id}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, subject_id: event.target.value }))
                  }
                >
                  <option value="">Select subject</option>
                  {subjects.map((subject) => (
                    <option key={subject.subject_id} value={subject.subject_id}>
                      {subject.subject_name} ({subject.subject_code}) - Max {subject.max_marks}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Marks Obtained *</span>
                <input
                  type="number"
                  min="0"
                  value={form.marks_obtained}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      marks_obtained: event.target.value
                    }))
                  }
                />
              </label>

              <button className="primary-button" type="submit">
                Submit Marks
              </button>
            </form>
          )}
        </Panel>

        <aside className="info-rail">
          <article className="info-card">
            <p className="eyebrow">Standard UX</p>
            <h4>Form-only workspace</h4>
            <p>
              Marks entry stays distinct from reporting, which makes this page feel
              more like a real admin tool and less like a mixed dashboard.
            </p>
          </article>
        </aside>
      </div>
    </div>
  );
}

