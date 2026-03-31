import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { clearAuth, loadAuth, saveAuth } from "../lib/storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => loadAuth());

  useEffect(() => {
    if (auth) {
      saveAuth(auth);
    } else {
      clearAuth();
    }
  }, [auth]);

  const value = useMemo(
    () => ({
      auth,
      isAuthenticated: Boolean(auth?.token),
      async login(credentials) {
        const data = await api.post("/auth/login", credentials);
        const nextAuth = {
          token: data.access_token,
          role: data.designation,
          userName: data.user_name,
          fullName: data.full_name
        };
        setAuth(nextAuth);
        return nextAuth;
      },
      logout() {
        setAuth(null);
      }
    }),
    [auth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
