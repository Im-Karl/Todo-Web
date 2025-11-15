import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetTodoDetails, useDeleteTodo } from '../hooks/useTodos';


const TodoDetailsPage: React.FC = () => {
    //Lấy tham số động id từ URL ( ví dụ: todo/1)
    const {id} = useParams<{id: string}>()

    // Sử dụng useNavigate để điều hướng
    const navigate = useNavigate();

    // Sử dụng hook lấy chi tiết (dùng id làm dependency)
    const { data: todo, isPending, isError} = useGetTodoDetails(id);
    const deleteMutation = useDeleteTodo();

    const handleDelete = () => {
        if(window.confirm("Bạn có chắc chắn muốn xoá Todo này không?")){
            // Gọi mutation để xoá
            deleteMutation.mutate(id!, {
                onSuccess: () => {
                    // navigate('/') đã được xử lý trong useDeleteTodo Hook (Giai đoạn 2.B)
                },
            });
        }
    };

    if(isPending) return <div className='text-center p-10 text-gray-600'>Đang tải chi tiết Todo...</div>;

    // Xử lý khi không tìm thấy Todo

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

    // --- Hiển thị Chi tiết Todo (sử dụng Tailwind) ---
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

            <div className="flex space-x-4">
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