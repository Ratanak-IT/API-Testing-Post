import { Navigate, Outlet } from "react-router-dom";
import { authStore } from "./auth.store";


export function RequireAuth() {
  const accessToken = authStore((s) => s.accessToken);
  if (!accessToken) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export function RequireRole({ allow }: { allow: string[] }) {
  const accessToken = authStore((s) => s.accessToken);
  const userType = authStore((s) => s.userType);

  // ✅ token exists but userType not loaded yet → show loading (do NOT redirect)
  if (accessToken && !userType) {
    return <div className="min-h-screen bg-zinc-950 text-zinc-50 p-6">Loading...</div>;
  }

  const type = String(userType || "").toUpperCase();
  if (!allow.includes(type)) return <Navigate to="/login" replace />;
  return <Outlet />;
}