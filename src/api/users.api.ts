import { http } from "./http";

export type MeRes = {
  id: string;
  email: string;
  fullName: string;
  userType: string; // FREELANCER | BUSINESS_OWNER ...
};

export async function getMe() {
  // GET /api/users/me (bearer) :contentReference[oaicite:6]{index=6}
  const res = await http.get<MeRes>("/api/users/me");
  return res.data;
}