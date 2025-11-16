import { createContext } from "react";
import type { AuthData, AuthResponse } from "../api/authApi";
import type { MutateOptions } from "@tanstack/react-query";

export interface UserInfo {
    _id: string;
    username: string;
    email: string;
    token: string;
}
type AuthMutationOptions = MutateOptions<AuthResponse, Error, AuthData & { username?: string }>;

export interface AuthContextType {
    user: UserInfo | null;
    isAuthenticated: boolean;
    login: (data: AuthData, options?: AuthMutationOptions) => void; 
    register: (data: AuthData & { username: string }, options?: AuthMutationOptions) => void;
    logout: () => void;
    isLoading: boolean;
    error: Error | null;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);