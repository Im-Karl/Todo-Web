// frontend/src/api/todoApi.ts
import axios from 'axios';
import axiosInstance from '../utils/axiosInstance';

const API_URL = 'http://localhost:5000/api/todos';

export interface Todo {
    _id: string;
    title: string;
    description: string;
    isCompleted: boolean;
    createdAt: string; 
}

// Kiểu dữ liệu chính xác cho Infinite Query (phải khớp với server)
export interface TodosPage {
    data: Todo[];
    nextCursor: number | undefined;
}

// 1. Service Phân trang (Infinite Query)
export const getInfiniteTodos = async ({ pageParam = 0 }): Promise<TodosPage> => {
    // Truyền pageParam dưới dạng query string
    const response = await axiosInstance.get(API_URL, { params: { pageParam } });
    return response.data;
};

// 2. Service Tạo Todo mới
export const createTodo = async (newTodo: { title: string, description: string }) => {
    const response = await axiosInstance.post(API_URL, newTodo);
    return response.data;
};

// 3. Service Cập nhật Todo (SỬ DỤNG CHO useToggleTodo)
export const updateTodo = async (todoId: string, updates: Partial<Todo>) => {
    const response = await axiosInstance.put(`${API_URL}/${todoId}`, updates);
    return response.data;
};

// 4. Service Lấy chi tiết Todo
export const getTodoById = async (id: string) => {
    const response = await axiosInstance.get(`${API_URL}/${id}`);
    return response.data;
};

// 5. Service Xóa Todo
export const deleteTodo = async (todoId: string) => {
    // axiosInstance tự động xử lý request DELETE
    await axiosInstance.delete(`${API_URL}/${todoId}`);
};