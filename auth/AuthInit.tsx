import { useEffect } from "react";

import { authStore } from "./auth.store";
import { getMe } from "../src/api/users.api";

export default function AuthInit({ children }: { children: React.ReactNode }) {
  const accessToken = authStore((s) => s.accessToken);
  const userType = authStore((s) => s.userType);
  const setUserType = authStore((s) => s.setUserType);
  const logout = authStore((s) => s.logout);

  useEffect(() => {
    async function run() {
      // if token exists but role missing, fetch /me once
      if (accessToken && !userType) {
        try {
          const me = await getMe();
          setUserType(String(me.userType || "").toUpperCase());
        } catch {
          logout();
        }
      }
    }
    run();
  }, [accessToken, userType, setUserType, logout]);

  return <>{children}</>;
}