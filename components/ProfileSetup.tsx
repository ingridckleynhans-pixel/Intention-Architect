import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, VagalState } from '../types';
import MinimalIcon from './MinimalIcon';

interface ProfileSetupProps {
    onComplete: (profile: UserProfile) => void;
}

const ProfileSetup: React.FC<ProfileSetupProps> = ({ onComplete }) => {
    const [step, setStep] = useState(0);
    const [isLoginMode, setIsLoginMode] = useState(false);
    
    // Core Identity
    const [name, setName] = useState('');
    const [dob, setDob] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [pic, setPic] = useState<string | null>(null);
    const [vagalInitial, setVagalInitial] = useState<VagalState>('ventral');

    // UI States
    const [isCalibrating, setIsCalibrating] = useState(false);
    const [isRegulating, setIsRegulating] = useState(false);
    const [scanPulse, setScanPulse] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (step === 3 && isCalibrating) {
            const timer = setTimeout(() => {
                finalSubmit();
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [step, isCalibrating]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPic(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const nextStep = () => setStep(prev => prev + 1);
    const prevStep = () => setStep(prev => prev - 1);

    const startCalibration = () => {
        setIsCalibrating(true);
        setStep(3);
    };

    const finalSubmit = () => {
        onComplete({
            id: Date.now().toString(),
            name: name || "Architect",
            dob: dob || "1990-01-01",
            email,
            isVerified: false,
            registeredAt: new Date().toISOString(),
            onboardingStep: 0,
            notifications: [],
            profilePicture: pic,
            themePreference: 'light'
        });
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        onComplete({
            id: Date.now().toString(),
            name: "Recovered Architect",
            dob: "1990-01-01",
            email,
            isVerified: true,
            registeredAt: new Date().toISOString(),
            onboardingStep: 0,
            notifications: [],
            profilePicture: null,
            themePreference: 'light'
        });
    };

    const renderStep = () => {
        switch (step) {
            case 0: // Identity Mapping
                return (
                    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex flex-col items-center">
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="group relative w-32 h-32 rounded-[40px] bg-brand-dark/5 border-2 border-dashed border-brand-nexus/30 flex items-center justify-center overflow-hidden cursor-pointer transition-all hover:border-brand-nexus shadow-inner"
                            >
                                {pic ? (
                                    <>
                                        <img src={pic} className="w-full h-full object-cover" alt="Avatar" />
                                        <div className="absolute inset-0 bg-brand-nexus/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                                            <span className="text-[8px] font-black text-white uppercase tracking-widest">Update</span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center p-4">
                                        <div className="mb-2 flex justify-center"><MinimalIcon icon="bolt" size={24} color="text-brand-nexus/40" /></div>
                                        <span className="text-[7px] font-black text-brand-nexus/40 uppercase tracking-widest leading-tight">Portrait Scan Required</span>
                                    </div>
                                )}
                                {/* Scanning Laser Line */}
                                <div className="absolute top-0 left-0 w-full h-[2px] bg-brand-coral opacity-40 shadow-[0_0_10px_#EB5E55] animate-scan pointer-events-none"></div>
                            </div>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                            <p className="text-[9px] font-black text-brand-nexus/60 uppercase tracking-[0.4em] mt-6">Identity Proxy v1.0</p>
                        </div>

                        <div className="space-y-6">
                            <div className="relative">
                                <label className="absolute -top-3 left-6 px-2 bg-white text-[8px] font-black uppercase tracking-[0.3em] text-brand-nexus/60 z-10">Full Identity Name</label>
                                <input 
                                    type="text" 
                                    placeholder="ARCHITECT_ENTRY_NAME" 
                                    value={name} 
                                    onChange={(e) => setName(e.target.value)} 
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-[24px] px-8 py-5 text-sm font-black uppercase tracking-widest focus:border-brand-nexus focus:bg-white outline-none transition-all placeholder:text-slate-300" 
                                />
                            </div>
                            <button 
                                onClick={nextStep} 
                                disabled={!name}
                                className="w-full bg-brand-dark text-white py-6 rounded-[32px] font-black uppercase tracking-[0.4em] text-[11px] shadow-2xl shadow-brand-dark/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-20"
                            >
                                Initiate Mapping
                            </button>
                        </div>
                    </div>
                );
            case 1: // Authorization Hub
                return (
                    <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="space-y-8">
                            <div className="relative">
                                <label className="absolute -top-3 left-6 px-2 bg-white text-[8px] font-black uppercase tracking-[0.3em] text-brand-nexus/60 z-10">Authorized Email</label>
                                <input 
                                    type="email" 
                                    placeholder="EMAIL_ADRESS_ARCHIVE" 
                                    value={email} 
                                    onChange={(e) => setEmail(e.target.value)} 
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-[24px] px-8 py-5 text-sm font-black uppercase tracking-widest focus:border-brand-nexus focus:bg-white outline-none transition-all placeholder:text-slate-300" 
                                />
                            </div>
                            <div className="relative">
                                <label className="absolute -top-3 left-6 px-2 bg-white text-[8px] font-black uppercase tracking-[0.3em] text-brand-nexus/60 z-10">Security Authentication Pin</label>
                                <input 
                                    type="password" 
                                    placeholder="••••••••" 
                                    value={password} 
                                    onChange={(e) => setPassword(e.target.value)} 
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-[24px] px-8 py-5 text-sm font-black uppercase tracking-widest focus:border-brand-nexus focus:bg-white outline-none transition-all placeholder:text-slate-300" 
                                />
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button onClick={prevStep} className="px-8 py-6 rounded-[32px] border-2 border-slate-100 font-black text-slate-300 hover:text-brand-dark transition-colors"><MinimalIcon icon="dashboard" size={18} /></button>
                            <button 
                                onClick={nextStep} 
                                disabled={!email || !password}
                                className="flex-1 bg-brand-dark text-white py-6 rounded-[32px] font-black uppercase tracking-[0.4em] text-[11px] shadow-2xl shadow-brand-dark/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-20"
                            >
                                Secure Proxy
                            </button>
                        </div>
                    </div>
                );
            case 2: // Somatic Baseline
                return (
                    <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500 relative overflow-hidden">
                        <style>{`
                          @keyframes breath-ventral {
                            0%, 100% { transform: scale(1); box-shadow: 0 0 20px rgba(30, 41, 59, 0.2); }
                            50% { transform: scale(1.15); box-shadow: 0 0 40px rgba(30, 41, 59, 0.4); }
                          }
                          @keyframes breath-sympathetic {
                            0%, 100% { transform: scale(1); box-shadow: 0 0 10px rgba(235, 94, 85, 0.3); }
                            50% { transform: scale(1.05); box-shadow: 0 0 25px rgba(235, 94, 85, 0.6); }
                          }
                          @keyframes breath-dorsal {
                            0%, 100% { transform: scale(0.9); opacity: 0.5; box-shadow: 0 0 5px rgba(18, 22, 51, 0.1); }
                            50% { transform: scale(0.92); opacity: 0.3; box-shadow: 0 0 10px rgba(18, 22, 51, 0.2); }
                          }
                          @keyframes breath-regulate {
                            0% { transform: scale(1); box-shadow: 0 0 20px rgba(30, 41, 59, 0.2); }
                            21% { transform: scale(1.6); box-shadow: 0 0 80px rgba(30, 41, 59, 0.6); } 
                            58% { transform: scale(1.6); box-shadow: 0 0 80px rgba(30, 41, 59, 0.6); } 
                            100% { transform: scale(1); box-shadow: 0 0 20px rgba(30, 41, 59, 0.2); }
                          }
                          @keyframes text-regulate {
                            0%, 20% { content: "INHALE"; }
                            21%, 57% { content: "HOLD"; }
                            58%, 100% { content: "EXHALE"; }
                          }
                          .regulate-text-onboard::before {
                            content: "INHALE";
                            animation: text-regulate 19s infinite;
                          }
                        `}</style>
                        <div className="space-y-8">
                             <div className="relative z-10">
                                <label className="absolute -top-3 left-6 px-2 bg-white text-[8px] font-black uppercase tracking-[0.3em] text-brand-nexus/60 z-10">Identity Inception Date</label>
                                <input 
                                    type="date" 
                                    value={dob} 
                                    onChange={(e) => setDob(e.target.value)} 
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-[24px] px-8 py-5 text-sm font-black uppercase tracking-widest focus:border-brand-nexus focus:bg-white outline-none transition-all cursor-pointer" 
                                />
                            </div>

                            <div className="space-y-6 bg-slate-50 p-6 md:p-8 rounded-[40px] border border-slate-100 relative">
                                <div className="flex justify-between items-center z-10 relative px-2">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Current Vagal Baseline</label>
                                  <button type="button" onClick={() => setIsRegulating(!isRegulating)} className={`px-4 py-2 text-[8px] font-black uppercase tracking-widest rounded-full shadow-sm hover:scale-105 transition-all outline-none ${isRegulating ? 'bg-[#EB5E55] text-white' : 'bg-[#1E293B] text-white'}`}>
                                    {isRegulating ? 'Stop Regulation' : 'Regulate Me'}
                                  </button>
                                </div>

                                <div className="flex flex-col items-center justify-center py-6 relative z-0">
                                  <div className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28">
                                    <div 
                                      className={`absolute inset-0 rounded-full transition-colors duration-1000 ${
                                        isRegulating ? 'bg-[#1E293B]' : 
                                        vagalInitial === 'ventral' ? 'bg-[#1E293B]' : 
                                        vagalInitial === 'sympathetic' ? 'bg-[#EB5E55]' : 
                                        'bg-[#121633]'
                                      }`}
                                      style={{
                                        animation: isRegulating ? 'breath-regulate 19s linear infinite' :
                                                   vagalInitial === 'ventral' ? 'breath-ventral 8s ease-in-out infinite' :
                                                   vagalInitial === 'sympathetic' ? 'breath-sympathetic 1.5s ease-in-out infinite' :
                                                   'breath-dorsal 12s ease-in-out infinite'
                                      }}
                                    />
                                    <span className="relative z-10 text-[9px] sm:text-[11px] font-black uppercase tracking-[0.2em] text-white opacity-90 drop-shadow-md">
                                      {isRegulating ? <span className="regulate-text-onboard"></span> : 
                                        vagalInitial === 'ventral' ? 'Flow' :
                                        vagalInitial === 'sympathetic' ? 'Alert' : 'Freeze'}
                                    </span>
                                  </div>
                                  {isRegulating && (
                                    <div className="mt-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
                                      <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest mb-2">4-7-8 Protocol</p>
                                      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-white px-4 py-2 rounded-full border border-slate-200">Inhale 4s &nbsp;•&nbsp; Hold 7s &nbsp;•&nbsp; Exhale 8s</p>
                                    </div>
                                  )}
                                </div>

                                <div className="grid grid-cols-3 gap-3 relative z-10">
                                    {['dorsal', 'sympathetic', 'ventral'].map((s) => {
                                        let bkg = 'bg-white';
                                        let brd = 'border-slate-100';
                                        let txt = 'text-slate-400';
                                        if (vagalInitial === s) {
                                           if (s === 'ventral') { bkg = 'bg-[#1E293B]'; brd = 'border-[#1E293B]'; txt = 'text-white'; }
                                           if (s === 'sympathetic') { bkg = 'bg-[#EB5E55]'; brd = 'border-[#EB5E55]'; txt = 'text-white'; }
                                           if (s === 'dorsal') { bkg = 'bg-[#121633]'; brd = 'border-[#121633]'; txt = 'text-white'; }
                                        }

                                        return (
                                          <button 
                                              key={s}
                                              onClick={() => setVagalInitial(s as VagalState)}
                                              className={`py-4 rounded-[24px] flex flex-col items-center gap-2 border-2 transition-all ${bkg} ${brd} ${txt} ${vagalInitial !== s ? 'hover:border-slate-300' : 'shadow-lg scale-105'}`}
                                          >
                                              <MinimalIcon icon={s === 'ventral' ? 'bolt' : s === 'sympathetic' ? 'bolt' : 'bolt'} size={14} color="inherit" />
                                              <span className="text-[7.5px] font-black uppercase tracking-[0.2em]">{s}</span>
                                          </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4">
                             <button onClick={prevStep} className="px-8 py-6 rounded-[32px] border-2 border-slate-100 font-black text-slate-300 hover:text-brand-dark transition-colors"><MinimalIcon icon="dashboard" size={18} /></button>
                            <button 
                                onClick={startCalibration}
                                disabled={!dob}
                                className="flex-1 bg-brand-coral text-white py-6 rounded-[32px] font-black uppercase tracking-[0.4em] text-[11px] shadow-2xl shadow-brand-coral/30 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-20"
                            >
                                Begin Calibration
                            </button>
                        </div>
                    </div>
                );
            case 3: // Calibration Loading
                 return (
                    <div className="py-20 flex flex-col items-center justify-center animate-in fade-in duration-1000">
                        <div className="relative w-48 h-48 flex items-center justify-center">
                            <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-brand-nexus rounded-full border-t-transparent animate-spin"></div>
                            <div className="flex flex-col items-center">
                                <span className="text-4xl font-header font-black text-brand-nexus">88%</span>
                                <span className="text-[8px] font-black text-brand-nexus/40 uppercase tracking-[0.4em]">Syncing...</span>
                            </div>
                        </div>
                        <div className="mt-16 text-center space-y-4">
                            <h3 className="text-sm font-header font-black uppercase tracking-[0.4em] text-brand-dark">Coherence Check In Progress</h3>
                            <p className="text-[9px] font-medium text-slate-400 uppercase tracking-widest max-w-xs leading-relaxed">Identity attributes are being decentralized & encrypted into the manifestations hub.</p>
                        </div>
                        {/* Status Ticker */}
                        <div className="mt-12 bg-slate-50 px-6 py-3 rounded-full border border-slate-100">
                            <p className="text-[7px] font-mono text-slate-400 uppercase tracking-[0.3em]">Protocol active: {new Date().toLocaleTimeString()} :: RSA_2048_ENCRYPT</p>
                        </div>
                    </div>
                 );
            default:
                return null;
        }
    };

    if (isLoginMode) {
         return (
             <div className="min-h-screen bg-primary-sage flex items-center justify-center p-6 sm:p-12 font-sans overflow-hidden watermark-circles">
                <div className="max-w-md w-full bg-white rounded-[56px] p-12 sm:p-16 shadow-[0_50px_100px_-20px_rgba(15,23,41,0.1)] border-2 border-slate-50 animate-in zoom-in-95 duration-700 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-brand-nexus"></div>
                    
                    <header className="text-center space-y-4 mb-12">
                        <h1 className="text-xs font-header font-black uppercase tracking-[0.8em] text-brand-nexus/40">Nexus Access</h1>
                        <h2 className="text-2xl font-header font-black uppercase tracking-[0.1em] text-brand-dark">Identity <span className="text-brand-nexus">Recovery</span></h2>
                    </header>

                    <form onSubmit={handleLogin} className="space-y-8">
                        <div className="space-y-6">
                            <div className="relative">
                                <label className="absolute -top-3 left-6 px-2 bg-white text-[8px] font-black uppercase tracking-[0.3em] text-brand-nexus/60 z-10">Registered Email</label>
                                <input type="email" required placeholder="email@nexus.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-[24px] px-8 py-5 text-sm font-black uppercase tracking-widest focus:border-brand-nexus focus:bg-white outline-none transition-all placeholder:text-slate-300" />
                            </div>
                            <div className="relative">
                                <label className="absolute -top-3 left-6 px-2 bg-white text-[8px] font-black uppercase tracking-[0.3em] text-brand-nexus/60 z-10">Access Key</label>
                                <input type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-[24px] px-8 py-5 text-sm font-black uppercase tracking-widest focus:border-brand-nexus focus:bg-white outline-none transition-all placeholder:text-slate-300" />
                            </div>
                        </div>

                        <button type="submit" className="w-full bg-brand-dark text-white py-6 rounded-[32px] font-black uppercase tracking-[0.4em] text-[11px] shadow-2xl shadow-brand-dark/20 hover:scale-[1.02] active:scale-95 transition-all">Verify Identity</button>
                        
                        <div className="pt-8 border-t border-slate-100 text-center">
                            <button type="button" onClick={() => setIsLoginMode(false)} className="text-[9px] font-black uppercase tracking-widest text-brand-nexus/60 hover:text-brand-nexus transition-colors">Register New Architect</button>
                        </div>
                    </form>
                </div>
             </div>
         );
    }

    return (
        <div className="min-h-screen bg-primary-sage flex items-center justify-center p-6 sm:p-12 font-sans overflow-hidden watermark-circles">
            <div className="max-w-md w-full bg-white rounded-[56px] p-12 sm:p-16 shadow-[0_50px_100px_-20px_rgba(15,23,41,0.1)] border-2 border-slate-50 animate-in zoom-in-95 duration-700 relative overflow-hidden">
                {!isCalibrating && (
                    <div className="absolute top-0 left-0 w-full h-1 bg-slate-100 flex">
                        <div className="bg-brand-nexus transition-all duration-700" style={{ width: `${((step + 1) / 3) * 100}%` }}></div>
                    </div>
                )}
                
                <header className="text-center space-y-4 mb-12">
                    <h1 className="text-xs font-header font-black uppercase tracking-[0.8em] text-brand-nexus/40">Architect Calibration</h1>
                    <h2 className="text-2xl font-header font-black uppercase tracking-[0.1em] text-brand-dark">Nexus <span className="text-brand-nexus">Initialization</span></h2>
                    <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Step 0{step + 1} // Phase: {step === 0 ? 'Identity_Map' : step === 1 ? 'Auth_Gate' : 'Somatic_Sync'}</p>
                </header>

                {renderStep()}

                {!isCalibrating && step === 0 && (
                    <div className="mt-12 pt-8 border-t border-slate-100 text-center">
                        <button type="button" onClick={() => setIsLoginMode(true)} className="text-[9px] font-black uppercase tracking-widest text-brand-nexus/60 hover:text-brand-nexus transition-colors">Authorized Personnel Sign In</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProfileSetup;
