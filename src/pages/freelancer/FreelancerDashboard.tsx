import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getCategories } from "../../api/categories.api";
import {
  createService,
  deleteService,
  getMyService,
  updateService,
} from "../../api/services.api";

import ServiceForm, { ServicePayload } from "./ServiceForm";
import { authStore } from "../../../auth/auth.store";

type AnyService = any;

function normalizeServiceToPayload(svc: AnyService): ServicePayload {
  return {
    title: svc?.title ?? "",
    description: svc?.description ?? "",
    categoryId: svc?.categoryId ?? svc?.category?.id ?? "",
    status: svc?.status ?? "ACTIVE",
    imageUrls: Array.isArray(svc?.imageUrls) ? svc.imageUrls : [],
  };
}

const EMPTY: ServicePayload = {
  title: "",
  description: "",
  categoryId: "",
  status: "ACTIVE",
  imageUrls: [],
};

export default function FreelancerDashboard() {
  const qc = useQueryClient();
  const logout = authStore((s) => s.logout);

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const { data: myService, isLoading: loadingService } = useQuery({
    queryKey: ["myService"],
    queryFn: getMyService,
  });

  const rawCategories: any = categories;

const categoriesArray = useMemo(() => {
  if (Array.isArray(rawCategories)) return rawCategories;
  if (Array.isArray(rawCategories?.data)) return rawCategories.data;
  if (Array.isArray(rawCategories?.items)) return rawCategories.items;
  if (Array.isArray(rawCategories?.results)) return rawCategories.results;
  return [];
}, [rawCategories]);

const serviceCategories = useMemo(() => {
  return categoriesArray.filter((c: any) =>
    String(c.type || "").toUpperCase().includes("SERVICE")
  );
}, [categoriesArray]);

  const serviceId = (myService as any)?.id ?? null;

  const [form, setForm] = useState<ServicePayload>(EMPTY);

  // Auto-fill form when myService loads
  useEffect(() => {
    if (myService && serviceId) {
      setForm(normalizeServiceToPayload(myService));
    } else if (!serviceId) {
      setForm(EMPTY);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceId]);

  const createMut = useMutation({
    mutationFn: (payload: ServicePayload) => createService(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myService"] }),
  });

  const updateMut = useMutation({
    mutationFn: (vars: { id: string; payload: ServicePayload }) =>
      updateService(vars.id, vars.payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myService"] }),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteService(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myService"] });
      setForm(EMPTY);
    },
  });

  const busy =
    createMut.isPending || updateMut.isPending || deleteMut.isPending;

  function resetNew() {
    setForm(EMPTY);
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Freelancer Dashboard</h1>
            <p className="text-sm text-zinc-400">Manage your service</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={resetNew}
              className="rounded-xl border border-zinc-700 px-4 py-2 hover:bg-zinc-900"
            >
              + New
            </button>

            <button
              onClick={logout}
              className="rounded-xl border border-zinc-700 px-4 py-2 hover:bg-zinc-900"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left: Service Form */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">
                  {serviceId ? "Update Service" : "Create Service"}
                </h2>

                {loadingService && (
                  <span className="text-xs text-zinc-400">Loading...</span>
                )}
              </div>

              <ServiceForm
                value={form}
                onChange={setForm}
                categories={serviceCategories as any}
              />

              <div className="flex gap-3 mt-4">
                {!serviceId ? (
                  <button
                    disabled={busy}
                    onClick={() => createMut.mutate(form)}
                    className="rounded-xl bg-white text-zinc-950 px-4 py-2 font-medium hover:opacity-90 disabled:opacity-60"
                  >
                    Create
                  </button>
                ) : (
                  <button
                    disabled={busy}
                    onClick={() =>
                      updateMut.mutate({ id: serviceId, payload: form })
                    }
                    className="rounded-xl bg-white text-zinc-950 px-4 py-2 font-medium hover:opacity-90 disabled:opacity-60"
                  >
                    Update
                  </button>
                )}

                {serviceId && (
                  <button
                    disabled={busy}
                    onClick={() => deleteMut.mutate(serviceId)}
                    className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 hover:bg-red-500/20 disabled:opacity-60"
                  >
                    Delete
                  </button>
                )}
              </div>

              {(createMut.error || updateMut.error || deleteMut.error) && (
                <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm">
                  {(createMut.error as any)?.response?.data?.message ||
                    (updateMut.error as any)?.response?.data?.message ||
                    (deleteMut.error as any)?.response?.data?.message ||
                    "Something went wrong"}
                </div>
              )}
            </div>
          </div>

          {/* Right: Debug Preview */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
            <h2 className="font-semibold mb-3">My Service (API)</h2>
            <pre className="text-xs bg-zinc-950 border border-zinc-800 rounded-xl p-4 overflow-auto">
              {JSON.stringify(myService ?? null, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}