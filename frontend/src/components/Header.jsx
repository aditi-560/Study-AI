import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getToken } from '../utils/auth';

const Header = () => {
  const [authed, setAuthed] = useState(false);
  useEffect(() => { setAuthed(!!getToken()); }, []);
  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-12 py-6 bg-black/50 backdrop-blur-xl border-b border-white/10 animate-[slideInLeft_0.6s_ease-out]">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group cursor-pointer transition-transform duration-300 hover:scale-105">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor"/>
            <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Fluxora
          </span>
        </Link>
        
        {/* Navigation */}
        <nav className="hidden md:flex gap-10 items-center">
          <Link to="/" className="relative text-gray-400 hover:text-white transition-all duration-300 text-sm font-medium group">
            Home
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-gray-300 to-white group-hover:w-full transition-all duration-300"></span>
          </Link>
          <Link to="/pricing" className="relative text-gray-400 hover:text-white transition-all duration-300 text-sm font-medium group">
            Pricing
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-gray-300 to-white group-hover:w-full transition-all duration-300"></span>
          </Link>
          <Link to="/contact" className="relative text-gray-400 hover:text-white transition-all duration-300 text-sm font-medium group">
            Contact
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-gray-300 to-white group-hover:w-full transition-all duration-300"></span>
          </Link>
        </nav>
        
        {/* CTA Button */}
        <div className="flex items-center gap-3">
          <Link
            to="/study-ai"
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-gray-200 to-white hover:from-white hover:to-gray-200 text-black font-semibold text-sm transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-white/20 group"
          >
            Study AI
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="transition-transform duration-300 group-hover:translate-x-1">
              <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
          {!authed ? (
            <Link to="/login" className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-sm hover:bg-white/20">Login</Link>
          ) : (
            <Link to="/dashboard" className="px-4 py-2 rounded-xl bg-white text-black text-sm font-semibold hover:bg-gray-200">Dashboard</Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
