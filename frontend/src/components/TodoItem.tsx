// frontend/src/components/TodoItem.tsx (Cập nhật)
import React from 'react';
import { useToggleTodo } from '../hooks/useTodos';
import type { Todo } from '../api/todoMock';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

interface TodoItemProps {
    todo: Todo;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo }) => {
    const toggleMutation = useToggleTodo();
    const navigate = useNavigate(); // Sử dụng useNavigate

    const handleToggle = (e: React.MouseEvent) => {
        // Ngăn chặn event click lan truyền lên div cha nếu có logic khác
        e.stopPropagation(); 
        toggleMutation.mutate(todo);
    };

    const handleViewDetails = () => {
        // Điều hướng đến trang chi tiết
        navigate(`/todo/${todo._id}`); 
    };

    // Áp dụng Tailwind CSS
    const baseClasses = "flex justify-between items-center p-4 mb-3 rounded-lg shadow-md cursor-pointer transition duration-200 ease-in-out transform hover:scale-[1.01]";
    const styleClass = todo.isCompleted 
        ? "bg-green-100 border-l-4 border-green-500 line-through text-gray-500"
        : "bg-white border-l-4 border-blue-500 hover:bg-gray-50";

    return (
        <div className={`${baseClasses} ${styleClass}`} onClick={handleViewDetails}>
            <div>
                <strong className="text-lg">{todo.title}</strong>
                <p className="text-sm text-gray-600 mt-1">{todo.description}</p>
            </div>
            <div className="flex space-x-3 items-center">
                <button 
                    onClick={handleToggle}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold text-sm py-1 px-3 rounded-full shadow-md transition duration-150"
                >
                    {todo.isCompleted ? 'Hủy' : 'Hoàn thành'}
                </button>
                {toggleMutation.isPending && <span className="text-sm text-yellow-600 font-medium ml-4">...Lưu</span>}
            </div>
        </div>
    );
};

export default TodoItem;