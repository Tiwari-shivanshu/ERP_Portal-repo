import { useState } from "react";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { SectionHero } from "../../components/SectionHero";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";
import { studentTabs } from "./adminSections";

const initialForm = {
  first_name: "",
  last_name: "",
  enroll_no: "",
  email_id: "",
  user_name: "",
  user_password: "",
  phone_no: ""
};

export function StudentCreatePage() {
  const { auth } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !form.first_name ||
      !form.last_name ||
      !form.enroll_no ||
      !form.user_name ||
      !form.user_password
    ) {
      setError("Please fill all required student fields.");
      return;
    }

    try {
      await api.post("/admin/students", form, auth.token);
      setForm(initialForm);
      setSuccess(`Student ${form.first_name} ${form.last_name} added successfully.`);
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <div className="content-stack">
      <SectionHero
        eyebrow="Students"
        title="Create Student"
        description="A focused onboarding form with room to breathe, clearer grouping, and less table noise."
        tabs={studentTabs}
      />

      <Feedback error={error} success={success} />

      <div className="editor-layout">
        <Panel
          title="Identity and Access"
          description="Set up both the student record and login credentials in one polished entry flow."
        >
          <form className="form-grid form-grid--two" onSubmit={handleSubmit}>
            {[
              ["first_name", "First Name *"],
              ["last_name", "Last Name *"],
              ["enroll_no", "Enrollment Number *"],
              ["email_id", "Email"],
              ["user_name", "Username *"],
              ["user_password", "Password *"],
              ["phone_no", "Phone Number"]
            ].map(([key, label]) => (
              <label key={key}>
                <span>{label}</span>
                <input
                  type={key === "user_password" ? "password" : "text"}
                  value={form[key]}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, [key]: event.target.value }))
                  }
                />
              </label>
            ))}
            <button className="primary-button" type="submit">
              Create Student
            </button>
          </form>
        </Panel>

        <aside className="info-rail">
          <article className="info-card">
            <p className="eyebrow">Form Standard</p>
            <h4>Dedicated creation screen</h4>
            <p>
              This keeps the form as the primary task, instead of competing with
              tables, filters, and destructive actions on the same page.
            </p>
          </article>
          <article className="info-card info-card--highlight">
            <p className="eyebrow">Required Fields</p>
            <h4>Minimum details</h4>
            <p>First name, last name, enrollment number, username, and password.</p>
          </article>
        </aside>
      </div>
    </div>
  );
}
