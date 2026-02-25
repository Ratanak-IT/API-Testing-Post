import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerBusiness, registerFreelancer } from "../api/auth.api";

type Role = "FREELANCER" | "BUSINESS_OWNER";

export default function RegisterPage() {
  const nav = useNavigate();
  const [role, setRole] = useState<Role>("FREELANCER");
  const [err, setErr] = useState<string | null>(null);

  // Keep it simple: build payload based on your Postman examples :contentReference[oaicite:18]{index=18}
  const [form, setForm] = useState<any>({
    fullName: "",
    gender: "Male",
    address: "",
    email: "",
    username: "",
    profileImageUrl: "",
    phone: "",
    userType: "FREELANCER",
    skills: [],
    portfolioUrl: "",
    experienceYears: 0,
    bio: "",
    companyName: "",
    companyWebsite: "",
    industry: "",
    password: "",
  });

  function set<K extends string>(k: K, v: any) {
    setForm((p: any) => ({ ...p, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
  e.preventDefault();
  setErr(null);

  try {
    if (role === "FREELANCER") {
      // build freelancer payload EXACTLY as backend expects
      const payload = {
        fullName: String(form.fullName || "").trim(),
        gender: form.gender || "Male",
        address: String(form.address || "").trim(),
        email: String(form.email || "").trim(),
        username: String(form.username || "").trim(),
        profileImageUrl: String(form.profileImageUrl || "").trim(),
        phone: String(form.phone || "").trim(),
        userType: "FREELANCER",
        skills: Array.isArray(form.skills) ? form.skills : [],
        portfolioUrl: String(form.portfolioUrl || "").trim(),
        experienceYears: Number(form.experienceYears || 0),
        bio: String(form.bio || "").trim(),
        password: String(form.password || ""),
      };

      // simple validation to avoid 400
      if (!payload.fullName || !payload.email || !payload.username || !payload.password) {
        setErr("Please fill fullName, email, username, password.");
        return;
      }
      if (!Array.isArray(payload.skills) || payload.skills.length === 0) {
        setErr("Please add at least 1 skill.");
        return;
      }

      await registerFreelancer(payload);
    } else {
      // build business payload EXACTLY as backend expects
      const payload = {
        fullName: String(form.fullName || "").trim(),
        gender: form.gender || "Male",
        profileImageUrl: String(form.profileImageUrl || "").trim(),
        email: String(form.email || "").trim(),
        phone: String(form.phone || "").trim(),
        userType: "BUSINESS_OWNER",
        companyName: String(form.companyName || "").trim(),
        companyWebsite: String(form.companyWebsite || "").trim(),
        industry: String(form.industry || "").trim(),
        password: String(form.password || ""),
      };

      if (!payload.fullName || !payload.email || !payload.companyName || !payload.password) {
        setErr("Please fill fullName, email, companyName, password.");
        return;
      }

      await registerBusiness(payload);
    }

    nav("/login");
  } catch (e: any) {
    // IMPORTANT: show backend error
    console.log("REGISTER ERROR STATUS:", e?.response?.status);
    console.log("REGISTER ERROR DATA:", e?.response?.data);
    setErr(e?.response?.data?.message || "Register failed (400). Check console log.");
  }
}

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex items-center justify-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-2xl rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 shadow">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Create account</h1>
            <p className="text-sm text-zinc-400">Choose Freelancer or Business Owner</p>
          </div>

          <div className="flex gap-2">
            <button type="button"
              onClick={() => setRole("FREELANCER")}
              className={`rounded-xl px-4 py-2 border ${role==="FREELANCER" ? "bg-white text-zinc-950 border-white" : "border-zinc-700"}`}>
              Freelancer
            </button>
            <button type="button"
              onClick={() => setRole("BUSINESS_OWNER")}
              className={`rounded-xl px-4 py-2 border ${role==="BUSINESS_OWNER" ? "bg-white text-zinc-950 border-white" : "border-zinc-700"}`}>
              Business
            </button>
          </div>
        </div>

        {err && <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm">{err}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Full name" value={form.fullName} onChange={(v) => set("fullName", v)} />
          <Input label="Email" value={form.email} onChange={(v) => set("email", v)} />
          <Input label="Phone" value={form.phone} onChange={(v) => set("phone", v)} />
          <Input label="Profile image URL" value={form.profileImageUrl} onChange={(v) => set("profileImageUrl", v)} />
          <Input label="Address" value={form.address} onChange={(v) => set("address", v)} />
          <Input label="Password" type="password" value={form.password} onChange={(v) => set("password", v)} />
        </div>

        {role === "FREELANCER" && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Username" value={form.username} onChange={(v) => set("username", v)} />
            <Input label="Portfolio URL" value={form.portfolioUrl} onChange={(v) => set("portfolioUrl", v)} />
            <Input label="Experience years" value={String(form.experienceYears)} onChange={(v) => set("experienceYears", Number(v||0))} />
            <Input
  label="Skills (comma separated)"
  value={(form.skills ?? []).join(",")}
  onChange={(v) =>
    set("skills", v.split(",").map((s) => s.trim()).filter(Boolean))
  }
/>
            <div className="md:col-span-2">
              <Textarea label="Bio" value={form.bio} onChange={(v) => set("bio", v)} />
            </div>
          </div>
        )}

        {role === "BUSINESS_OWNER" && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Company name" value={form.companyName} onChange={(v) => set("companyName", v)} />
            <Input label="Company website" value={form.companyWebsite} onChange={(v) => set("companyWebsite", v)} />
            <Input label="Industry" value={form.industry} onChange={(v) => set("industry", v)} />
          </div>
        )}

        <button className="mt-6 w-full rounded-xl bg-white text-zinc-950 py-3 font-medium hover:opacity-90">
          Register
        </button>

        <p className="mt-4 text-sm text-zinc-400">
          Already have account? <Link className="text-white underline" to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}

function Input(props: { label: string; value: string; onChange: (v: string)=>void; type?: string }) {
  return (
    <div>
      <label className="block text-sm mb-2">{props.label}</label>
      <input
        type={props.type ?? "text"}
        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-3"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </div>
  );
}

function Textarea(props: { label: string; value: string; onChange: (v: string)=>void }) {
  return (
    <div>
      <label className="block text-sm mb-2">{props.label}</label>
      <textarea
        className="w-full min-h-[110px] rounded-xl bg-zinc-950 border border-zinc-800 p-3"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </div>
  );
}