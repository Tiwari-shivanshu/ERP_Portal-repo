import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { SectionHero } from "../../components/SectionHero";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";
import { studentTabs } from "./adminSections";

export function StudentsDirectoryPage() {
  const { auth } = useAuth();
  const [students, setStudents] = useState([]);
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
      <SectionHero
        eyebrow="Students"
        title="Student Directory"
        description="Browse enrolled students in a dedicated data view, with destructive actions kept separate and deliberate."
        tabs={studentTabs}
      />

      <Feedback error={error} success={success} />

      <Panel
        title="All Students"
        description="A clean ledger of student records synced from the API."
      >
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

      <Panel
        title="Remove Student"
        description="Deletion lives in its own utility panel so the directory stays focused on records."
      >
        <div className="inline-form inline-form--action">
          <input
            value={deleteEnrollment}
            onChange={(event) => setDeleteEnrollment(event.target.value)}
            placeholder="Enter enrollment number"
          />
          <button className="ghost-button ghost-button--danger" onClick={handleDelete} type="button">
            Delete Student
          </button>
        </div>
      </Panel>
    </div>
  );
}
