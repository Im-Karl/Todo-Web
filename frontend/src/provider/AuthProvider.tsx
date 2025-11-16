//AuthProvider.tsx

import React, { useState } from 'react';
import type { ReactNode } from 'react';
import * as authApi from '../api/authApi';
import { useMutation, useQueryClient } from '@tanstack/react-query'; // <-- THÊM MutateOptions
import type { MutateOptions } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import type { UserInfo, AuthContextType } from '../context/AuthContext';
import type { AuthData, AuthResponse } from '../api/authApi';

// Định nghĩa lại kiểu cho options ở đây để sử dụng trong triển khai
type AuthMutationOptions = MutateOptions<AuthResponse, Error, AuthData & { username?: string }, unknown>;

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserInfo | null>(() => {
        const storedUser = localStorage.getItem('userInfo');
        return storedUser ? JSON.parse(storedUser) : null;
    });

    const queryClient = useQueryClient();
    // const navigate = useNavigate();

    const saveUserInfo = (data: UserInfo) => {
        localStorage.setItem("userInfo", JSON.stringify(data));
        return data;
    };

    const loginMutation = useMutation({
        mutationFn: authApi.loginUser,
        onSuccess: (data) => {
            setUser(saveUserInfo(data));
        },
    });

    const registerMutation = useMutation({
        mutationFn: authApi.registerUser,
        onSuccess: (data) => {
            setUser(saveUserInfo(data));
        },
    });

    const logout = () => {
        localStorage.removeItem("userInfo");
        setUser(null);
        queryClient.clear();
    };

    const login = (data: authApi.AuthData, options?: AuthMutationOptions) => {
        loginMutation.mutate(data, options);
    };

    const register = (data: authApi.AuthData & { username: string }, options?: AuthMutationOptions) => {
        registerMutation.mutate(data, options);
    };

    const contextValue: AuthContextType = {
        user,
        isAuthenticated: !!user,
        login, 
        register, 
        logout,
        isLoading: loginMutation.isPending || registerMutation.isPending,
        error: loginMutation.error || registerMutation.error || null,
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};
