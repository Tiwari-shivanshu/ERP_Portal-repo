import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DataTable } from "../../components/DataTable";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { StatCard } from "../../components/StatCard";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";

export function AdminHome() {
  const { auth } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/dashboard", auth.token)
      .then(setData)
      .catch((loadError) => setError(loadError.message));
  }, [auth.token]);

  return (
    <div className="content-stack">
      <Feedback error={error} />

      <div className="stats-grid">
        <StatCard label="Total Students" value={data?.total_students ?? "--"} tone="blue" />
        <StatCard label="Total Exams" value={data?.total_exams ?? "--"} tone="gold" />
        <StatCard label="Total Subjects" value={data?.total_subjects ?? "--"} tone="green" />
      </div>

      <div className="split-grid">
        <Panel
          title="Recent Marks"
          description="Latest recorded scores from the academic ledger."
        >
          <DataTable
            columns={[
              { key: "enroll_no", label: "Enroll No" },
              { key: "student_name", label: "Student" },
              { key: "exam_name", label: "Exam" },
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
            rows={data?.recent_marks || []}
            emptyText="No marks added yet."
          />
        </Panel>

        <Panel title="Quick Actions" description="Jump directly into common administrative tasks.">
          <div className="quick-links">
            <Link className="quick-link" to="/admin/students">
              Student Directory
            </Link>
            <Link className="quick-link" to="/admin/students/new">
              Add Student
            </Link>
            <Link className="quick-link" to="/admin/exams/new">
              Add Exam
            </Link>
            <Link className="quick-link" to="/admin/marks">
              Add Marks
            </Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}
