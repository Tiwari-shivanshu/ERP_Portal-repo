import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Feedback } from "../components/Feedback";
import { useAuth } from "../state/AuthContext";

export function LoginPage() {
  const { isAuthenticated, auth, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    user_name: "",
    user_password: "",
    designation: "student"
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={auth?.role === "admin" ? "/admin" : "/student"} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.user_name || !form.user_password) {
      setError("Please enter both username and password.");
      return;
    }

    setLoading(true);
    try {
      const session = await login(form);
      navigate(session.role === "admin" ? "/admin" : "/student", { replace: true });
    } catch (submitError) {
      setError(submitError.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-layout">
        <section className="login-copy">
          <p className="eyebrow">Academic ERP Revamp</p>
          <h1>
            A sharper, faster portal for results, records, and academic operations.
          </h1>
          <p>
            This React frontend keeps the same backend API and workflows, but wraps
            them in a modern dashboard experience designed for both admin teams and students.
          </p>
          <div className="feature-grid">
            <article>
              <strong>Unified workflows</strong>
              <span>Students, exams, subjects, marks, and results in one place.</span>
            </article>
            <article>
              <strong>Persistent sessions</strong>
              <span>Role-aware routing with local session persistence.</span>
            </article>
            <article>
              <strong>Export-ready marksheets</strong>
              <span>Review in-app and generate polished PDFs when needed.</span>
            </article>
          </div>
        </section>

        <section className="login-card-modern">
          <div className="login-card-head">
            <p className="eyebrow">Sign In</p>
            <h2>ERP Portal Access</h2>
            <p>Use your existing API-backed credentials to enter the new workspace.</p>
          </div>

          <Feedback error={error} />

          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              <span>Username</span>
              <input
                value={form.user_name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, user_name: event.target.value }))
                }
                placeholder="Enter your username"
              />
            </label>

            <label>
              <span>Password</span>
              <input
                type="password"
                value={form.user_password}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    user_password: event.target.value
                  }))
                }
                placeholder="Enter your password"
              />
            </label>

            <div className="segmented-control">
              {["student", "admin"].map((role) => (
                <button
                  key={role}
                  type="button"
                  className={
                    form.designation === role
                      ? "segment segment--active"
                      : "segment"
                  }
                  onClick={() =>
                    setForm((current) => ({ ...current, designation: role }))
                  }
                >
                  {role}
                </button>
              ))}
            </div>

            <button className="primary-button" disabled={loading} type="submit">
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <p className="helper-text">Default admin credentials: `admin` / `admin123`</p>
        </section>
      </div>
    </div>
  );
}
