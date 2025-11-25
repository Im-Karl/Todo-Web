import React from 'react';
import TodoForm from '../components/TodoForm';
import TodoItem from '../components/TodoItem';
import { useInfiniteGetTodos, useTodoCounts } from '../hooks/useTodos'; // <-- Import useTodoCounts
import { useInView } from 'react-intersection-observer'; 
import type { Todo } from '../api/todoApi';


const InfiniteLoader: React.FC<{ fetchNextPage: () => void, hasNextPage: boolean, isFetchingNextPage: boolean }> = ({ fetchNextPage, hasNextPage, isFetchingNextPage }) => {
    const { ref, inView } = useInView(); 

    React.useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

    return (
        <div ref={ref} className="text-center py-4">
            {isFetchingNextPage ? (
                <p className="text-blue-500">Đang tải trang tiếp theo...</p>
            ) : hasNextPage ? (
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
    const { 
        data, 
        isPending, 
        isError, 
        error, 
        fetchNextPage, 
        hasNextPage, 
        isFetchingNextPage 
    } = useInfiniteGetTodos();
    
    const { total, completed, pending } = useTodoCounts(); 

    const allTodos: Todo[] = data?.pages.flatMap(page => page) || [];

    return (
        <div>
            <TodoForm />
            
            <div className="flex justify-between items-center bg-yellow-100 p-4 rounded-xl shadow-md mb-8">
                <p className="text-gray-700 font-semibold">Tổng số: <span className="text-xl text-blue-600 font-extrabold">{total}</span></p>
                <p className="text-gray-700 font-semibold">Đã Xong: <span className="text-xl text-green-600 font-extrabold">{completed}</span></p>
                <p className="text-gray-700 font-semibold">Đang Chờ: <span className="text-xl text-red-600 font-extrabold">{pending}</span></p>
            </div>

            <h2 className="text-2xl font-bold text-gray-700 mb-4 border-b-2 pb-1 mt-6">
                Danh sách Todos
            </h2>

            {isPending && <div className="text-center text-blue-500 py-10">Đang tải dữ liệu...</div>}
            
            {isError && <div className="text-center text-red-500 py-10">Lỗi khi tải: {error.message}</div>}
            
            <div className="todo-list">
                {allTodos.map(todo => (
                    <TodoItem key={todo._id} todo={todo} />
                ))}
                
                {!isPending && (
                    <InfiniteLoader 
                        fetchNextPage={fetchNextPage} 
                        hasNextPage={!!hasNextPage} 
                        isFetchingNextPage={isFetchingNextPage}
                    />
                )}
            </div>
        </div>
    );
};

export default DashboardPage;