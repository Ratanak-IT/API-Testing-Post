import { http } from "./http";

export type Category = { id: string; name: string; type: "JOB" | "SERVICE" | string };

export async function getCategories() {
  // GET /api/jobs-service/categories :contentReference[oaicite:7]{index=7}
  const res = await http.get<Category[]>("/api/jobs-service/categories");
  return res.data;
}