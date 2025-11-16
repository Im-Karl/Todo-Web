import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { NavLink, useNavigate, Navigate } from 'react-router-dom'; // <-- IMPORT useNavigate & Navigate

// 1. Định nghĩa Schema Validation
const loginSchema = z.object({
    email: z.string().email("Email không hợp lệ."),
    password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự."),
});
type LoginFormInput = z.infer<typeof loginSchema>;

const LoginPage: React.FC = () => {
    // Lấy isAuthenticated và user để kiểm tra trạng thái đăng nhập
    const { login, error, isLoading, isAuthenticated } = useAuth(); 
    const navigate = useNavigate(); // <-- Gọi hook điều hướng

    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormInput>({
        resolver: zodResolver(loginSchema),
    });

    // 🛑 KIỂM TRA ĐIỀU KIỆN 1: Nếu đã đăng nhập, chuyển hướng ngay lập tức
    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    const onSubmit = (data: LoginFormInput) => {
        // Gọi hàm login VỚI options (onSuccess)
        login(data, {
            onSuccess: () => {
                navigate('/', { replace: true }); // <-- CHUYỂN HƯỚNG SAU KHI THÀNH CÔNG
            },
            onError: (err: Error) => {
                 console.error("Lỗi đăng nhập:", err.message);
                 // AuthProvider đã cập nhật error, nên UI sẽ hiển thị lỗi
            }
        });
    };

    return (
        <div className="flex justify-center items-center py-12">
            <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-2xl border border-gray-100">
                <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-6">Đăng nhập</h2>
                
                {/* Hiển thị lỗi từ Context (Lỗi server/API) */}
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                        <span className="block sm:inline">Lỗi: {error.message || "Đăng nhập thất bại."}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {/* ... (Các trường input giữ nguyên) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                            type="email"
                            {...register("email")}
                            className={`w-full p-3 border rounded-lg focus:ring-2 ${errors.email ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                            disabled={isLoading}
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
                        <input
                            type="password"
                            {...register("password")}
                            className={`w-full p-3 border rounded-lg focus:ring-2 ${errors.password ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                            disabled={isLoading}
                        />
                        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition duration-150 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Đang xác thực...' : 'Đăng nhập'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-600">
                    Chưa có tài khoản?{' '}
                    <NavLink to="/register" className="font-medium text-blue-600 hover:text-blue-500">
                        Đăng ký ngay
                    </NavLink>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;