import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";

const initialForm = {
  first_name: "",
  last_name: "",
  enroll_no: "",
  email_id: "",
  user_name: "",
  user_password: "",
  phone_no: ""
};

export function StudentsPage() {
  const { auth } = useAuth();
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [deleteEnrollment, setDeleteEnrollment] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function loadStudents() {
    api
      .get("/admin/students", auth.token)
      .then(setStudents)
      .catch((loadError) => setError(loadError.message));
  }

  useEffect(() => {
    loadStudents();
  }, [auth.token]);

  async function handleAddStudent(event) {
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
      loadStudents();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  async function handleDelete() {
    setError("");
    setSuccess("");

    if (!deleteEnrollment) {
      setError("Enter an enrollment number to delete.");
      return;
    }

    try {
      await api.delete(`/admin/students/${deleteEnrollment}`, auth.token);
      setDeleteEnrollment("");
      setSuccess("Student deleted successfully.");
      loadStudents();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <div className="content-stack">
      <Feedback error={error} success={success} />

      <Panel title="Add Student" description="Create a student record and login credentials.">
        <form className="form-grid form-grid--two" onSubmit={handleAddStudent}>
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
            Add Student
          </button>
        </form>
      </Panel>

      <Panel title="Student Directory" description="Current student records from the API.">
        <DataTable
          columns={[
            { key: "enroll_no", label: "Enrollment No" },
            {
              key: "full_name",
              label: "Full Name",
              render: (_, row) => `${row.first_name} ${row.last_name}`
            },
            { key: "email_id", label: "Email" },
            { key: "phone_no", label: "Phone" }
          ]}
          rows={students}
          emptyText="No students added yet."
        />
      </Panel>

      <Panel title="Delete Student" description="Remove a student using their enrollment number.">
        <div className="inline-form">
          <input
            value={deleteEnrollment}
            onChange={(event) => setDeleteEnrollment(event.target.value)}
            placeholder="Enrollment number"
          />
          <button className="ghost-button ghost-button--danger" onClick={handleDelete} type="button">
            Delete Student
          </button>
        </div>
      </Panel>
    </div>
  );
}
