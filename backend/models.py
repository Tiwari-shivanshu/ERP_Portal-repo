from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, UniqueConstraint, CheckConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    user_name = Column(String(50), unique=True, nullable=False)
    user_password = Column(String(255), nullable=False)
    designation = Column(String(10), nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    student = relationship("Student", back_populates="user", uselist=False)
    admin = relationship("Admin", back_populates="user", uselist=False)


class Student(Base):
    __tablename__ = "student_table"

    std_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"))
    enroll_no = Column(String(20), unique=True, nullable=False)
    first_name = Column(String(50), nullable=False)
    last_name = Column(String(50), nullable=False)
    phone_no = Column(String(15))
    email_id = Column(String(100), unique=True)
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="student")
    marksheets = relationship("Marksheet", back_populates="student")


class Admin(Base):
    __tablename__ = "admin_table"

    adm_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"))
    first_name = Column(String(50), nullable=False)
    last_name = Column(String(50), nullable=False)
    phone_no = Column(String(15))
    email_id = Column(String(100), unique=True)

    user = relationship("User", back_populates="admin")


class Exam(Base):
    __tablename__ = "exam_table"

    exam_id = Column(Integer, primary_key=True, index=True)
    exam_name = Column(String(100), nullable=False)
    year = Column(Integer, nullable=False)
    semester = Column(Integer, nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    marksheets = relationship("Marksheet", back_populates="exam")


class Subject(Base):
    __tablename__ = "subject_table"

    subject_id = Column(Integer, primary_key=True, index=True)
    subject_name = Column(String(100), nullable=False)
    subject_code = Column(String(20), unique=True, nullable=False)
    max_marks = Column(Float, nullable=False, default=100)
    created_at = Column(DateTime, server_default=func.now())

    marksheets = relationship("Marksheet", back_populates="subject")


class Marksheet(Base):
    __tablename__ = "marksheet_table"

    id = Column(Integer, primary_key=True, index=True)
    std_id = Column(Integer, ForeignKey("student_table.std_id", ondelete="CASCADE"))
    exam_id = Column(Integer, ForeignKey("exam_table.exam_id", ondelete="CASCADE"))
    subject_id = Column(Integer, ForeignKey("subject_table.subject_id", ondelete="CASCADE"))
    marks_obtained = Column(Float, nullable=False)
    added_by = Column(Integer, ForeignKey("users.user_id"))
    added_at = Column(DateTime, server_default=func.now())

    __table_args__ = (
        UniqueConstraint('std_id', 'exam_id', 'subject_id', name='uix_marksheet'),
    )

    student = relationship("Student", back_populates="marksheets")
    exam = relationship("Exam", back_populates="marksheets")
    subject = relationship("Subject", back_populates="marksheets")
