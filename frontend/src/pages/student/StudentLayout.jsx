import { Outlet } from "react-router-dom";
import { AppShell } from "../../components/AppShell";

const navItems = [
  { to: "/student", label: "My Dashboard", caption: "Profile and exam overview" },
  { to: "/student/marksheet", label: "Marksheet", caption: "Review and download results" }
];

export function StudentLayout() {
  return (
    <AppShell
      title="Student Dashboard"
      subtitle="Track your academic profile, available exam results, and downloadable marksheets in a calmer, more polished interface."
      navItems={navItems}
      accent="student"
    >
      <Outlet />
    </AppShell>
  );
}
