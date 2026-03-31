-- ERP Portal Database Schema
-- Run this script to initialize the database

-- Create database (run as superuser)
-- CREATE DATABASE erp_portal;

-- Connect to erp_portal database before running below

-- Users table
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    user_name VARCHAR(50) UNIQUE NOT NULL,
    user_password VARCHAR(255) NOT NULL,
    designation VARCHAR(10) NOT NULL CHECK (designation IN ('student', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Student table
CREATE TABLE IF NOT EXISTS student_table (
    std_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    enroll_no VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone_no VARCHAR(15),
    email_id VARCHAR(100) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin table
CREATE TABLE IF NOT EXISTS admin_table (
    adm_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone_no VARCHAR(15),
    email_id VARCHAR(100) UNIQUE
);

-- Exam table
CREATE TABLE IF NOT EXISTS exam_table (
    exam_id SERIAL PRIMARY KEY,
    exam_name VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    semester INT NOT NULL CHECK (semester BETWEEN 1 AND 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Subject table
CREATE TABLE IF NOT EXISTS subject_table (
    subject_id SERIAL PRIMARY KEY,
    subject_name VARCHAR(100) NOT NULL,
    subject_code VARCHAR(20) UNIQUE NOT NULL,
    max_marks FLOAT NOT NULL DEFAULT 100,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Marksheet table
CREATE TABLE IF NOT EXISTS marksheet_table (
    id SERIAL PRIMARY KEY,
    std_id INT REFERENCES student_table(std_id) ON DELETE CASCADE,
    exam_id INT REFERENCES exam_table(exam_id) ON DELETE CASCADE,
    subject_id INT REFERENCES subject_table(subject_id) ON DELETE CASCADE,
    marks_obtained FLOAT NOT NULL CHECK (marks_obtained >= 0),
    added_by INT REFERENCES users(user_id),
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(std_id, exam_id, subject_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_marksheet_std ON marksheet_table(std_id);
CREATE INDEX IF NOT EXISTS idx_marksheet_exam ON marksheet_table(exam_id);
CREATE INDEX IF NOT EXISTS idx_student_enroll ON student_table(enroll_no);

-- Seed: Default admin user (password: admin123)
INSERT INTO users (user_name, user_password, designation) VALUES
('admin', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewuyfYosx0a0kIhW', 'admin')
ON CONFLICT (user_name) DO NOTHING;

INSERT INTO admin_table (user_id, first_name, last_name, email_id)
SELECT user_id, 'Super', 'Admin', 'admin@erp.edu'
FROM users WHERE user_name = 'admin'
ON CONFLICT DO NOTHING;
