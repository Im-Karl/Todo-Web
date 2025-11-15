import React from 'react';
import  {NavLink} from 'react-router-dom';

const Header: React.FC = () => {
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
                    {/* Thêm link cho tính năng "Tải thêm" nâng cao sau */}
                    {/* <NavLink to="/advanced" className="...">Advanced</NavLink> */}
                </div>
            </nav>
        </header>
    )
}
export default Header;