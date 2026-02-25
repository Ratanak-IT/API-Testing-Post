import React from "react";

export type ServicePayload = {
  title: string;
  description: string;
  categoryId: string;
  status: "ACTIVE" | "INACTIVE" | string;
  imageUrls: string[];
};

type Category = { id: string; name: string; type?: string };

export default function ServiceForm({
  value,
  onChange,
  categories,
}: {
  value: ServicePayload;
  onChange: (next: ServicePayload) => void;
  categories: Category[];
}) {
  const set = <K extends keyof ServicePayload>(k: K, v: ServicePayload[K]) => onChange({ ...value, [k]: v });

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
      <h2 className="text-lg font-semibold mb-4">Service Details</h2>

      <Field label="Title">
        <input
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-3"
          value={value.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="e.g. UI/UX design for mobile app"
        />
      </Field>

      <Field label="Description">
        <textarea
          className="w-full min-h-[120px] rounded-xl bg-zinc-950 border border-zinc-800 p-3"
          value={value.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Explain what you provide, deliverables, timeline..."
        />
      </Field>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Category">
          <select
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-3"
            value={value.categoryId}
            onChange={(e) => set("categoryId", e.target.value)}
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Status">
          <select
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-3"
            value={value.status}
            onChange={(e) => set("status", e.target.value)}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </Field>

        <Field label="Image URLs (comma separated)">
          <input
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-3"
            value={value.imageUrls.join(",")}
            onChange={(e) =>
              set(
                "imageUrls",
                e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              )
            }
            placeholder="https://... , https://..."
          />
        </Field>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <label className="block text-sm mb-2 text-zinc-300">{label}</label>
      {children}
    </div>
  );
}