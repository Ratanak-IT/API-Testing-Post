import { http } from "./http";

export type LoginReq = { email: string; password: string };
export type LoginRes = { accessToken: string; refreshToken: string };

export async function login(data: LoginReq) {
  // POST /api/users/login
  const res = await http.post<LoginRes>("/api/users/login", data);
  return res.data;
}

export async function registerFreelancer(payload: any) {
  // POST /api/users/register-freelancer
  const res = await http.post("/api/users/register-freelancer", payload);
  return res.data;
}

export async function registerBusiness(payload: any) {
  // POST /api/users/register-business-owner
  const res = await http.post("/api/users/register-business-owner", payload);
  return res.data;
}