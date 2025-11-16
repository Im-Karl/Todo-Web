// frontend/src/api/todoMock.ts

export interface Todo {
    _id: string;
    title: string;
    description: string;
    isCompleted: boolean;
    createdAt: string; 
}   

const generateMockTodos = (count: number): Todo[] => {
    return Array.from({ length: count }, (_, i) => ({
        _id: String(100 - i),
        title: `Todo số ${100 - i}`,
        description: `Mô tả cho công việc ${100 - i}.`,
        isCompleted: i % 5 === 0,
        createdAt: new Date(Date.now() - i * 1000 * 60).toISOString()
    }));
};

const MOCK_TODOS: Todo[] = generateMockTodos(100);

interface TodosPage {
    data: Todo[];
    nextCursor: number | undefined;
}

const PAGE_SIZE = 10;

export const getInfiniteTodosMock = async ({ pageParam = 0 }: { pageParam?: number }): Promise<TodosPage> => {
    await delay(700);

    const sortedTodos = [...MOCK_TODOS].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const startIndex = pageParam * PAGE_SIZE;
    const endIndex = startIndex + PAGE_SIZE;

    const pageData = sortedTodos.slice(startIndex, endIndex);

    const nextCursor = endIndex < MOCK_TODOS.length ? pageParam + 1 : undefined;

    return { data: pageData, nextCursor };
};

// --- 1. Lấy tất cả Todos ---
export const getTodosMock = async (): Promise<Todo[]> => {
    await delay(500);
    return [...MOCK_TODOS].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

// --- 2. Tạo Todo mới ---
export const createTodoMock = async (newTodo: { title: string, description: string }): Promise<Todo> => {
    await delay(300);
    const todo: Todo = {
        _id: String(Date.now()),
        ...newTodo,
        isCompleted: false,
        createdAt: new Date().toISOString(),
    };
    MOCK_TODOS.unshift(todo);
    return todo;
};

// --- 3. Cập nhật Todo ---
export const updateTodoMock = async (todoId: string, updates: Partial<Todo>): Promise<Todo> => {
    await delay(300);
    const index = MOCK_TODOS.findIndex(t => t._id === todoId);
    if (index === -1) throw new Error("Todo not found");

    MOCK_TODOS[index] = { ...MOCK_TODOS[index], ...updates };
    return MOCK_TODOS[index];
};

// --- 4. Lấy chi tiết Todo theo ID ---
export const getTodoByIdMock = async (id: string): Promise<Todo | undefined> => {
    await delay(300);
    return MOCK_TODOS.find(t => t._id === id);
};

// --- 5. Xóa Todo ---
export const deleteTodoMock = async (id: string) => {
    await delay(500);
    const index = MOCK_TODOS.findIndex(t => t._id === id);
    if (index !== -1) MOCK_TODOS.splice(index, 1);
};

// Helper
function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}