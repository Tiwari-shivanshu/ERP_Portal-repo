import { useEffect, useMemo, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";

export function AllMarksPage() {
  const { auth } = useAuth();
  const [marks, setMarks] = useState([]);
  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/marks", auth.token)
      .then(setMarks)
      .catch((loadError) => setError(loadError.message));
  }, [auth.token]);

  const exams = useMemo(
    () => ["All", ...new Set(marks.map((item) => item.exam_name))],
    [marks]
  );

  const filteredMarks = useMemo(() => {
    return marks.filter((item) => {
      const matchesSearch =
        !search ||
        item.student_name.toLowerCase().includes(search.toLowerCase()) ||
        item.enroll_no.toLowerCase().includes(search.toLowerCase());
      const matchesExam = examFilter === "All" || item.exam_name === examFilter;
      return matchesSearch && matchesExam;
    });
  }, [examFilter, marks, search]);

  return (
    <div className="content-stack">
      <Feedback error={error} />

      <Panel title="Marks Ledger" description="Search and filter the full marks table.">
        <div className="inline-form inline-form--filters">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or enrollment"
          />
          <select value={examFilter} onChange={(event) => setExamFilter(event.target.value)}>
            {exams.map((examName) => (
              <option key={examName} value={examName}>
                {examName}
              </option>
            ))}
          </select>
        </div>

        <DataTable
          columns={[
            { key: "enroll_no", label: "Enroll No" },
            { key: "student_name", label: "Student" },
            { key: "exam_name", label: "Exam" },
            { key: "semester", label: "Sem" },
            { key: "subject_name", label: "Subject" },
            { key: "marks_obtained", label: "Marks" },
            { key: "max_marks", label: "Max" },
            {
              key: "percentage",
              label: "Percent",
              render: (value) => `${value}%`
            },
            { key: "grade", label: "Grade" }
          ]}
          rows={filteredMarks}
          emptyText="No marks recorded yet."
        />

        <p className="table-footnote">Showing {filteredMarks.length} records</p>
      </Panel>
    </div>
  );
}
