import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

const TemplateList = ({ token }) => {
  const [templates, setTemplates] = useState([]);
  
  const fetchTemplates = async () => {
    const res = await axios.get('http://localhost:5000/api/admin/templates', { headers: { Authorization: `Bearer ${token}` } });
    setTemplates(res.data);
  };
  
  useEffect(() => { fetchTemplates(); }, []);

  const handleDelete = async (id) => {
    if(!window.confirm('Delete this template?')) return;
    await axios.delete(`http://localhost:5000/api/admin/templates/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    fetchTemplates();
  };

  const handleUpdateImage = async (id, file) => {
    if(!file) return;
    const formData = new FormData();
    formData.append('photo', file);
    try {
      const uploadRes = await fetch('http://localhost:5000/api/upload/photo', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const uploadData = await uploadRes.json();
      if (uploadRes.ok) {
        await axios.patch(`http://localhost:5000/api/admin/templates/${id}/thumbnail`, { thumbnailUrl: uploadData.photoUrl }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Thumbnail updated!');
        fetchTemplates();
      }
    } catch(err) { alert('Upload failed'); }
  };

  return (
    <>
      {templates.map(tpl => (
        <div key={tpl.id} className="bg-slate-900/50 p-4 rounded-xl border border-slate-700 flex flex-col space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-white font-bold">{tpl.name}</h4>
            <button onClick={() => handleDelete(tpl.id)} className="text-red-400 text-sm hover:underline">Delete</button>
          </div>
          <div className="flex gap-4 items-center">
            <div className="w-16 h-16 bg-slate-800 rounded overflow-hidden">
              {tpl.thumbnailUrl ? <img src={tpl.thumbnailUrl} className="w-full h-full object-cover" /> : <span className="text-xs text-slate-500 p-2 block">No Image</span>}
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Update Thumbnail</label>
              <input type="file" accept="image/*" onChange={(e) => handleUpdateImage(tpl.id, e.target.files[0])} className="text-xs text-slate-300 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:bg-purple-500/20 file:text-purple-400" />
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

const AdminDashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { token, user } = useAuthStore();

  const fetchTransactions = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/transactions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTransactions(res.data);
    } catch (error) {
      console.error('Failed to fetch transactions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleVerify = async (id, status) => {
    try {
      await axios.patch(`http://localhost:5000/api/admin/transactions/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(`Transaction ${status} successfully!`);
      fetchTransactions();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="text-center p-8 text-red-400 glass-card">
        <h2 className="text-2xl font-bold">Access Denied</h2>
        <p>You must be an administrator to view this page.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500 font-serif uppercase tracking-wide">
            Admin Command Center
          </h2>
          <p className="text-slate-400 mt-2">Manage payments and verifications</p>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-slate-300">
            <thead className="bg-slate-900/80 text-white uppercase text-sm font-semibold">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">User</th>
                <th className="p-4">Package</th>
                <th className="p-4">Ref Number</th>
                <th className="p-4">Method</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {isLoading ? (
                <tr><td colSpan="7" className="p-4 text-center">Loading...</td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan="7" className="p-4 text-center">No transactions found.</td></tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="p-4">{new Date(tx.createdAt).toLocaleDateString()}</td>
                    <td className="p-4">
                      <div className="font-medium text-white">{tx.User?.name}</div>
                      <div className="text-sm text-slate-500">{tx.User?.email}</div>
                    </td>
                    <td className="p-4 font-medium text-cyan-400">{tx.Package?.name} ({tx.Package?.price} ETB)</td>
                    <td className="p-4 font-mono">{tx.referralNumber}</td>
                    <td className="p-4 uppercase text-sm">{tx.paymentMethod}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        tx.status === 'verified' ? 'bg-green-500/20 text-green-400' :
                        tx.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      {tx.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => handleVerify(tx.id, 'verified')}
                            className="px-3 py-1 bg-green-600 hover:bg-green-500 text-white rounded-md text-sm transition-colors"
                          >
                            Verify
                          </button>
                          <button 
                            onClick={() => handleVerify(tx.id, 'rejected')}
                            className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white rounded-md text-sm transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-between items-center mt-12 mb-8">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-300 to-slate-500 font-serif uppercase tracking-wide">
            Template Manager
          </h2>
          <p className="text-slate-400 mt-2">Manage and create new HTML templates for the CV generator.</p>
        </div>
      </div>

      {/* List Existing Templates */}
      <div className="glass-card p-8 mb-8">
        <h3 className="text-xl font-bold text-white mb-6">Existing Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TemplateList token={token} />
        </div>
      </div>

      <div className="glass-card p-8">
        <h3 className="text-xl font-bold text-white mb-6">Create New Template</h3>
        <form onSubmit={async (e) => {
          e.preventDefault();
          setIsLoading(true);
          const name = e.target.name.value;
          const htmlContent = e.target.htmlContent.value;
          const file = e.target.thumbnail.files[0];
          
          try {
            let thumbnailUrl = null;
            if (file) {
              const formData = new FormData();
              formData.append('photo', file);
              const uploadRes = await fetch('http://localhost:5000/api/upload/photo', {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData
              });
              const uploadData = await uploadRes.json();
              if (uploadRes.ok) thumbnailUrl = uploadData.photoUrl;
            }

            await axios.post('http://localhost:5000/api/admin/templates', { name, htmlContent, thumbnailUrl }, {
              headers: { Authorization: `Bearer ${token}` }
            });
            alert('Template created successfully!');
            e.target.reset();
          } catch(err) {
            alert('Failed to create template');
          } finally {
            setIsLoading(false);
          }
        }} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Template Name</label>
            <input name="name" required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none" placeholder="e.g. Modern Executive" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Thumbnail Image Preview (Optional)</label>
            <input type="file" name="thumbnail" accept="image/*" className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-500/20 file:text-cyan-400 hover:file:bg-cyan-500/30" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              HTML Content (Use {"{{fullName}}"}, {"{{photoUrl}}"}, {"{{aboutMe}}"} etc.)
            </label>
            <textarea name="htmlContent" required rows="10" className="w-full font-mono text-sm bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none" placeholder="<!DOCTYPE html><html><body><h1>{{fullName}}</h1><img src='{{photoUrl}}' /><div>{{aboutMe}}</div></body></html>" />
          </div>
          <button type="submit" disabled={isLoading} className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold disabled:opacity-50 uppercase tracking-wide hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all">
            {isLoading ? 'Saving...' : 'Save Template'}
          </button>
        </form>
      </div>

    </div>
  );
};

export default AdminDashboard;
