// frontend/src/hooks/useTodos.ts
import { 
    useMutation, 
    useQueryClient, 
    useInfiniteQuery, 
    useQuery
} from '@tanstack/react-query';
import type {InfiniteData} from '@tanstack/react-query';
import * as todoApi from "../api/todoApi";
import { useNavigate } from 'react-router-dom';

const TODO_QUERY_KEY = ['todos'];

// Hook Infinite Query (READ) - Giữ nguyên
export const useInfiniteGetTodos = () => {
    return useInfiniteQuery({
        queryKey: TODO_QUERY_KEY,
        queryFn: todoApi.getInfiniteTodos,
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        select: (data) => ({
            pages: data.pages.flatMap(page => page.data),
            pageParams: data.pageParams,
        }),
    });
};

// Hook CREATE - Giữ nguyên
export const useCreateTodo = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: todoApi.createTodo,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEY });
        },
    });
};

// --- HOOK UPDATE (useToggleTodo) - ĐÃ SỬA LỖI CACHE ---
export const useToggleTodo = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (todo: todoApi.Todo) => 
            todoApi.updateTodo(todo._id, { isCompleted: !todo.isCompleted }),
        
        onMutate: async (toggledTodo) => {
            await queryClient.cancelQueries({ queryKey: TODO_QUERY_KEY });
            
            // 1. Lấy cache CŨ VỚI KIỂU InfiniteData CHÍNH XÁC
            const previousTodos = queryClient.getQueryData<InfiniteData<todoApi.TodosPage>>(TODO_QUERY_KEY);

            // 2. Cập nhật cache bằng HÀM CẬP NHẬT (Updater Function)
            queryClient.setQueryData<InfiniteData<todoApi.TodosPage>>(
                TODO_QUERY_KEY,
                (oldData) => {
                    if (!oldData) return oldData;
                    
                    return {
                        ...oldData,
                        // PHẢI LẶP QUA TỪNG TRANG (page) trong mảng pages
                        pages: oldData.pages.map(page => ({
                            ...page,
                            // Cập nhật Todo bên trong mảng data của mỗi trang
                            data: page.data.map(todo =>
                                todo._id === toggledTodo._id 
                                    ? { ...todo, isCompleted: !toggledTodo.isCompleted } 
                                    : todo
                            ),
                        })),
                    };
                }
            );
            return { previousTodos }; // Trả về cho rollback
        },

        onError: (err, newTodoData, context) => {
            // Rollback nếu lỗi
            if (context?.previousTodos) {
                queryClient.setQueryData(TODO_QUERY_KEY, context.previousTodos);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEY });
        },
    });
};

// Hook GET BY ID - Giữ nguyên
export const useGetTodoDetails = (id: string | undefined) => {
    return useQuery({
        queryKey: ['todo', id],
        queryFn: () => {
            if(!id) return undefined;
            return todoApi.getTodoById(id);
        },
        enabled: !!id,
    });
}

// --- HOOK DELETE (useDeleteTodo) - ĐÃ SỬA LỖI CACHE ---
export const useDeleteTodo= () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return useMutation({
        mutationFn: todoApi.deleteTodo, // Hàm này chỉ nhận ID (string)

        onMutate: async (todoIdToDelete) => { // Tham số là ID
            await queryClient.cancelQueries({ queryKey: TODO_QUERY_KEY});
            
            // 1. Lấy cache CŨ VỚI KIỂU InfiniteData CHÍNH XÁC
            const previousTodos = queryClient.getQueryData<InfiniteData<todoApi.TodosPage>>(TODO_QUERY_KEY);

            // 2. Cập nhật cache bằng HÀM CẬP NHẬT (Updater Function)
            queryClient.setQueryData<InfiniteData<todoApi.TodosPage>>(
                TODO_QUERY_KEY,
                (oldData) => {
                    if (!oldData) return oldData;

                    return {
                        ...oldData,
                        // LẶP QUA TỪNG TRANG và LỌC BỎ Todo
                        pages: oldData.pages.map(page => ({
                            ...page,
                            data: page.data.filter(todo => todo._id !== todoIdToDelete),
                        })),
                    };
                }
            );
            return {previousTodos};
        },

        onSuccess: () => {
            // Điều hướng về Dashboard sau khi xóa thành công
            navigate('/') 
        },

        onError: (err, todoId, context) => {
            // Rollback nếu lỗi
            if(context?.previousTodos){
                queryClient.setQueryData(TODO_QUERY_KEY, context.previousTodos);
            }
        },

        onSettled: () => {
            queryClient.invalidateQueries({queryKey: TODO_QUERY_KEY});
        },
    });
};