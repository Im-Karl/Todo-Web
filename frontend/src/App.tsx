import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import DashboardPage from './pages/DashboardPage';
import TodoDetailsPage from './pages/TodoDetailsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { useAuth } from './hooks/useAuth';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />; 
    }
    return <>{children}</>;
};

const router = createBrowserRouter([
    {
        path: "/",
        element: <RootLayout />,
        children: [ 
            { index: true, element: <ProtectedRoute><DashboardPage /></ProtectedRoute> },
            { path: "todo/:id", element: <ProtectedRoute><TodoDetailsPage /></ProtectedRoute> },
            { path: "login", element: <LoginPage /> },
            { path: "register", element: <RegisterPage /> },
        ]
    }
]);

function App() {
    return <RouterProvider router={router} />;
}

export default App;