// frontend/src/api/todoMock.ts

export interface Todo {
    _id: string;
    title: string;
    description: string;
    isCompleted: boolean;
    createdAt: number; // Sử dụng timestamp
}   

const generateMockTodos = (count: number): Todo[] => {
    return Array.from({length: count}, (_, i) => ({
        _id: String(100-i),
        title: `Todo số ${100 - i}`,
        description: `Môt tả cho công việc ${100-i}.`,
        isCompleted: i % 5 === 0,
        createdAt: Date.now() - i * 1000 * 60
    }));
};

const MOCK_TODOS: Todo[] = generateMockTodos(100);

interface TodosPage {
    data: Todo[];
    nextCursor: number | undefined;
}

const PAGE_SIZE = 10;

export const getInfiniteTodosMock = async ({ pageParam = 0 }): Promise<TodosPage> => {
    await delay(700); // Mô phỏng độ trễ tải trang

    // Sắp xếp dữ liệu (vì mock data chỉ là mảng)
    const sortedTodos = MOCK_TODOS.sort((a, b) => b.createdAt - a.createdAt);
    
    // Tính toán vị trí cắt
    const startIndex = pageParam * PAGE_SIZE;
    const endIndex = startIndex + PAGE_SIZE;
    
    const pageData = sortedTodos.slice(startIndex, endIndex);

    // Xác định cursor/trang tiếp theo
    const nextCursor = endIndex < MOCK_TODOS.length ? pageParam + 1 : undefined;

    return {
        data: pageData,
        nextCursor: nextCursor,
    };
};

// const MOCK_TODOS: Todo[] = [
//     { _id: '1', title: 'Học React Query', description: 'Nắm vững useQuery và useMutation.', isCompleted: false, createdAt: Date.now() - 50000 },
//     { _id: '2', title: 'Thiết kế UI với Tailwind', description: 'Áp dụng các class utility.', isCompleted: true, createdAt: Date.now() - 30000 },
//     { _id: '3', title: 'Xây dựng Server State Mock', description: 'Tạo dữ liệu giả để test.', isCompleted: false, createdAt: Date.now() },
// ];

// --- 1. Lấy tất cả Todos ---
export const getTodosMock = async (): Promise<Todo[]> => {
    await delay(500); // Mô phỏng độ trễ mạng 0.5s
    return MOCK_TODOS.sort((a, b) => b.createdAt - a.createdAt);
};

// --- 2. Tạo Todo mới ---
export const createTodoMock = async (newTodo: { title: string, description: string }): Promise<Todo> => {
    await delay(300);
    const todo: Todo = {
        _id: String(Date.now()),
        ...newTodo,
        isCompleted: false,
        createdAt: Date.now(),
    };
    MOCK_TODOS.unshift(todo); // Thêm vào đầu danh sách
    return todo;
};

// --- 3. Cập nhật Todo (Toggle) ---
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
    const todo = MOCK_TODOS.find(t => t._id === id);
    return todo;
};

// --- 5. Xóa Todo ---
export const deleteTodoMock = async (id: string) => {
    await delay(500);
    MOCK_TODOS.splice(0, MOCK_TODOS.length, ...MOCK_TODOS.filter(t => t._id !== id));
};

// Helper đơn giản
function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}