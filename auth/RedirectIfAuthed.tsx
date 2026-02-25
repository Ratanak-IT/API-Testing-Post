import { Navigate } from "react-router-dom";
import { authStore } from "./auth.store";

export default function RedirectIfAuthed({ children }) {
  const accessToken = authStore((s) => s.accessToken);
  const userType = authStore((s) => s.userType);

  if (!accessToken) return children;

  const type = String(userType || "").toUpperCase();
  if (type === "FREELANCER") return <Navigate to="/freelancer" replace />;
  if (type === "BUSINESS_OWNER") return <Navigate to="/business" replace />;

  // fallback
  return <Navigate to="/login" replace />;
}