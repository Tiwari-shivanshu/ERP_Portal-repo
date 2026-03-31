import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";

const initialForm = {
  exam_name: "",
  year: new Date().getFullYear(),
  semester: 1
};

export function ExamsPage() {
  const { auth } = useAuth();
  const [exams, setExams] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function loadExams() {
    api
      .get("/admin/exams", auth.token)
      .then(setExams)
      .catch((loadError) => setError(loadError.message));
  }

  useEffect(() => {
    loadExams();
  }, [auth.token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.exam_name) {
      setError("Exam name is required.");
      return;
    }

    try {
      await api.post("/admin/exams", form, auth.token);
      setForm(initialForm);
      setSuccess("Exam added successfully.");
      loadExams();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  async function handleDelete() {
    setError("");
    setSuccess("");
    if (!selectedExamId) {
      setError("Select an exam to delete.");
      return;
    }

    try {
      await api.delete(`/admin/exams/${selectedExamId}`, auth.token);
      setSelectedExamId("");
      setSuccess("Exam deleted successfully.");
      loadExams();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <div className="content-stack">
      <Feedback error={error} success={success} />

      <Panel title="Add Exam" description="Create a new exam session.">
        <form className="form-grid form-grid--three" onSubmit={handleSubmit}>
          <label>
            <span>Exam Name *</span>
            <input
              value={form.exam_name}
              onChange={(event) =>
                setForm((current) => ({ ...current, exam_name: event.target.value }))
              }
            />
          </label>
          <label>
            <span>Year *</span>
            <input
              type="number"
              min="2000"
              max="2100"
              value={form.year}
              onChange={(event) =>
                setForm((current) => ({ ...current, year: Number(event.target.value) }))
              }
            />
          </label>
          <label>
            <span>Semester *</span>
            <input
              type="number"
              min="1"
              max="8"
              value={form.semester}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  semester: Number(event.target.value)
                }))
              }
            />
          </label>
          <button className="primary-button" type="submit">
            Add Exam
          </button>
        </form>
      </Panel>

      <Panel title="Exam Registry" description="All exam sessions available through the API.">
        <DataTable
          columns={[
            { key: "exam_id", label: "ID" },
            { key: "exam_name", label: "Exam Name" },
            { key: "year", label: "Year" },
            { key: "semester", label: "Semester" }
          ]}
          rows={exams}
          emptyText="No exams added yet."
        />
      </Panel>

      <Panel title="Delete Exam" description="Select an existing exam to remove it.">
        <div className="inline-form">
          <select
            value={selectedExamId}
            onChange={(event) => setSelectedExamId(event.target.value)}
          >
            <option value="">Select exam</option>
            {exams.map((exam) => (
              <option key={exam.exam_id} value={exam.exam_id}>
                {exam.exam_name} (Sem {exam.semester}, {exam.year})
              </option>
            ))}
          </select>
          <button className="ghost-button ghost-button--danger" onClick={handleDelete} type="button">
            Delete Exam
          </button>
        </div>
      </Panel>
    </div>
  );
}
