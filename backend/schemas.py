from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# Auth schemas
class LoginRequest(BaseModel):
    user_name: str
    user_password: str
    designation: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    designation: str
    user_name: str
    full_name: str


# User schemas
class UserCreate(BaseModel):
    user_name: str
    user_password: str
    designation: str

# Student schemas
class StudentCreate(BaseModel):
    user_name: str
    user_password: str
    enroll_no: str
    first_name: str
    last_name: str
    phone_no: Optional[str] = None
    email_id: Optional[str] = None

class StudentOut(BaseModel):
    std_id: int
    enroll_no: str
    first_name: str
    last_name: str
    phone_no: Optional[str]
    email_id: Optional[str]
    created_at: Optional[datetime]

    class Config:
        from_attributes = True

# Admin schemas
class AdminCreate(BaseModel):
    user_name: str
    user_password: str
    first_name: str
    last_name: str
    phone_no: Optional[str] = None
    email_id: Optional[str] = None

# Exam schemas
class ExamCreate(BaseModel):
    exam_name: str
    year: int
    semester: int

class ExamOut(BaseModel):
    exam_id: int
    exam_name: str
    year: int
    semester: int

    class Config:
        from_attributes = True

# Subject schemas
class SubjectCreate(BaseModel):
    subject_name: str
    subject_code: str
    max_marks: float = 100

class SubjectOut(BaseModel):
    subject_id: int
    subject_name: str
    subject_code: str
    max_marks: float

    class Config:
        from_attributes = True

# Marks schemas
class MarksEntry(BaseModel):
    enroll_no: str
    exam_id: int
    subject_id: int
    marks_obtained: float

class MarksOut(BaseModel):
    id: int
    enroll_no: str
    student_name: str
    exam_name: str
    semester: int
    year: int
    subject_name: str
    subject_code: str
    marks_obtained: float
    max_marks: float
    percentage: float
    grade: str
    added_at: Optional[datetime]

# Dashboard stats
class AdminDashboard(BaseModel):
    total_students: int
    total_exams: int
    total_subjects: int
    recent_marks: List[dict]

class StudentDashboard(BaseModel):
    student: dict
    total_exams_appeared: int
