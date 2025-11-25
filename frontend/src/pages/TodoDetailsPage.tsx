import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetTodoDetails, useDeleteTodo, useToggleSubtask } from '../hooks/useTodos';
import type { Todo,Subtask } from '../api/todoApi';


const TodoDetailsPage: React.FC = () => {
    const {id} = useParams<{id: string}>()

    const navigate = useNavigate();

    const { data: todo, isPending, isError} = useGetTodoDetails(id);
    const deleteMutation = useDeleteTodo();
    const toggleSubtaskMutation = useToggleSubtask();

    const handleToggleSubtask = (subtask: Subtask) => {
        if (!todo || !subtask._id) return;
        
        toggleSubtaskMutation.mutate({
            todoId: todo._id,
            subtaskId: subtask._id,
            isCompleted: subtask.isCompleted 
        });
    };

    const handleDelete = () => {
        if(window.confirm("Bạn có chắc chắn muốn xoá Todo này không?")){
            deleteMutation.mutate(id!, {
                onSuccess: () => {
                },
            });
        }
    };

    if(isPending) return <div className='text-center p-10 text-gray-600'>Đang tải chi tiết Todo...</div>;


    if(isError || !todo) return (
        <div className="text-center p-10 bg-red-100 text-red-700 rounded-lg">
            Todo ID: **{id}** không tìm thấy!
            <button 
                onClick={() => navigate('/')} 
                className="mt-4 ml-4 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded transition"
            >
                Quay lại Dashboard
            </button>
        </div>
    );

    return (
        <div className="bg-white p-8 rounded-xl shadow-2xl border border-gray-100">
            <h1 className="text-3xl font-extrabold text-gray-800 mb-4">{todo.title}</h1>
            
            <p className="text-xl text-gray-600 mb-6">{todo.description}</p>
            
            <div className="flex items-center space-x-4 mb-8">
                <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                    todo.isCompleted 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-yellow-100 text-yellow-700'
                }`}>
                    Trạng thái: **{todo.isCompleted ? 'Hoàn thành' : 'Đang chờ'}**
                </span>
                <span className="text-sm text-gray-500">
                    Tạo ngày: {new Date(todo.createdAt).toLocaleDateString()}
                </span>
            </div>

            {todo.subtasks && todo.subtasks.length > 0 && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                    <h3 className="text-xl font-bold mb-3 text-gray-700">Công việc phụ ({todo.subtasks.length})</h3>
                    <ul className="space-y-3">
                        {todo.subtasks.map((subtask: Subtask, index: number) => ( 
                            <li 
                                key={subtask._id || index} 
                                onClick={() => handleToggleSubtask(subtask)}
                                className={`flex items-center p-3 rounded-lg border shadow-sm transition duration-100 cursor-pointer ${
                                    subtask.isCompleted ? 'bg-green-50 border-green-300' : 'bg-white border-gray-200 hover:shadow-md'
                                }`}
                            >
                                <span className={`mr-4 w-5 h-5 flex items-center justify-center rounded-full border-2 ${subtask.isCompleted ? 'bg-green-500 border-green-500' : 'border-gray-400'}`}>
                                    {subtask.isCompleted && <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>}
                                </span>
                                <span className={`${subtask.isCompleted ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                                    {subtask.name}
                                </span>
                                {toggleSubtaskMutation.isPending && toggleSubtaskMutation.variables?.subtaskId === subtask._id && (
                                    <span className="ml-4 text-xs text-yellow-600"> Đang lưu...</span>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="flex space-x-4 mt-8">
                <button 
                    onClick={handleDelete}
                    disabled={deleteMutation.isPending}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition disabled:bg-gray-400"
                >
                    {deleteMutation.isPending ? 'Đang xóa...' : '🗑️ Xóa Todo'}
                </button>
                <button 
                    onClick={() => navigate('/')} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition"
                >
                    ⬅️ Về Dashboard
                </button>
            </div>
        </div>
    );
};

export default TodoDetailsPage;