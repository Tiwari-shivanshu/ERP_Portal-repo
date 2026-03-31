import { Outlet } from "react-router-dom";
import { AppShell } from "../../components/AppShell";

const navItems = [
  { to: "/admin", label: "Dashboard", caption: "Overview and recent activity" },
  { to: "/admin/students", label: "Students", caption: "Directory and onboarding" },
  { to: "/admin/exams", label: "Exams", caption: "Registry and session setup" },
  { to: "/admin/subjects", label: "Subjects", caption: "Catalog and subject creation" },
  { to: "/admin/marks", label: "Marks Entry", caption: "Focused score submission" },
  { to: "/admin/all-marks", label: "All Marks", caption: "Search and review ledger" }
];

export function AdminLayout() {
  return (
    <AppShell
      title="Administrative Workspace"
      subtitle="Manage the complete academic pipeline with the same API logic and a cleaner, task-focused interface."
      navItems={navItems}
      accent="admin"
    >
      <Outlet />
    </AppShell>
  );
}
