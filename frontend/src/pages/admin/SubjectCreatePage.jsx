import { useState } from "react";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { SectionHero } from "../../components/SectionHero";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";
import { subjectTabs } from "./adminSections";

const initialForm = {
  subject_name: "",
  subject_code: "",
  max_marks: 100
};

export function SubjectCreatePage() {
  const { auth } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <div className="content-stack">
      <SectionHero
        eyebrow="Subjects"
        title="Add Subject"
        description="A cleaner, dedicated form flow for growing the subject catalog."
        tabs={subjectTabs}
      />

      <Feedback error={error} success={success} />

      <div className="editor-layout">
        <Panel title="Subject Details" description="Capture name, code, and maximum marks.">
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
              Create Subject
            </button>
          </form>
        </Panel>

        <aside className="info-rail">
          <article className="info-card">
            <p className="eyebrow">Form First</p>
            <h4>Cleaner operator focus</h4>
            <p>
              Catalog browsing and subject creation now live in separate moments,
              which makes the overall admin UX feel far more standard.
            </p>
          </article>
        </aside>
      </div>
    </div>
  );
}
