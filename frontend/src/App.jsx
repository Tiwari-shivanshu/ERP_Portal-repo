import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { LoginPage } from "./pages/LoginPage";
import { AdminLayout } from "./pages/admin/AdminLayout";
import { AdminHome } from "./pages/admin/AdminHome";
import { AllMarksPage } from "./pages/admin/AllMarksPage";
import { ExamCreatePage } from "./pages/admin/ExamCreatePage";
import { ExamsDirectoryPage } from "./pages/admin/ExamsDirectoryPage";
import { MarksEntryPage } from "./pages/admin/MarksEntryPage";
import { StudentCreatePage } from "./pages/admin/StudentCreatePage";
import { StudentsDirectoryPage } from "./pages/admin/StudentsDirectoryPage";
import { SubjectCreatePage } from "./pages/admin/SubjectCreatePage";
import { SubjectsDirectoryPage } from "./pages/admin/SubjectsDirectoryPage";
import { StudentLayout } from "./pages/student/StudentLayout";
import { StudentHome } from "./pages/student/StudentHome";
import { StudentMarksheetPage } from "./pages/student/StudentMarksheetPage";
import { useAuth } from "./state/AuthContext";

function HomeRedirect() {
  const { auth, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={auth?.role === "admin" ? "/admin" : "/student"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminHome />} />
        <Route path="students" element={<StudentsDirectoryPage />} />
        <Route path="students/new" element={<StudentCreatePage />} />
        <Route path="exams" element={<ExamsDirectoryPage />} />
        <Route path="exams/new" element={<ExamCreatePage />} />
        <Route path="subjects" element={<SubjectsDirectoryPage />} />
        <Route path="subjects/new" element={<SubjectCreatePage />} />
        <Route path="marks" element={<MarksEntryPage />} />
        <Route path="all-marks" element={<AllMarksPage />} />
      </Route>

      <Route
        path="/student"
        element={
          <ProtectedRoute role="student">
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentHome />} />
        <Route path="marksheet" element={<StudentMarksheetPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
