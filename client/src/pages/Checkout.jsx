import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

const Checkout = () => {
  const [packages, setPackages] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [referralNumber, setReferralNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('telebirr');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { token } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const pkgRes = await axios.get('http://localhost:5000/api/payment/packages');
      setPackages(pkgRes.data);
      
      const tplRes = await axios.get('http://localhost:5000/api/admin/templates', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTemplates(tplRes.data);
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTemplate) return alert("Please select a CV template first.");
    if (!selectedPackage) return alert("Please select a package.");
    
    setIsSubmitting(true);
    try {
      // First update the CVData with the selected template
      await axios.post('http://localhost:5000/api/cv', { templateId: selectedTemplate.id }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Then submit the payment
      await axios.post('http://localhost:5000/api/payment/submit', {
        packageId: selectedPackage.id,
        referralNumber,
        paymentMethod
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Payment submitted for verification. We will notify you once verified.');
      navigate('/dashboard');
    } catch (error) {
      alert('Failed to submit payment');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-12">
      
      {/* Template Selection */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500 font-serif uppercase tracking-wide">
            Step 1: Choose a Template
          </h2>
        </div>
        
        {templates.length === 0 ? (
          <div className="text-center text-slate-400">No templates available. Admin needs to create them.</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {templates.map(tpl => (
              <div 
                key={tpl.id} 
                onClick={() => setSelectedTemplate(tpl)}
                className={`cursor-pointer p-3 rounded-xl border-2 transition-all duration-300 flex flex-col ${selectedTemplate?.id === tpl.id ? 'border-cyan-500 bg-cyan-500/10 scale-105 shadow-[0_0_15px_rgba(6,182,212,0.2)]' : 'border-slate-700 bg-slate-900/50 hover:border-cyan-500/50'}`}
              >
                <div className="w-full bg-slate-800 rounded-lg flex items-center justify-center mb-3 overflow-hidden relative group flex-shrink-0">
                  {tpl.thumbnailUrl ? (
                    <img src={tpl.thumbnailUrl} alt={tpl.name} className="w-full h-auto block" />
                  ) : (
                    <span className="text-slate-500 text-sm py-16">No Image</span>
                  )}
                  {selectedTemplate?.id === tpl.id && (
                    <div className="absolute inset-0 border-4 border-cyan-500 rounded-lg pointer-events-none"></div>
                  )}
                </div>
                <h3 className="text-base font-bold text-white text-center truncate mt-auto">{tpl.name}</h3>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-slate-700 my-8"></div>

      {/* Package Selection */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500 font-serif uppercase tracking-wide">
            Step 2: Select Your Package
          </h2>
          <p className="text-slate-400 mt-2">Unlock premium dynamic templates and cover letters.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packages.map(pkg => (
            <div 
              key={pkg.id} 
              onClick={() => setSelectedPackage(pkg)}
              className={`cursor-pointer p-6 rounded-2xl border-2 transition-all duration-300 ${selectedPackage?.id === pkg.id ? 'border-cyan-500 bg-cyan-500/10 scale-105 shadow-[0_0_15px_rgba(6,182,212,0.2)]' : 'border-slate-700 bg-slate-900/50 hover:border-cyan-500/50'}`}
            >
              <h3 className="text-xl font-bold text-white">{pkg.name}</h3>
              <p className="text-3xl font-black text-cyan-400 mt-2">{pkg.price} ETB</p>
              <ul className="mt-4 space-y-2 text-slate-300">
                <li>✓ {pkg.template_limit} Premium Template{pkg.template_limit > 1 && 's'}</li>
                <li>✓ {pkg.letter_limit} Application Letter{pkg.letter_limit > 1 && 's'}</li>
              </ul>
            </div>
          ))}
        </div>
      </div>

      {selectedPackage && (
        <div className="glass-card p-8 mt-8 border-cyan-500/20 shadow-[0_0_30px_rgba(6,182,212,0.05)]">
          <h3 className="text-xl font-bold text-white mb-6">Complete Payment</h3>
          <p className="text-slate-400 mb-6">
            Please transfer <strong>{selectedPackage.price} ETB</strong> to our {paymentMethod.toUpperCase()} account (1000123456789) and enter the referral/transaction number below.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex gap-4">
              <label className="flex items-center space-x-2 text-white cursor-pointer">
                <input type="radio" value="telebirr" checked={paymentMethod === 'telebirr'} onChange={(e) => setPaymentMethod(e.target.value)} className="text-cyan-500 focus:ring-cyan-500" />
                <span>Telebirr</span>
              </label>
              <label className="flex items-center space-x-2 text-white cursor-pointer">
                <input type="radio" value="cbe" checked={paymentMethod === 'cbe'} onChange={(e) => setPaymentMethod(e.target.value)} className="text-cyan-500 focus:ring-cyan-500" />
                <span>CBE</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Transaction / Referral Number</label>
              <input
                type="text"
                required
                value={referralNumber}
                onChange={(e) => setReferralNumber(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500"
                placeholder="e.g. TRN123456789"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold uppercase tracking-wide text-lg disabled:opacity-50 transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:scale-[1.02]"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Payment for Verification'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Checkout;
