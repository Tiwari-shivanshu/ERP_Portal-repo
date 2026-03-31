import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { Feedback } from "../../components/Feedback";
import { Panel } from "../../components/Panel";
import { StatCard } from "../../components/StatCard";
import { api } from "../../lib/api";
import { downloadMarksheetPdf } from "../../lib/marksheetPdf";
import { useAuth } from "../../state/AuthContext";

export function StudentMarksheetPage() {
  const { auth } = useAuth();
  const [enrollNo, setEnrollNo] = useState("");
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/student/dashboard", auth.token),
      api.get("/student/exams", auth.token)
    ])
      .then(([dashboardData, examsData]) => {
        setEnrollNo(dashboardData.student.enroll_no);
        setExams(examsData);
        if (examsData[0]) {
          setSelectedExamId(String(examsData[0].exam_id));
        }
      })
      .catch((loadError) => setError(loadError.message));
  }, [auth.token]);

  async function handleViewMarksheet(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!enrollNo || !selectedExamId) {
      setError("Enrollment number and exam are required.");
      return;
    }

    try {
      const data = await api.get("/student/marksheet", auth.token, {
        enroll_no: enrollNo,
        exam_id: selectedExamId
      });
      setResult(data);
      setSuccess("Marksheet loaded successfully.");
    } catch (loadError) {
      setResult(null);
      setError(loadError.message);
    }
  }

  return (
    <div className="content-stack">
      <Feedback error={error} success={success} />

      <Panel title="Marksheet Lookup" description="Choose an exam and load your full marksheet.">
        {!exams.length ? (
          <div className="empty-state">No exam results found. Please check back later.</div>
        ) : (
          <form className="form-grid form-grid--two" onSubmit={handleViewMarksheet}>
            <label>
              <span>Enrollment Number</span>
              <input
                value={enrollNo}
                onChange={(event) => setEnrollNo(event.target.value)}
              />
            </label>
            <label>
              <span>Select Exam</span>
              <select
                value={selectedExamId}
                onChange={(event) => setSelectedExamId(event.target.value)}
              >
                {exams.map((exam) => (
                  <option key={exam.exam_id} value={exam.exam_id}>
                    {exam.exam_name} - Sem {exam.semester}, {exam.year}
                  </option>
                ))}
              </select>
            </label>
            <button className="primary-button" type="submit">
              View Marksheet
            </button>
          </form>
        )}
      </Panel>

      {result && (
        <>
          <Panel
            title={result.exam.exam_name}
            description={`Semester ${result.exam.semester} • Year ${result.exam.year} • Enrollment ${result.student.enroll_no}`}
            actions={
              <button
                className="ghost-button"
                onClick={() => downloadMarksheetPdf(result)}
                type="button"
              >
                Download PDF
              </button>
            }
          >
            <DataTable
              columns={[
                { key: "subject_name", label: "Subject" },
                { key: "subject_code", label: "Code" },
                { key: "marks_obtained", label: "Marks Obtained" },
                { key: "max_marks", label: "Max Marks" },
                {
                  key: "percentage",
                  label: "Percentage",
                  render: (value) => `${value}%`
                },
                { key: "grade", label: "Grade" }
              ]}
              rows={result.marks}
            />
          </Panel>

          <div className="stats-grid">
            <StatCard
              label="Total Marks"
              value={`${result.summary.total_obtained} / ${result.summary.total_max}`}
              tone="blue"
            />
            <StatCard
              label="Overall Percentage"
              value={`${result.summary.overall_percentage}%`}
              tone="gold"
            />
            <StatCard label="Overall Grade" value={result.summary.overall_grade} tone="green" />
            <StatCard label="Result" value={result.summary.result} tone="rose" />
          </div>
        </>
      )}
    </div>
  );
}
