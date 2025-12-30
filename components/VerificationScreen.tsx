
import React, { useState } from 'react';
import MinimalIcon from './MinimalIcon';

interface VerificationScreenProps {
  email: string;
  onVerify: () => void;
  onSignOut: () => void;
}

const VerificationScreen: React.FC<VerificationScreenProps> = ({ email, onVerify, onSignOut }) => {
  const [isResending, setIsResending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleResend = () => {
    setIsResending(true);
    // Simulate API call
    setTimeout(() => {
      setIsResending(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-primary-sage flex items-center justify-center p-6 sm:p-12 animate-in fade-in duration-500">
      <div className="max-w-lg w-full bg-white rounded-[56px] p-10 sm:p-16 shadow-2xl border border-secondary-sage/50 text-center space-y-10">
        
        {/* Minimalist Header */}
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 bg-accent-sage/10 rounded-3xl flex items-center justify-center mb-2">
            <MinimalIcon icon="📔" size={32} color="text-accent-sage" />
          </div>
          <div className="w-12 h-[1px] bg-accent-sage/30"></div>
          <h2 className="text-2xl font-header font-black text-text-sage uppercase tracking-[0.2em]">
            Verify Your Intentions
          </h2>
          <p className="text-[10px] font-black text-accent-sage/60 uppercase tracking-[0.4em]">
            Security Protocol Active
          </p>
        </div>

        <div className="space-y-6">
          <p className="text-sm font-medium text-text-sage/70 leading-relaxed max-w-sm mx-auto">
            Welcome to the Intention Architect. To ensure your Multi-Million-Rand Empire and Future-Self data remains private and secure across all your devices, please confirm your email address below.
          </p>
          <div className="bg-primary-sage/50 rounded-2xl py-3 px-6 inline-block border border-secondary-sage/20">
            <span className="text-xs font-black text-text-sage/60 uppercase tracking-widest">
              {email}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {/* Deep Coral CTA Button */}
          <button 
            onClick={onVerify}
            className="w-full bg-[#E28B85] text-white py-6 rounded-[32px] font-black uppercase tracking-[0.3em] text-[11px] shadow-xl shadow-[#E28B85]/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            Verify My Architecture
          </button>
          
          <div className="flex flex-col space-y-2">
            <button 
              onClick={handleResend}
              disabled={isResending}
              className="text-[10px] font-black uppercase tracking-widest text-accent-sage/60 hover:text-accent-sage transition-colors disabled:opacity-50"
            >
              {isResending ? 'Resending Protocol...' : 'Resend Verification Email'}
            </button>
            {showSuccess && (
              <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest animate-in fade-in slide-in-from-top-1">
                New Verification Link Transmitted
              </p>
            )}
          </div>
        </div>

        <div className="pt-8 border-t border-secondary-sage/10">
          <button 
            onClick={onSignOut}
            className="text-[9px] font-black uppercase tracking-widest text-text-sage/20 hover:text-rose-400 transition-colors"
          >
            Switch Identity / Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerificationScreen;
