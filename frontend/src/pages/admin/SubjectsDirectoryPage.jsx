import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { SectionHero } from "../../components/SectionHero";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";
import { subjectTabs } from "./adminSections";

export function SubjectsDirectoryPage() {
  const { auth } = useAuth();
  const [subjects, setSubjects] = useState([]);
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
      <SectionHero
        eyebrow="Subjects"
        title="Subject Catalog"
        description="Keep subject management grounded in a proper catalog view instead of mixing create and browse tasks."
        tabs={subjectTabs}
      />

      <Feedback error={error} success={success} />

      <Panel title="All Subjects" description="The current curriculum catalog and mark ceilings.">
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

      <Panel title="Delete Subject" description="Select a subject to remove it from the catalog.">
        <div className="inline-form inline-form--action">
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
