import React from 'react';
import  {NavLink} from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Header: React.FC = () => {    
    const { user, logout } = useAuth();
    const navigate = useNavigate()

    const handleLogout = () => {
        logout();
        navigate('/login'); // Điều hướng sau khi logout thành công
    }
    return (
        <header className='bg-gray-800 shadow-lg sticky top-0 z-10 h-10'>
            <nav className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h--16'>
                <h1 className='text-xl font-bold text-white tracking-wider'>
                    Todo App Pro
                </h1>
                <div className='flex space-x-4'>
                    <NavLink
                    to="/"
                    className={({isActive}) => 
                    isActive ? "text-blue-400 font-semibold border-b-2 border-blue-400 pb-1 transition duration-150"
                    : "text-gray-300 hover:text-white transition duration-150"}
                    >
                        Dashboard
                    </NavLink>
                    {user ? (
                        <button onClick={handleLogout} className="text-gray-300 hover:text-white transition">
                            Logout ({user.username})
                        </button>
                    ) : (
                        <NavLink to="/login" className="...">Login</NavLink>
                    )}
                    {/* Thêm link cho tính năng "Tải thêm" nâng cao sau */}
                    {/* <NavLink to="/advanced" className="...">Advanced</NavLink> */}
                </div>
            </nav>
        </header>
    )
}
export default Header;