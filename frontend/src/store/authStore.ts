import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'OPERATOR' | string;

export interface User {
 id: string;
 username: string;
 role: UserRole;
 [key: string]: any;
}

interface AuthState {
 token: string | null;
 user: User | null;
 isAuthenticated: boolean;
 login: (token: string, user: User) => void;
 logout: () => void;
}

export const useAuthStore = create<AuthState>()(
 persist(
 (set) => ({
 token: null,
 user: null,
 isAuthenticated: false,
 login: (token, user) => set({ token, user, isAuthenticated: true }),
 logout: () => set({ token: null, user: null, isAuthenticated: false }),
 }),
 {
 name: 'auth-storage', // Persist auth state to localStorage
 }
 )
);
