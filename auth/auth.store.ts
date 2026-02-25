import { create } from "zustand";

type UserType = "FREELANCER" | "BUSINESS_OWNER" | "ADMIN" | string;

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  userType: UserType | null;
  setTokens: (a: string, r: string) => void;
  setUserType: (t: UserType) => void;
  logout: () => void;
};

const LS_KEY = "careerpatch_auth";

function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as Partial<AuthState>) : {};
  } catch {
    return {};
  }
}

export const authStore = create<AuthState>((set, get) => ({
  accessToken: load().accessToken ?? null,
  refreshToken: load().refreshToken ?? null,
  userType: load().userType ?? null,

  setTokens: (accessToken, refreshToken) => {
    set({ accessToken, refreshToken });
    localStorage.setItem(LS_KEY, JSON.stringify({ ...get(), accessToken, refreshToken }));
  },

  setUserType: (userType) => {
    set({ userType });
    localStorage.setItem(LS_KEY, JSON.stringify({ ...get(), userType }));
  },

  logout: () => {
    set({ accessToken: null, refreshToken: null, userType: null });
    localStorage.removeItem(LS_KEY);
  },
}));