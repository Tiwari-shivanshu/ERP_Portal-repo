import { useState } from "react";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { SectionHero } from "../../components/SectionHero";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";
import { examTabs } from "./adminSections";

const initialForm = {
  exam_name: "",
  year: new Date().getFullYear(),
  semester: 1
};

export function ExamCreatePage() {
  const { auth } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <div className="content-stack">
      <SectionHero
        eyebrow="Exams"
        title="Create Exam Session"
        description="A standard form layout for adding new academic sessions without crowding the registry table."
        tabs={examTabs}
      />

      <Feedback error={error} success={success} />

      <div className="editor-layout">
        <Panel title="Exam Details" description="Define the session name, year, and semester.">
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
              Create Exam
            </button>
          </form>
        </Panel>

        <aside className="info-rail">
          <article className="info-card">
            <p className="eyebrow">Better Workflow</p>
            <h4>Separated from the registry</h4>
            <p>Operators can focus on creating records without scanning a busy table below.</p>
          </article>
        </aside>
      </div>
    </div>
  );
}
