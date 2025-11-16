import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { Navigate, NavLink, useNavigate } from 'react-router-dom';

// 1. Định nghĩa Schema Validation
const registerSchema = z.object({
    username: z.string().min(3, "Tên người dùng phải có ít nhất 3 ký tự."),
    email: z.string().email("Email không hợp lệ."),
    password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự."),
    confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp.",
    path: ["confirmPassword"], // Gắn lỗi vào trường confirmPassword
});
type RegisterFormInput = z.infer<typeof registerSchema>;

const RegisterPage: React.FC = () => {
    // Lấy isAuthenticated và user
    const { register: authRegister, error, isLoading, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    
    const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormInput>({
        resolver: zodResolver(registerSchema),
    });

    // 🛑 KIỂM TRA ĐIỀU KIỆN 1: Nếu đã đăng nhập, chuyển hướng ngay lập tức
    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    const onSubmit = (data: RegisterFormInput) => {
        authRegister(data, {
            onSuccess: () => {
                navigate('/', { replace: true }); // <-- CHUYỂN HƯỚNG SAU KHI THÀNH CÔNG
            },
            onError: (err: Error) => { 
                console.error("Lỗi đăng ký:", err.message);
            }
        });
    };

    return (
        <div className="flex justify-center items-center py-12">
            <div className="w-full max-w-lg bg-white p-8 rounded-xl shadow-2xl border border-gray-100">
                <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-6">Đăng ký tài khoản</h2>

                {/* Hiển thị lỗi từ Context (Lỗi server/API) */}
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                        <span className="block sm:inline">Lỗi: {error.message || "Đăng ký thất bại."}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    
                    {/* ... (Các trường input giữ nguyên) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tên người dùng</label>
                        <input
                            type="text"
                            {...register("username")}
                            className={`w-full p-3 border rounded-lg focus:ring-2 ${errors.username ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                            disabled={isLoading}
                        />
                        {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>}
                    </div>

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

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Xác nhận Mật khẩu</label>
                        <input
                            type="password"
                            {...register("confirmPassword")}
                            className={`w-full p-3 border rounded-lg focus:ring-2 ${errors.confirmPassword ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                            disabled={isLoading}
                        />
                        {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition duration-150 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Đang đăng ký...' : 'Đăng ký'}
                    </button>
                </form>
                
                <p className="mt-6 text-center text-sm text-gray-600">
                    Đã có tài khoản?{' '}
                    <NavLink to="/login" className="font-medium text-blue-600 hover:text-blue-500">
                        Đăng nhập
                    </NavLink>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;