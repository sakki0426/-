import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import axios from "axios";
import { API_BASE_URL } from "@/constants";
import type { User, TokenResponse } from "@/types";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName?: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,

  login: async (email, password) => {
    const { data } = await axios.post<TokenResponse>(`${API_BASE_URL}/auth/login`, {
      email,
      password,
    });
    await SecureStore.setItemAsync("access_token", data.access_token);
    await SecureStore.setItemAsync("refresh_token", data.refresh_token);
    set({ isAuthenticated: true });
  },

  register: async (email, password, fullName) => {
    const { data } = await axios.post<TokenResponse>(`${API_BASE_URL}/auth/register`, {
      email,
      password,
      full_name: fullName,
    });
    await SecureStore.setItemAsync("access_token", data.access_token);
    await SecureStore.setItemAsync("refresh_token", data.refresh_token);
    set({ isAuthenticated: true });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("access_token");
    await SecureStore.deleteItemAsync("refresh_token");
    set({ user: null, isAuthenticated: false });
  },
}));
