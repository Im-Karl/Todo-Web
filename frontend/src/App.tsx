// frontend/src/App.tsx
import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import DashboardPage from './pages/DashboardPage';
import TodoDetailsPage from './pages/TodoDetailsPage';

const router = createBrowserRouter([
    {
        path: "/",
        element: <RootLayout/>,
        // Có thể thêm errorElement: <ErrorPage /> tại đây
        children: [
            {
                index: true, /// index: true tương đương với path: "/"
                element: <DashboardPage/>
            },
            {
                path: "todo/:id",
                element: <TodoDetailsPage/>
            }
            // Các tuyến đường con sau này
        ]
    }
]);

function App() {
    // Không cần QueryClientProvider ở đây vì nó đã được đặt ở main.tsx
    return(
        <RouterProvider router={router}/>
    );
}


export default App;