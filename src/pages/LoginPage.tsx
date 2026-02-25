import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../api/auth.api";
import { getMe } from "../api/users.api";
import { authStore } from "../../auth/auth.store";


export default function LoginPage() {
  const nav = useNavigate();
  const setTokens = authStore((s) => s.setTokens);
  const setUserType = authStore((s) => s.setUserType);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const accessToken = authStore((s)=>s.accessToken);
const userType = authStore((s)=>s.userType);
useEffect(()=>{
  if(accessToken && userType==="BUSINESS_OWNER") nav("/business");
  if(accessToken && userType==="FREELANCER") nav("/freelancer");
},[accessToken,userType]);
  async function onSubmit(e: React.FormEvent) {
  e.preventDefault();
  setErr(null);

  try {
    const t: any = await login({ email, password });
    console.log("LOGIN TOKENS:", t);

    setTokens(t.accessToken, t.refreshToken);

    // ✅ Use role from login response (no /me request)
    const type = String(t.role || "").toUpperCase();
    setUserType(type);

    if (type === "FREELANCER") nav("/freelancer");
    else if (type === "BUSINESS_OWNER") nav("/business");
    else setErr("Unknown role: " + type);
  } catch (e: any) {
    console.log("LOGIN ERROR STATUS:", e?.response?.status);
    console.log("LOGIN ERROR DATA:", e?.response?.data);
    setErr(e?.response?.data?.message ?? "Login failed");
  }
}

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex items-center justify-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 shadow">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">Sign in</h1>
          <p className="text-sm text-zinc-400">Freelancer / Business Owner</p>
        </div>

        {err && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm">{err}</div>}

        <label className="block text-sm mb-2">Email</label>
        <input className="mb-4 w-full rounded-xl bg-zinc-950 border border-zinc-800 p-3"
          value={email} onChange={(e) => setEmail(e.target.value)} />

        <label className="block text-sm mb-2">Password</label>
        <input type="password" className="mb-6 w-full rounded-xl bg-zinc-950 border border-zinc-800 p-3"
          value={password} onChange={(e) => setPassword(e.target.value)} />

        <button className="w-full rounded-xl bg-white text-zinc-950 py-3 font-medium hover:opacity-90">
          Login
        </button>

        <p className="mt-4 text-sm text-zinc-400">
          No account? <Link className="text-white underline" to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}