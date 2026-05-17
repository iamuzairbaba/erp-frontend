import { create } from "zustand";

export const useAuthStore = create((set) => ({
  token: null,
  user: null,
  permissions: [],
  tenantConfig: null,
  colorMode: "light",
  setSession: (payload) =>
    set({
      token: payload.token || payload.accessToken,
      user: payload.user,
      permissions: payload.permissions,
      tenantConfig: payload.tenantConfig,
    }),
  updateTenantConfig: (tenantConfig) => set({ tenantConfig }),
  toggleColorMode: () =>
    set((state) => ({
      colorMode: state.colorMode === "light" ? "dark" : "light",
    })),
  clearSession: () =>
    set({
      token: null,
      user: null,
      permissions: [],
      tenantConfig: null,
    }),
}));
