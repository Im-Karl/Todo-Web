// frontend/src/components/TodoForm.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateTodo } from '../hooks/useTodos';

// Định nghĩa Schema validation trực tiếp (đơn giản hóa)
const todoSchema = z.object({
    title: z.string().min(3, "Tiêu đề phải có ít nhất 3 ký tự."),
    description: z.string().optional(),
});
type TodoFormInput = z.infer<typeof todoSchema>;

const TodoForm: React.FC = () => {
    const { register, handleSubmit, reset, formState: { errors } } = useForm<TodoFormInput>({
        resolver: zodResolver(todoSchema), 
    });

    const createMutation = useCreateTodo();

    const onSubmit = (data: TodoFormInput) => {
        createMutation.mutate({
            ...data,
            description: data.description ?? ''   // đảm bảo là string
        }, {
            onSuccess: () => {
                reset(); 
            }
        });
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-gray-50 p-6 rounded-xl shadow-lg mb-8 border border-gray-200">
            <h3 className="text-2xl font-semibold mb-4 text-gray-700">✍️ Thêm Todo Mới</h3>
            
            <div className="mb-4">
                <label htmlFor="title" className="block text-sm font-medium text-gray-600 mb-1">Tiêu đề</label>
                <input 
                    id="title" 
                    type="text" 
                    {...register("title")} 
                    className={`w-full p-3 border rounded-lg focus:ring-2 ${errors.title ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div className="mb-6">
                <label htmlFor="description" className="block text-sm font-medium text-gray-600 mb-1">Mô tả</label>
                <textarea 
                    id="description" 
                    {...register("description")} 
                    rows={3}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-200"
                />
            </div>

            <button 
                type="submit" 
                disabled={createMutation.isPending} 
                className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition duration-150 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
                {createMutation.isPending ? 'Đang tạo...' : 'Thêm Todo'}
            </button>
            {createMutation.isError && <p className="text-red-500 text-sm mt-3 text-center">Lỗi: Không thể tạo Todo!</p>}
        </form>
    );
};

export default TodoForm;