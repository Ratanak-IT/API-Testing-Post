import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getCategories } from "../../api/categories.api";
import { createJob, deleteJob, getOwnJobs, updateJob } from "../../api/jobs.api";
import JobForm, { JobPayload } from "./JobForm";
import { authStore } from "../../../auth/auth.store";

// ✅ IMPORTANT: adjust this path to match your project
// If this file is src/pages/business/BusinessDashboard.tsx then:


type AnyJob = any;

function normalizeJobToPayload(job: AnyJob): JobPayload {
  return {
    title: job?.title ?? "",
    description: job?.description ?? "",
    categoryId: job?.categoryId ?? job?.category?.id ?? "",
    budget: Number(job?.budget ?? 0),
    jobImages: Array.isArray(job?.jobImages) ? job.jobImages : [],
    status: job?.status ?? "DRAFT",
  };
}

const EMPTY_FORM: JobPayload = {
  title: "",
  description: "",
  categoryId: "",
  budget: 0,
  jobImages: [],
  status: "DRAFT",
};

export default function BusinessDashboard() {
  const qc = useQueryClient();
  const logout = authStore((s) => s.logout);

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const { data: jobs } = useQuery({
    queryKey: ["ownJobs"],
    queryFn: getOwnJobs,
  });

  // ✅ categories can be {data:[]}, {items:[]}, {results:[]}, or []
  const categoriesArray = useMemo(() => {
    const raw: any = categories;
    if (Array.isArray(raw)) return raw;
    if (Array.isArray(raw?.data)) return raw.data;
    if (Array.isArray(raw?.items)) return raw.items;
    if (Array.isArray(raw?.results)) return raw.results;
    return [];
  }, [categories]);

  const jobCategories = categoriesArray;

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const jobsArray: AnyJob[] = useMemo(() => {
    const raw: any = jobs;
    if (Array.isArray(raw)) return raw;
    if (Array.isArray(raw?.data)) return raw.data;
    if (Array.isArray(raw?.items)) return raw.items;
    if (Array.isArray(raw?.results)) return raw.results;
    return [];
  }, [jobs]);

  const selectedJob = useMemo(() => {
    return jobsArray.find((j: any) => j.id === selectedJobId) ?? null;
  }, [jobsArray, selectedJobId]);

  const [form, setForm] = useState<JobPayload>(EMPTY_FORM);

  function pickJob(job: AnyJob) {
    setErr(null);
    setSelectedJobId(job.id);
    setForm(normalizeJobToPayload(job));
  }

  function resetNew() {
    setErr(null);
    setSelectedJobId(null);
    setForm(EMPTY_FORM);
  }

  function buildPayload(): JobPayload | null {
    const payload: JobPayload = {
      title: String(form.title || "").trim(),
      description: String(form.description || "").trim(),
      categoryId: String(form.categoryId || "").trim(),
      budget: Number(form.budget || 0),
      jobImages: Array.isArray(form.jobImages) ? form.jobImages : [],
      status: String(form.status || "DRAFT").toUpperCase(),
    };

    // ✅ basic validation to avoid 400
    if (!payload.title) return setErr("Title is required."), null;
    if (!payload.description) return setErr("Description is required."), null;
    if (!payload.categoryId) return setErr("Category is required."), null;
    if (!Number.isFinite(payload.budget) || payload.budget <= 0)
      return setErr("Budget must be > 0."), null;

    setErr(null);
    return payload;
  }

  const createMut = useMutation({
    mutationFn: async (payload: JobPayload) => {
      try {
        return await createJob(payload);
      } catch (e: any) {
        console.log("CREATE JOB STATUS:", e?.response?.status);
        console.log("CREATE JOB DATA:", e?.response?.data);
        throw e;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownJobs"] });
      resetNew();
    },
    onError: (e: any) => {
      setErr(e?.response?.data?.message || JSON.stringify(e?.response?.data) || "Create job failed");
    },
  });

  const updateMut = useMutation({
    mutationFn: (vars: { id: string; payload: JobPayload }) =>
      updateJob(vars.id, vars.payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownJobs"] });
    },
    onError: (e: any) => {
      setErr(e?.response?.data?.message || JSON.stringify(e?.response?.data) || "Update job failed");
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteJob(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownJobs"] });
      resetNew();
    },
    onError: (e: any) => {
      setErr(e?.response?.data?.message || JSON.stringify(e?.response?.data) || "Delete job failed");
    },
  });

  const busy = createMut.isPending || updateMut.isPending || deleteMut.isPending;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Business Dashboard</h1>
            <p className="text-sm text-zinc-400">Create and manage jobs</p>
          </div>
          <button
            onClick={logout}
            className="rounded-xl border border-zinc-700 px-4 py-2 hover:bg-zinc-900"
          >
            Logout
          </button>
        </div>

        {err && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm">
            {err}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          {/* Left: Job list */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">My Jobs</h2>
              <button
                onClick={resetNew}
                className="rounded-xl bg-white text-zinc-950 px-3 py-2 text-sm font-medium hover:opacity-90"
              >
                + New
              </button>
            </div>

            <div className="space-y-2">
              {jobsArray.length === 0 && (
                <div className="text-sm text-zinc-400 border border-zinc-800 rounded-xl p-3 bg-zinc-950/40">
                  No jobs yet.
                </div>
              )}

              {jobsArray.map((j) => {
                const active = j.id === selectedJobId;
                return (
                  <button
                    key={j.id}
                    onClick={() => pickJob(j)}
                    className={`w-full text-left rounded-xl border p-3 transition ${
                      active
                        ? "border-white bg-zinc-950"
                        : "border-zinc-800 bg-zinc-950/40 hover:bg-zinc-950"
                    }`}
                  >
                    <div className="font-medium">{j.title ?? "Untitled Job"}</div>
                    <div className="text-xs text-zinc-400 mt-1 line-clamp-2">
                      {j.description ?? ""}
                    </div>
                    <div className="mt-2 flex gap-2 text-xs">
                      <span className="rounded-full border border-zinc-700 px-2 py-0.5">
                        {j.status ?? "DRAFT"}
                      </span>
                      {"budget" in j && (
                        <span className="rounded-full border border-zinc-700 px-2 py-0.5">
                          ${Number(j.budget ?? 0)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Form + actions */}
          <div className="space-y-6">
            <JobForm value={form} onChange={setForm} categories={jobCategories as any} />

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
              <div className="flex flex-wrap gap-3">
                {!selectedJobId ? (
                  <button
                    disabled={busy}
                    onClick={() => {
                      const payload = buildPayload();
                      if (payload) createMut.mutate(payload);
                    }}
                    className="rounded-xl bg-white text-zinc-950 px-4 py-2 font-medium hover:opacity-90 disabled:opacity-60"
                  >
                    Create Job
                  </button>
                ) : (
                  <button
                    disabled={busy}
                    onClick={() => {
                      const payload = buildPayload();
                      if (payload) updateMut.mutate({ id: selectedJobId, payload });
                    }}
                    className="rounded-xl bg-white text-zinc-950 px-4 py-2 font-medium hover:opacity-90 disabled:opacity-60"
                  >
                    Update Job
                  </button>
                )}

                {selectedJobId && (
                  <button
                    disabled={busy}
                    onClick={() => deleteMut.mutate(selectedJobId)}
                    className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 hover:bg-red-500/20 disabled:opacity-60"
                  >
                    Delete Job
                  </button>
                )}
              </div>

              <div className="mt-4">
                <div className="text-sm text-zinc-300 mb-2">Selected Job (API)</div>
                <pre className="text-xs bg-zinc-950 border border-zinc-800 rounded-xl p-4 overflow-auto">
                  {JSON.stringify(selectedJob ?? null, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}