import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import useAuthStore from './store/useAuthStore';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CVBuilder from './pages/CVBuilder';
import Checkout from './pages/Checkout';
import AdminDashboard from './pages/AdminDashboard';
import Home from './pages/Home';

// ScrollToTop Helper
const ScrollToTop = () => {
  const { pathname } = useLocation();
  React.useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

function App() {
  const { isAuthenticated, logout, user } = useAuthStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col relative">
        {/* Navigation Bar */}
        <nav className="glass sticky top-0 z-50 w-full px-6 py-4 border-b border-white/5 shadow-lg shadow-black/50">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <Link to="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500 tracking-wide uppercase">
              CVMaster
            </Link>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-6 items-center">
              <Link to="/" className="text-slate-300 hover:text-cyan-400 transition-colors uppercase text-sm tracking-wider font-semibold">Home</Link>
              {isAuthenticated ? (
                <>
                  {user?.role === 'admin' && (
                    <Link to="/admin" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors uppercase text-sm tracking-wider">Admin</Link>
                  )}
                  <Link to="/dashboard" className="text-slate-300 hover:text-cyan-400 transition-colors uppercase text-sm tracking-wider font-semibold">Dashboard</Link>
                  <button onClick={logout} className="px-5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white transition-all font-medium text-sm">
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-slate-300 hover:text-cyan-400 transition-colors uppercase text-sm tracking-wider font-semibold">Sign In</Link>
                  <Link to="/register" className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 transition-all font-bold text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40">
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button className="md:hidden text-cyan-400 text-2xl" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? '✕' : '☰'}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden mt-4 pt-4 border-t border-slate-800 flex flex-col space-y-4">
              <Link to="/" onClick={() => setIsMenuOpen(false)} className="text-slate-300 hover:text-cyan-400 transition-colors uppercase text-sm tracking-wider font-semibold">Home</Link>
              {isAuthenticated ? (
                <>
                  {user?.role === 'admin' && (
                    <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="text-indigo-400 font-bold uppercase text-sm tracking-wider">Admin</Link>
                  )}
                  <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="text-slate-300 hover:text-cyan-400 uppercase text-sm tracking-wider font-semibold">Dashboard</Link>
                  <button onClick={() => { logout(); setIsMenuOpen(false); }} className="w-full text-left text-red-400 uppercase text-sm tracking-wider font-semibold">Log Out</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setIsMenuOpen(false)} className="text-slate-300 uppercase text-sm tracking-wider font-semibold">Sign In</Link>
                  <Link to="/register" onClick={() => setIsMenuOpen(false)} className="text-cyan-400 uppercase text-sm tracking-wider font-semibold">Get Started</Link>
                </>
              )}
            </div>
          )}
        </nav>

        {/* Main Content */}
        <main className="flex-grow flex items-center justify-center p-6">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
            <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/builder" element={isAuthenticated ? <CVBuilder /> : <Navigate to="/login" />} />
            <Route path="/checkout" element={isAuthenticated ? <Checkout /> : <Navigate to="/login" />} />
            <Route path="/admin" element={isAuthenticated ? <AdminDashboard /> : <Navigate to="/login" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
