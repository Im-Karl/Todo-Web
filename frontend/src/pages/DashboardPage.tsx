// frontend/src/App.tsx
import React from 'react';
import TodoForm from '../components/TodoForm';
import TodoItem from '../components/TodoItem';
import { useInfiniteGetTodos } from '../hooks/useTodos';
import { useInView } from 'react-intersection-observer'; // Thư viện cho auto-load


// Tạo một component riêng cho Logic Auto-Load (tự động tải trang khi cuộn xuống)
const InfiniteLoader: React.FC<{ fetchNextPage: () => void, hasNextPage: boolean, isFetchingNextPage: boolean}> = ({ fetchNextPage, hasNextPage, isFetchingNextPage}) => {
    const {ref, inView} = useInView();

    React.useEffect(() => {
        if( inView && hasNextPage && !isFetchingNextPage){
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

    return(
        <div ref={ref} className='text-center py-4'>
            {isFetchingNextPage ? (
                <p className="text-blue-500">Đang tải trang tiếp theo...</p>
            ): hasNextPage ? (
                // Nếu auto-load bị lỗi, người dùng có thể click nút này
                <button onClick={() => fetchNextPage()} className="bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 px-4 rounded-lg transition">
                    Tải thêm
                </button>
            ) : (
                <p className="text-gray-500">--- Đã tải hết Todos ---</p>
            )}
        </div>
    );
};

const DashboardPage: React.FC = () => {
    // Sử dụng Hook Infinite Query
    const { 
        data, 
        isPending, 
        isError, 
        error, 
        fetchNextPage, 
        hasNextPage, 
        isFetchingNextPage 
    } = useInfiniteGetTodos();

    // Dữ liệu đã được gộp lại thành 1 mảng bởi hàm select trong hook
    const todos = data?.pages; 
    const totalTodos = todos?.length || 0;

    return (
        <div>
            <TodoForm />

            <h2 className="text-2xl font-bold text-gray-700 mb-4 border-b-2 pb-1 mt-6">
                Danh sách Todos ({totalTodos})
            </h2>

            {isPending && <div className="text-center text-blue-500 py-10">Đang tải trang đầu tiên...</div>}
            
            {isError && <div className="text-center text-red-500 py-10">Lỗi khi tải: {error.message}</div>}
            
            <div className="todo-list">
                {/* Lặp qua danh sách đã gộp */}
                {todos?.map(todo => (
                    <TodoItem key={todo._id} todo={todo} />
                ))}
            </div>

            {/* Component Auto-Load/Load More */}
            {!isPending && (
                <InfiniteLoader 
                    fetchNextPage={fetchNextPage} 
                    hasNextPage={!!hasNextPage} 
                    isFetchingNextPage={isFetchingNextPage}
                />
            )}
        </div>
    );
};

// function DashboardPage() {
//     const { data: todos, isPending, isError, error } = useGetTodos();

//     return (
//         <div className="max-w-xl mx-auto p-6 bg-gray-100 min-h-screen">
//             <h1 className="text-4xl font-extrabold text-center text-gray-800 mb-8 border-b pb-3">
//                 📋 Todo App (Mock Data)
//             </h1>
            
//             <TodoForm />
            
//             <h2 className="text-2xl font-bold text-gray-700 mb-4 border-b-2 pb-1 mt-6">Danh sách Todo</h2>

//             {isPending && (
//                 <div className="text-center text-blue-500 py-10">Đang tải dữ liệu...</div>
//             )}

//             {isError && (
//                 <div className="text-center text-red-500 py-10">Lỗi khi tải: {error.message}</div>
//             )}

//             {!isPending && todos && todos.map(todo => (
//                 <TodoItem key={todo._id} todo={todo} />
//             ))}
//         </div>
//     );
// }

export default DashboardPage;