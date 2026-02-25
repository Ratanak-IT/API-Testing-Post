import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { authStore } from "../../auth/auth.store";


export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const { accessToken } = authStore.getState();

  if (accessToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

let refreshing: Promise<string> | null = null;

http.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<any>) => {
    const original = error.config as any;

    if (error.response?.status === 401 && !original?._retry) {
      original._retry = true;

      const { refreshToken, setTokens, logout } = authStore.getState();
      if (!refreshToken) {
        logout();
        return Promise.reject(error);
      }

      try {
        if (!refreshing) {
          refreshing = (async () => {
            // POST /api/users/refresh { refreshToken }
            const r = await axios.post(
              `${import.meta.env.VITE_API_BASE_URL}/api/users/refresh`,
              { refreshToken },
              { headers: { "Content-Type": "application/json" } }
            );

            const newAccess = (r.data as any).accessToken as string;
            const newRefresh = (r.data as any).refreshToken ?? refreshToken;

            setTokens(newAccess, newRefresh);
            return newAccess;
          })();
        }

        const newAccess = await refreshing;
        refreshing = null;

        original.headers = original.headers ?? {};
        original.headers.Authorization = `Bearer ${newAccess}`;
        return http.request(original);
      } catch (e) {
        refreshing = null;
        logout();
        return Promise.reject(e);
      }
    }

    return Promise.reject(error);
  }
);