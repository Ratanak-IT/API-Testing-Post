import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import RegisterPage from "./pages/RegisterPage";
import FreelancerDashboard from "./pages/freelancer/FreelancerDashboard";
import BusinessDashboard from "./pages/business/BusinessDashboard";
import { RequireAuth, RequireRole } from "../auth/auth.guard";
import LoginPage from "./pages/LoginPage";
import AllFreelancerPost from "./pages/listfreelancerpost/AllFreelancerPost";

export default function App() {
  return (
    <>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<RequireAuth />}>
          <Route element={<RequireRole allow={["FREELANCER"]} />}>
            <Route path="/freelancer" element={<FreelancerDashboard />} />
          </Route>

          <Route element={<RequireRole allow={["BUSINESS_OWNER"]} />}>
            <Route path="/business" element={<BusinessDashboard />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
    </>
  );
}