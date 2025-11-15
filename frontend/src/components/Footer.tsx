import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className='bg-gray-800 text-gray-400 mt-10 p-4 text-center'>
            <div className='max-w-4xl mx-auto'>
                <p className='text-sm'>
            © {new Date().getFullYear()} Todo App Pro. Built with React, RHF, RQ, and Tailwind.
                </p>
                <p className='text-xs mt-1'>Mentor project by Gemini</p>
            </div>
        </footer>
    )
}

export default Footer;