from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas
from auth import get_current_student, calculate_grade

router = APIRouter(tags=["Student"])


@router.get("/dashboard")
def student_dashboard(db: Session = Depends(get_db), current_user=Depends(get_current_student)):
    student = current_user.student
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")

    exams_appeared = db.query(models.Marksheet.exam_id).filter(
        models.Marksheet.std_id == student.std_id
    ).distinct().count()

    return {
        "student": {
            "enroll_no": student.enroll_no,
            "first_name": student.first_name,
            "last_name": student.last_name,
            "email_id": student.email_id,
            "phone_no": student.phone_no,
        },
        "total_exams_appeared": exams_appeared
    }


@router.get("/marksheet")
def get_marksheet(
    enroll_no: str,
    exam_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_student)
):
    student = db.query(models.Student).filter(models.Student.enroll_no == enroll_no).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Students can only view their own marksheet
    if student.user_id != current_user.user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    exam = db.query(models.Exam).filter(models.Exam.exam_id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    marks = db.query(models.Marksheet).filter(
        models.Marksheet.std_id == student.std_id,
        models.Marksheet.exam_id == exam_id
    ).all()

    if not marks:
        raise HTTPException(status_code=404, detail="No marks found for this exam")

    result = []
    total_obtained = 0
    total_max = 0

    for m in marks:
        pct = round((m.marks_obtained / m.subject.max_marks) * 100, 1) if m.subject and m.subject.max_marks > 0 else 0
        total_obtained += m.marks_obtained
        total_max += m.subject.max_marks
        result.append({
            "subject_name": m.subject.subject_name,
            "subject_code": m.subject.subject_code,
            "marks_obtained": m.marks_obtained,
            "max_marks": m.subject.max_marks,
            "percentage": pct,
            "grade": calculate_grade(pct)
        })

    overall_pct = round((total_obtained / total_max) * 100, 1) if total_max > 0 else 0

    return {
        "student": {
            "enroll_no": student.enroll_no,
            "name": f"{student.first_name} {student.last_name}",
            "email_id": student.email_id,
        },
        "exam": {
            "exam_name": exam.exam_name,
            "semester": exam.semester,
            "year": exam.year
        },
        "marks": result,
        "summary": {
            "total_obtained": total_obtained,
            "total_max": total_max,
            "overall_percentage": overall_pct,
            "overall_grade": calculate_grade(overall_pct),
            "result": "PASS" if overall_pct >= 40 else "FAIL"
        }
    }


@router.get("/exams")
def list_my_exams(db: Session = Depends(get_db), current_user=Depends(get_current_student)):
    student = current_user.student
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")

    exam_ids = db.query(models.Marksheet.exam_id).filter(
        models.Marksheet.std_id == student.std_id
    ).distinct().all()

    exams = []
    for (eid,) in exam_ids:
        exam = db.query(models.Exam).filter(models.Exam.exam_id == eid).first()
        if exam:
            exams.append({"exam_id": exam.exam_id, "exam_name": exam.exam_name,
                          "semester": exam.semester, "year": exam.year})
    return exams
