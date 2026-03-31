import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export function downloadMarksheetPdf(result) {
  const { student, exam, marks, summary } = result;
  const doc = new jsPDF();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(20, 73, 153);
  doc.text("ERP PORTAL", 105, 18, { align: "center" });

  doc.setTextColor(30, 30, 30);
  doc.setFontSize(14);
  doc.text("OFFICIAL MARK SHEET", 105, 27, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated on ${new Date().toLocaleString()}`, 105, 33, {
    align: "center"
  });

  doc.setDrawColor(20, 73, 153);
  doc.setLineWidth(0.7);
  doc.line(14, 38, 196, 38);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(30, 30, 30);
  doc.text("Student Information", 14, 48);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const infoRows = [
    ["Student Name", student.name],
    ["Enrollment No.", student.enroll_no],
    ["Email", student.email_id || "N/A"],
    ["Exam", exam.exam_name],
    ["Semester", String(exam.semester)],
    ["Year", String(exam.year)]
  ];

  let infoY = 56;
  infoRows.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, 14, infoY);
    doc.setFont("helvetica", "normal");
    doc.text(String(value), 54, infoY);
    infoY += 7;
  });

  autoTable(doc, {
    startY: infoY + 6,
    head: [["Subject", "Code", "Obtained", "Max", "Percentage", "Grade"]],
    body: marks.map((item) => [
      item.subject_name,
      item.subject_code,
      item.marks_obtained,
      item.max_marks,
      `${item.percentage}%`,
      item.grade
    ]),
    headStyles: {
      fillColor: [20, 73, 153]
    },
    styles: {
      fontSize: 9
    }
  });

  const finalY = doc.lastAutoTable.finalY + 12;
  doc.setFillColor(20, 73, 153);
  doc.roundedRect(14, finalY, 182, 14, 3, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(
    `Total: ${summary.total_obtained}/${summary.total_max}  |  Percentage: ${summary.overall_percentage}%  |  Grade: ${summary.overall_grade}  |  Result: ${summary.result}`,
    18,
    finalY + 9
  );

  doc.save(
    `marksheet_${student.enroll_no}_${exam.exam_name.replace(/\s+/g, "_")}.pdf`
  );
}
