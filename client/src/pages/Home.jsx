import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

const Home = () => {
  const { isAuthenticated } = useAuthStore();
  const [templates, setTemplates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/cv/templates');
        setTemplates(res.data);
      } catch (err) {
        console.error("Failed to fetch templates");
      }
    };
    fetchTemplates();
  }, []);

  const filteredTemplates = templates.filter(tpl => 
    tpl.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full space-y-24 py-12 px-4 md:px-8">
      
      {/* Hero Section */}
      <div className="text-center space-y-8 max-w-5xl mx-auto pt-8">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white leading-tight uppercase font-serif">
          Build Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500">World-Class CV</span>
        </h1>
        <p className="text-xl md:text-2xl text-slate-300 font-light max-w-3xl mx-auto">
          Land your dream job with premium next-generation templates, AI-powered writing assistance, and expert formatting. Choose your design and elevate your career.
        </p>
        <div className="pt-8 flex flex-col sm:flex-row justify-center gap-6">
          <Link to={isAuthenticated ? "/dashboard" : "/register"} className="px-10 py-5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xl shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:shadow-[0_0_40px_rgba(6,182,212,0.5)] transition-all transform hover:scale-105 border border-cyan-400/30 uppercase tracking-wide">
            Start Building Now
          </Link>
          <a href="#templates" className="px-10 py-5 rounded-xl glass text-cyan-400 font-bold text-xl hover:bg-slate-800/50 transition-all uppercase tracking-wide border border-cyan-500/20 hover:border-cyan-500/50">
            View Templates
          </a>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="max-w-7xl mx-auto pt-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4 font-serif tracking-wide">The Next-Gen Process</h2>
          <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-indigo-500 mx-auto rounded-full"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div className="glass-card p-8 border-cyan-500/10 hover:border-cyan-500/40 relative backdrop-blur-xl">
            <div className="w-16 h-16 bg-gradient-to-tr from-cyan-400 to-indigo-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6 shadow-lg shadow-cyan-500/30 transform rotate-3">1</div>
            <h3 className="text-2xl font-bold text-white mb-4">Choose Design</h3>
            <p className="text-slate-400 leading-relaxed">Select from our gallery of premium, hand-crafted HTML CV templates designed for modern professionals.</p>
          </div>
          <div className="glass-card p-8 border-indigo-500/10 hover:border-indigo-500/40 relative backdrop-blur-xl">
            <div className="w-16 h-16 bg-gradient-to-tr from-indigo-400 to-purple-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6 shadow-lg shadow-indigo-500/30 transform -rotate-3">2</div>
            <h3 className="text-2xl font-bold text-white mb-4">Use AI Magic ✨</h3>
            <p className="text-slate-400 leading-relaxed">Input your basic details and let our integrated Gemini AI generate world-class professional descriptions.</p>
          </div>
          <div className="glass-card p-8 border-purple-500/10 hover:border-purple-500/40 relative backdrop-blur-xl">
            <div className="w-16 h-16 bg-gradient-to-tr from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6 shadow-lg shadow-purple-500/30 transform rotate-3">3</div>
            <h3 className="text-2xl font-bold text-white mb-4">Download PDF</h3>
            <p className="text-slate-400 leading-relaxed">Instantly generate and download your high-resolution, perfectly formatted PDF CV ready for applications.</p>
          </div>
        </div>
      </div>

      {/* Templates Section with Search */}
      <div id="templates" className="max-w-7xl mx-auto pt-24 border-t border-white/5">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h2 className="text-4xl font-bold text-white mb-4 font-serif tracking-wide">Premium Collection</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full mb-4"></div>
            <p className="text-slate-400">Discover your next career-defining look.</p>
          </div>
          <div className="w-full md:w-96 relative">
            <input 
              type="text" 
              placeholder="Search templates..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-xl pl-12 pr-4 py-4 text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all shadow-inner"
            />
            <span className="absolute left-4 top-4 text-xl text-slate-400">🔍</span>
          </div>
        </div>

        {filteredTemplates.length === 0 ? (
          <div className="text-center text-slate-500 glass-card p-16 border-white/5">
            <span className="text-4xl block mb-4">🎨</span>
            {searchTerm ? "No templates match your search." : "Coming soon! Our designers are actively creating new templates."}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredTemplates.map(tpl => (
              <div key={tpl.id} className="glass-card bg-slate-900/30 backdrop-blur-xl overflow-hidden hover:-translate-y-2 transition-transform duration-500 border border-white/5 hover:border-cyan-500/50 group shadow-[0_0_15px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(6,182,212,0.2)] flex flex-col">
                <div className="w-full relative flex-shrink-0">
                  {tpl.thumbnailUrl ? (
                    <img src={tpl.thumbnailUrl} alt={tpl.name} className="w-full h-auto block" />
                  ) : (
                    <div className="w-full aspect-[210/297] flex flex-col items-center justify-center text-slate-600 font-medium bg-slate-950">
                      <span className="text-3xl mb-2">📄</span>
                      No Preview
                    </div>
                  )}
                </div>
                <div className="p-4 relative flex-grow flex flex-col justify-end">
                  <h3 className="text-lg font-bold text-white mb-1 truncate">{tpl.name}</h3>
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-xs font-semibold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-400 uppercase tracking-wider hidden sm:block">Pro</span>
                    <Link to={isAuthenticated ? "/builder" : "/register"} className="text-white text-sm font-bold hover:text-cyan-400 flex items-center group-hover:translate-x-1 transition-all bg-white/5 px-3 py-1 rounded-full border border-white/10 group-hover:border-cyan-500/30">
                      USE <span className="ml-1 text-cyan-400 group-hover:text-cyan-300">→</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center pb-8 pt-16 border-t border-slate-800/50 text-slate-500">
        <p>&copy; 2026 CVMaster. The Gold Standard in Career Development.</p>
      </div>
    </div>
  );
};

export default Home;
