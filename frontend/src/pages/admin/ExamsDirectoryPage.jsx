import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { SectionHero } from "../../components/SectionHero";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";
import { examTabs } from "./adminSections";

export function ExamsDirectoryPage() {
  const { auth } = useAuth();
  const [exams, setExams] = useState([]);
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
      <SectionHero
        eyebrow="Exams"
        title="Exam Registry"
        description="A standard administrative registry for all exam sessions, kept separate from the creation workflow."
        tabs={examTabs}
      />

      <Feedback error={error} success={success} />

      <Panel title="All Exams" description="Review every exam session currently available.">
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

      <Panel title="Delete Exam" description="Use a focused action bar to remove an existing exam.">
        <div className="inline-form inline-form--action">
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
