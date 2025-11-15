import React from 'react';
import {Outlet} from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

const RootLayout: React.FC = () => {
    return (
        <div className='flex flex-col min-h-screen'>
            <Header/>
            {/* Main content container */}
            <main className="flex-grow max-w-4xl mx-auto w-full p-4 sm:p-6 lg:p-8">
                {/* Outlet là nơi nội dung của route con (Dashboard, Advanced...) được render */}
                <Outlet />
            </main>
            <Footer/>
        </div>
    )
}

export default RootLayout;