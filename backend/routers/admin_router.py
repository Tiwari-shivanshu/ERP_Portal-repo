from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
import models, schemas
from auth import get_current_admin, hash_password, calculate_grade
from typing import List

router = APIRouter(tags=["Admin"])


@router.get("/dashboard", response_model=schemas.AdminDashboard)
def admin_dashboard(db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    total_students = db.query(models.Student).count()
    total_exams = db.query(models.Exam).count()
    total_subjects = db.query(models.Subject).count()

    recent = db.query(models.Marksheet).order_by(
        models.Marksheet.added_at.desc()
    ).limit(10).all()

    recent_marks = []
    for m in recent:
        pct = round((m.marks_obtained / m.subject.max_marks) * 100, 1) if m.subject and m.subject.max_marks > 0 else 0
        recent_marks.append({
            "id": m.id,
            "enroll_no": m.student.enroll_no,
            "student_name": f"{m.student.first_name} {m.student.last_name}",
            "exam_name": m.exam.exam_name if m.exam else None,
            "subject_name": m.subject.subject_name if m.subject else None,
            "marks_obtained": m.marks_obtained,
            "max_marks": m.subject.max_marks if m.subject else 0,
            "percentage": pct,
            "grade": calculate_grade(pct),
            "added_at": m.added_at.isoformat() if m.added_at else None
        })

    return schemas.AdminDashboard(
        total_students=total_students,
        total_exams=total_exams,
        total_subjects=total_subjects,
        recent_marks=recent_marks
    )


# --- Student Management ---
@router.post("/students", status_code=201)
def add_student(data: schemas.StudentCreate, db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    if db.query(models.User).filter(models.User.user_name == data.user_name).first():
        raise HTTPException(status_code=400, detail="Username already exists")
    if db.query(models.Student).filter(models.Student.enroll_no == data.enroll_no).first():
        raise HTTPException(status_code=400, detail="Enrollment number already exists")

    user = models.User(
        user_name=data.user_name,
        user_password=hash_password(data.user_password),
        designation="student"
    )
    db.add(user)
    db.flush()

    student = models.Student(
        user_id=user.user_id,
        enroll_no=data.enroll_no,
        first_name=data.first_name,
        last_name=data.last_name,
        phone_no=data.phone_no,
        email_id=data.email_id
    )
    db.add(student)
    db.commit()
    db.refresh(student)
    return {"message": "Student added successfully", "std_id": student.std_id, "enroll_no": student.enroll_no}


@router.get("/students", response_model=List[schemas.StudentOut])
def list_students(db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    return db.query(models.Student).all()


@router.delete("/students/{enroll_no}")
def delete_student(enroll_no: str, db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    student = db.query(models.Student).filter(models.Student.enroll_no == enroll_no).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    db.delete(student)
    db.commit()
    return {"message": "Student deleted successfully"}


# --- Exam Management ---
@router.post("/exams", status_code=201)
def add_exam(data: schemas.ExamCreate, db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    exam = models.Exam(**data.model_dump())
    db.add(exam)
    db.commit()
    db.refresh(exam)
    return {"message": "Exam added successfully", "exam_id": exam.exam_id}


@router.get("/exams", response_model=List[schemas.ExamOut])
def list_exams(db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    return db.query(models.Exam).all()


@router.delete("/exams/{exam_id}")
def delete_exam(exam_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    exam = db.query(models.Exam).filter(models.Exam.exam_id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    db.delete(exam)
    db.commit()
    return {"message": "Exam deleted successfully"}


# --- Subject Management ---
@router.post("/subjects", status_code=201)
def add_subject(data: schemas.SubjectCreate, db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    if db.query(models.Subject).filter(models.Subject.subject_code == data.subject_code).first():
        raise HTTPException(status_code=400, detail="Subject code already exists")
    subject = models.Subject(**data.model_dump())
    db.add(subject)
    db.commit()
    db.refresh(subject)
    return {"message": "Subject added successfully", "subject_id": subject.subject_id}


@router.get("/subjects", response_model=List[schemas.SubjectOut])
def list_subjects(db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    return db.query(models.Subject).all()


@router.delete("/subjects/{subject_id}")
def delete_subject(subject_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    subject = db.query(models.Subject).filter(models.Subject.subject_id == subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    db.delete(subject)
    db.commit()
    return {"message": "Subject deleted successfully"}


# --- Marks Management ---
@router.post("/marks", status_code=201)
def add_marks(data: schemas.MarksEntry, db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    student = db.query(models.Student).filter(models.Student.enroll_no == data.enroll_no).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student with given enrollment number not found")

    exam = db.query(models.Exam).filter(models.Exam.exam_id == data.exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    subject = db.query(models.Subject).filter(models.Subject.subject_id == data.subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    if data.marks_obtained > subject.max_marks:
        raise HTTPException(status_code=400, detail=f"Marks cannot exceed max marks ({subject.max_marks})")

    # Upsert
    existing = db.query(models.Marksheet).filter(
        models.Marksheet.std_id == student.std_id,
        models.Marksheet.exam_id == data.exam_id,
        models.Marksheet.subject_id == data.subject_id
    ).first()

    if existing:
        existing.marks_obtained = data.marks_obtained
        existing.added_by = current_user.user_id
        db.commit()
        return {"message": "Marks updated successfully"}
    else:
        mark = models.Marksheet(
            std_id=student.std_id,
            exam_id=data.exam_id,
            subject_id=data.subject_id,
            marks_obtained=data.marks_obtained,
            added_by=current_user.user_id
        )
        db.add(mark)
        db.commit()
        return {"message": "Marks added successfully"}


@router.get("/marks")
def list_all_marks(db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    marks = db.query(models.Marksheet).order_by(models.Marksheet.added_at.desc()).all()
    result = []
    for m in marks:
        pct = round((m.marks_obtained / m.subject.max_marks) * 100, 1) if m.subject and m.subject.max_marks > 0 else 0
        result.append({
            "id": m.id,
            "enroll_no": m.student.enroll_no if m.student else None,
            "student_name": f"{m.student.first_name} {m.student.last_name}" if m.student else None,
            "exam_name": m.exam.exam_name if m.exam else None,
            "semester": m.exam.semester if m.exam else None,
            "year": m.exam.year if m.exam else None,
            "subject_name": m.subject.subject_name if m.subject else None,
            "subject_code": m.subject.subject_code if m.subject else None,
            "marks_obtained": m.marks_obtained,
            "max_marks": m.subject.max_marks if m.subject else 0,
            "percentage": pct,
            "grade": calculate_grade(pct),
            "added_at": m.added_at.isoformat() if m.added_at else None
        })
    return result
