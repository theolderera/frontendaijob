import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'Candidate' | 'Organization' | 'Admin';

interface UserData {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
}

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: UserData | null;
  setToken: (token: string) => void;
  setRefreshToken: (refreshToken: string) => void;
  setUser: (user: UserData) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      user: null,

      setToken: (token) => set({ token }),
      setRefreshToken: (refreshToken) => set({ refreshToken }),
      setUser: (user) => set({ user }),

      logout: () => set({ token: null, refreshToken: null, user: null }),
    }),
    {
      name: 'auth-storage',
    }
  )
);
