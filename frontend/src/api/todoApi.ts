import axios from 'axios';
import axiosInstance from '../utils/axiosInstance';
import type { MutateOptions } from '@tanstack/react-query';
import type { AuthData, AuthResponse } from './authApi';

const API_URL = 'http://localhost:5000/api/todos';

export interface Subtask { 
    _id?: string; 
    name: string;
    isCompleted: boolean;
}

export interface Todo {
    _id: string;
    title: string;
    description: string;
    isCompleted: boolean;
    createdAt: string; 
    subtasks?: Subtask[];
}

export interface TodosPage {
    data: Todo[];
    nextCursor: number | undefined;
}

export const getInfiniteTodos = async ({ pageParam = 0 }): Promise<TodosPage> => {
    const response = await axiosInstance.get(API_URL, { params: { pageParam } });
    return response.data;
};

export const createTodo = async (newTodo: { title: string, description?: string, subtasks?: { name: string }[], }) => {
    const response = await axiosInstance.post(API_URL, newTodo);
    return response.data;
};


export const updateTodo = async (todoId: string, updates: Partial<Todo>) => {
    const response = await axiosInstance.put(`${API_URL}/${todoId}`, updates);
    return response.data;
};

export const getTodoById = async (id: string) => {
    const response = await axiosInstance.get(`${API_URL}/${id}`);
    return response.data;
};

export const deleteTodo = async (todoId: string) => {
    await axiosInstance.delete(`${API_URL}/${todoId}`);
};

export const updateSubtask = async (
    todoId: string, 
    subtaskId: string, 
    updates: { isCompleted: boolean }
) => {
    const response = await axiosInstance.put(
        `${API_URL}/${todoId}/subtasks/${subtaskId}`,
        updates
    );
    return response.data;
};