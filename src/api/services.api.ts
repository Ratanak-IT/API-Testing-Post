import { http } from "./http";

export type ServicePayload = {
  title: string;
  description: string;
  categoryId: string;
  status: "ACTIVE" | "INACTIVE" | string;
  imageUrls: string[];
};

export async function createService(payload: ServicePayload) {
  // POST /api/jobs-service/services/create-new :contentReference[oaicite:8]{index=8}
  const res = await http.post("/api/jobs-service/services/create-new", payload);
  return res.data;
}

export async function getMyService() {
  // GET /api/jobs-service/services/own-service :contentReference[oaicite:9]{index=9}
  const res = await http.get("/api/jobs-service/services/own-service");
  return res.data;
}

export async function updateService(serviceId: string, payload: ServicePayload) {
  // PUT /api/jobs-service/services/{id} :contentReference[oaicite:10]{index=10}
  const res = await http.put(`/api/jobs-service/services/${serviceId}`, payload);
  return res.data;
}

export async function deleteService(serviceId: string) {
  // DELETE /api/jobs-service/services/{id} :contentReference[oaicite:11]{index=11}
  const res = await http.delete(`/api/jobs-service/services/${serviceId}`);
  return res.data;
}