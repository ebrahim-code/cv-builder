import React from 'react';
import useAuthStore from '../store/useAuthStore';

const Dashboard = () => {
  const { user, logout } = useAuthStore();

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      <div className="glass-card p-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome, {user?.name}</h1>
          <p className="text-slate-400">Manage your CVs and applications here.</p>
        </div>
        <button 
          onClick={logout}
          className="px-6 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/50 transition-colors"
        >
          Log Out
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center">
            <span className="text-2xl text-blue-400">📄</span>
          </div>
          <h3 className="text-xl font-bold text-white">Create New CV</h3>
          <p className="text-slate-400">Start building a professional CV with our premium templates.</p>
          <button 
            onClick={() => window.location.href = '/builder'}
            className="px-6 py-3 mt-4 w-full rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors"
          >
            Start Building
          </button>
        </div>

        <div className="glass-card p-6 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center">
            <span className="text-2xl text-purple-400">📝</span>
          </div>
          <h3 className="text-xl font-bold text-white">My Documents</h3>
          <p className="text-slate-400">View and download your previously generated CVs and letters.</p>
          <div className="flex w-full gap-2 mt-4">
            <button 
              onClick={() => window.location.href = '/checkout'}
              className="flex-1 px-4 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-medium transition-colors border border-slate-600"
            >
              Packages
            </button>
            <button 
              onClick={async () => {
                try {
                  const token = localStorage.getItem('token');
                  const response = await fetch('http://localhost:5000/api/generate/cv', {
                    headers: { Authorization: `Bearer ${token}` }
                  });
                  if (!response.ok) {
                    const error = await response.json();
                    alert(error.message || 'Failed to download CV');
                    return;
                  }
                  const blob = await response.blob();
                  const url = window.URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.setAttribute('download', 'cv-master.pdf');
                  document.body.appendChild(link);
                  link.click();
                  link.parentNode.removeChild(link);
                } catch (err) {
                  alert('Error downloading file');
                }
              }}
              className="flex-1 px-4 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-medium transition-colors"
            >
              Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
