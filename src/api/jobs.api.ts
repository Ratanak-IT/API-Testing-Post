import { http } from "./http";

export type JobPayload = {
  title: string;
  description: string;
  categoryId: string;
  budget: number;
  jobImages: string[];
  status: "DRAFT" | "OPEN" | "CLOSED" | string;
};

export async function createJob(payload: JobPayload) {
  // POST /api/jobs-service/jobs/create-job :contentReference[oaicite:12]{index=12}
  const res = await http.post("/api/jobs-service/jobs/create-job", payload);
  return res.data;
}

export async function getOwnJobs() {
  // GET /api/jobs-service/jobs/get-own-jobs :contentReference[oaicite:13]{index=13}
  const res = await http.get("/api/jobs-service/jobs/get-own-jobs");
  return res.data;
}

export async function updateJob(jobId: string, payload: JobPayload) {
  // PUT /api/jobs-service/jobs/{id} :contentReference[oaicite:14]{index=14}
  const res = await http.put(`/api/jobs-service/jobs/${jobId}`, payload);
  return res.data;
}

export async function deleteJob(jobId: string) {
  // DELETE /api/jobs-service/jobs/{id} :contentReference[oaicite:15]{index=15}
  const res = await http.delete(`/api/jobs-service/jobs/${jobId}`);
  return res.data;
}