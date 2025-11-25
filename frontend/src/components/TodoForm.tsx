import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateTodo } from '../hooks/useTodos';

const todoSchema = z.object({
    title: z.string().min(3, "Tiêu đề phải có ít nhất 3 ký tự."),
    description: z.string().optional(),
    subtasks: z.array(
        z.object({
            name: z.string().min(1, "Tên công việc phụ không được để trống"),
        })
    ).optional(),
});
type TodoFormInput = z.infer<typeof todoSchema>;

const TodoForm: React.FC = () => {
    const { 
        register, 
        handleSubmit, 
        reset,
        control, // <-- Cần control cho useFieldArray
        formState: { errors } 
    } = useForm<TodoFormInput>({
        resolver: zodResolver(todoSchema), 
        defaultValues: {
            subtasks: [{ name: "" }] 
        }
    });

    // 2. Sử dụng useFieldArray
    const { fields, append, remove } = useFieldArray({
        control, 
        name: "subtasks", 
    });

    const createMutation = useCreateTodo();

    const onSubmit = (data: TodoFormInput) => {
        const subtasksFiltered = data.subtasks?.filter(st => st.name.trim() !== '');

        createMutation.mutate({ ...data, subtasks: subtasksFiltered }, {
            onSuccess: () => {
                reset({ title: "", description: "", subtasks: [{ name: "" }] });
            }
        });
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 rounded-xl shadow-2xl mb-8 border border-gray-100">
            <h3 className="text-2xl font-semibold mb-6 text-gray-700">✍️ Thêm Todo Mới</h3>
            
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-600 mb-1">Tiêu đề</label>
                <input type="text" {...register("title")} className={`w-full p-3 border rounded-lg focus:ring-2 ${errors.title ? 'border-red-500' : 'border-gray-300'}`} />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-600 mb-1">Mô tả</label>
                <textarea {...register("description")} rows={3} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-200" />
            </div>

            {/* 3. Logic useFieldArray cho Subtasks */}
            <div className="mb-6 border p-4 rounded-xl bg-gray-50">
                <h4 className="font-medium text-gray-700 mb-3 flex justify-between items-center">
                    Công việc phụ (Subtasks)
                    <button 
                        type="button" 
                        onClick={() => append({ name: "" })}
                        className="text-white bg-green-500 hover:bg-green-600 text-xs font-bold py-1 px-3 rounded transition duration-150"
                    >
                        + Thêm Subtask
                    </button>
                </h4>
                
                {fields.map((field, index) => (
                    <div key={field.id} className="flex items-center space-x-2 mb-2">
                        <input
                            {...register(`subtasks.${index}.name`)} 
                            className={`w-full p-2 border rounded-lg focus:ring-1 ${errors.subtasks?.[index]?.name ? 'border-red-500' : 'border-gray-300'}`}
                            placeholder={`Tên Subtask #${index + 1}`}
                        />
                        <button
                            type="button"
                            onClick={() => remove(index)}
                            className="text-red-500 hover:text-red-700 p-2 text-sm disabled:opacity-50"
                            disabled={fields.length === 1}
                        >
                            Xóa
                        </button>
                    </div>
                ))}
            </div>
            
            <button 
                type="submit" 
                disabled={createMutation.isPending} 
                className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition duration-150 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
                {createMutation.isPending ? 'Đang tạo...' : 'Thêm Todo'}
            </button>
            {createMutation.isError && <p className="text-red-500 text-sm mt-3 text-center">Lỗi: Không thể tạo Todo!</p>}
        </form>
    );
};

export default TodoForm;