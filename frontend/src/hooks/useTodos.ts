import React from 'react';
import { 
    useMutation, 
    useQueryClient, 
    useInfiniteQuery, 
    useQuery
} from '@tanstack/react-query';
import type {InfiniteData, MutateOptions} from '@tanstack/react-query';
import * as todoApi from "../api/todoApi";
import { useNavigate } from 'react-router-dom';
import type { AuthData, AuthResponse } from '../api/authApi';

const TODO_QUERY_KEY = ['todos'];

type AuthMutationOptions = MutateOptions<AuthResponse, Error, AuthData & { username?: string}, unknown>;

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

export const useCreateTodo = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: todoApi.createTodo,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEY });
        },
    });
};

export const useToggleTodo = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (todo: todoApi.Todo) => 
            todoApi.updateTodo(todo._id, { isCompleted: !todo.isCompleted }),
        
        onMutate: async (toggledTodo) => {
            await queryClient.cancelQueries({ queryKey: TODO_QUERY_KEY });
            
            const previousTodos = queryClient.getQueryData<InfiniteData<todoApi.TodosPage>>(TODO_QUERY_KEY);

            queryClient.setQueryData<InfiniteData<todoApi.TodosPage>>(
                TODO_QUERY_KEY,
                (oldData) => {
                    if (!oldData) return oldData;
                    
                    return {
                        ...oldData,
                        pages: oldData.pages.map(page => ({
                            ...page,
                            data: page.data.map(todo =>
                                todo._id === toggledTodo._id 
                                    ? { ...todo, isCompleted: !toggledTodo.isCompleted } 
                                    : todo
                            ),
                        })),
                    };
                }
            );
            return { previousTodos };
        },

        onError: (err, newTodoData, context) => {
            if (context?.previousTodos) {
                queryClient.setQueryData(TODO_QUERY_KEY, context.previousTodos);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEY });
        },
    });
};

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

export const useDeleteTodo= () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return useMutation({
        mutationFn: todoApi.deleteTodo, 

        onMutate: async (todoIdToDelete) => {
            await queryClient.cancelQueries({ queryKey: TODO_QUERY_KEY});
            
            const previousTodos = queryClient.getQueryData<InfiniteData<todoApi.TodosPage>>(TODO_QUERY_KEY);

            queryClient.setQueryData<InfiniteData<todoApi.TodosPage>>(
                TODO_QUERY_KEY,
                (oldData) => {
                    if (!oldData) return oldData;

                    return {
                        ...oldData,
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
            navigate('/') 
        },

        onError: (err, todoId, context) => {
            if(context?.previousTodos){
                queryClient.setQueryData(TODO_QUERY_KEY, context.previousTodos);
            }
        },

        onSettled: () => {
            queryClient.invalidateQueries({queryKey: TODO_QUERY_KEY});
        },
    });
};

export const useTodoCounts = () => {
    const queryClient = useQueryClient();
    const data = queryClient.getQueryData<InfiniteData<todoApi.TodosPage>>(TODO_QUERY_KEY);

    const counts = React.useMemo(() => {
        const allTodos = data?.pages.flatMap(page => page.data) || [];

        const completed = allTodos.filter( t => t.isCompleted).length;
        const total = allTodos.length;
        return { completed, total, pending: total - completed};
    }, [data]);

    return counts;
}

export const useToggleSubtask = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ todoId, subtaskId, isCompleted }: { todoId: string, subtaskId: string, isCompleted: boolean }) => 
            todoApi.updateSubtask(todoId, subtaskId, { isCompleted: !isCompleted }), 
        
        onMutate: async ({ todoId, subtaskId, isCompleted }) => {
            await queryClient.cancelQueries({ queryKey: ['todo', todoId] });
            
            const previousTodo = queryClient.getQueryData<todoApi.Todo>(['todo', todoId]);

            if (previousTodo) {
                queryClient.setQueryData<todoApi.Todo>(
                    ['todo', todoId],
                    (oldTodo) => {
                        if (!oldTodo) return oldTodo;
                        return {
                            ...oldTodo,
                            subtasks: oldTodo.subtasks?.map((st: todoApi.Subtask) => 
                                st._id === subtaskId ? { ...st, isCompleted: !isCompleted } : st
                            ),
                        };
                    }
                );
            }
            return { previousTodo };
        },

        onSettled: (data, error, { todoId }) => {
            queryClient.invalidateQueries({ queryKey: ['todo', todoId] });
            queryClient.invalidateQueries({ queryKey: TODO_QUERY_KEY });
        }
    });
};