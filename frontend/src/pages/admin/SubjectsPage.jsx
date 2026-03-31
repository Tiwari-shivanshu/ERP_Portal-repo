import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";

const initialForm = {
  subject_name: "",
  subject_code: "",
  max_marks: 100
};

export function SubjectsPage() {
  const { auth } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function loadSubjects() {
    api
      .get("/admin/subjects", auth.token)
      .then(setSubjects)
      .catch((loadError) => setError(loadError.message));
  }

  useEffect(() => {
    loadSubjects();
  }, [auth.token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.subject_name || !form.subject_code) {
      setError("Subject name and subject code are required.");
      return;
    }

    try {
      await api.post("/admin/subjects", form, auth.token);
      setForm(initialForm);
      setSuccess("Subject added successfully.");
      loadSubjects();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  async function handleDelete() {
    setError("");
    setSuccess("");

    if (!selectedSubjectId) {
      setError("Select a subject to delete.");
      return;
    }

    try {
      await api.delete(`/admin/subjects/${selectedSubjectId}`, auth.token);
      setSelectedSubjectId("");
      setSuccess("Subject deleted successfully.");
      loadSubjects();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <div className="content-stack">
      <Feedback error={error} success={success} />

      <Panel title="Add Subject" description="Grow the subject catalog with standard max marks.">
        <form className="form-grid form-grid--three" onSubmit={handleSubmit}>
          <label>
            <span>Subject Name *</span>
            <input
              value={form.subject_name}
              onChange={(event) =>
                setForm((current) => ({ ...current, subject_name: event.target.value }))
              }
            />
          </label>
          <label>
            <span>Subject Code *</span>
            <input
              value={form.subject_code}
              onChange={(event) =>
                setForm((current) => ({ ...current, subject_code: event.target.value }))
              }
            />
          </label>
          <label>
            <span>Max Marks</span>
            <input
              type="number"
              min="1"
              value={form.max_marks}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  max_marks: Number(event.target.value)
                }))
              }
            />
          </label>
          <button className="primary-button" type="submit">
            Add Subject
          </button>
        </form>
      </Panel>

      <Panel title="Subject Catalog" description="Active subjects currently available.">
        <DataTable
          columns={[
            { key: "subject_id", label: "ID" },
            { key: "subject_name", label: "Subject Name" },
            { key: "subject_code", label: "Code" },
            { key: "max_marks", label: "Max Marks" }
          ]}
          rows={subjects}
          emptyText="No subjects added yet."
        />
      </Panel>

      <Panel title="Delete Subject" description="Remove a subject from the catalog.">
        <div className="inline-form">
          <select
            value={selectedSubjectId}
            onChange={(event) => setSelectedSubjectId(event.target.value)}
          >
            <option value="">Select subject</option>
            {subjects.map((subject) => (
              <option key={subject.subject_id} value={subject.subject_id}>
                {subject.subject_name} ({subject.subject_code})
              </option>
            ))}
          </select>
          <button className="ghost-button ghost-button--danger" onClick={handleDelete} type="button">
            Delete Subject
          </button>
        </div>
      </Panel>
    </div>
  );
}
