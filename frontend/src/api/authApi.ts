import axios from "axios";
import axiosInstance from '../utils/axiosInstance';

const AUTH_URL = 'http://localhost:5000/api/auth';

export interface AuthResponse{
    _id: string;
    username: string;
    email: string;
    token: string;
}


export interface AuthData{
    email: string;
    password: string;
}

export const registerUser = async (data: AuthData & { username: string}): Promise<AuthResponse> => {
    const response = await axiosInstance.post(`${AUTH_URL}/register`, data);
    return response.data;
}

export const loginUser = async (data: AuthData): Promise<AuthResponse> => {
    const response = await axiosInstance.post(`${AUTH_URL}/login`, data);
    return response.data;
}

