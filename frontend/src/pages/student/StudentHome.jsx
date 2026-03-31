import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";

export function StudentHome() {
  const { auth } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [exams, setExams] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/student/dashboard", auth.token),
      api.get("/student/exams", auth.token)
    ])
      .then(([dashboardData, examsData]) => {
        setDashboard(dashboardData);
        setExams(examsData);
      })
      .catch((loadError) => setError(loadError.message));
  }, [auth.token]);

  const student = dashboard?.student;

  return (
    <div className="content-stack">
      <div className="student-page-body">
        <Feedback error={error} />

        <Panel title="My Profile" description="Snapshot of your academic identity.">
        <div className="detail-list">
          <div>
            <span>Name</span>
            <strong>{student ? `${student.first_name} ${student.last_name}` : "--"}</strong>
          </div>
          <div>
            <span>Enrollment No</span>
            <strong>{student?.enroll_no ?? "--"}</strong>
          </div>
          <div>
            <span>Email</span>
            <strong>{student?.email_id || "-"}</strong>
          </div>
          <div>
            <span>Phone</span>
            <strong>{student?.phone_no || "-"}</strong>
          </div>
        </div>
      </Panel>

      <Panel title="Available Exams">
        <DataTable
          columns={[
            { key: "exam_id", label: "ID" },
            { key: "exam_name", label: "Exam" },
            { key: "semester", label: "Semester" },
            { key: "year", label: "Year" }
          ]}
          rows={exams}
          emptyText="No exam results available yet."
        />
      </Panel>
      </div>
    </div>
  );
}
