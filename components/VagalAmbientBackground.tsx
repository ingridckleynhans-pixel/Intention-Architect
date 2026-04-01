
import React from 'react';
import { VagalState } from '../types';

interface VagalAmbientBackgroundProps {
    state: VagalState;
}

const VagalAmbientBackground: React.FC<VagalAmbientBackgroundProps> = ({ state = 'ventral' }) => {
    return (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-30 dark:opacity-20 transition-all duration-[3000ms]">
            <style>{`
                @keyframes drift {
                    0% { transform: translate(0, 0) rotate(0deg); }
                    50% { transform: translate(100px, 50px) rotate(180deg); }
                    100% { transform: translate(0, 0) rotate(360deg); }
                }
                @keyframes pulse-vagal {
                    0%, 100% { opacity: 0.3; transform: scale(1); }
                    50% { opacity: 0.6; transform: scale(1.2); }
                }
                @keyframes vibrate {
                    0% { transform: translate(0, 0); }
                    25% { transform: translate(2px, -2px); }
                    50% { transform: translate(-2px, 2px); }
                    75% { transform: translate(2px, 2px); }
                    100% { transform: translate(0, 0); }
                }

                .blob-ventral {
                    filter: blur(80px);
                    background: radial-gradient(circle, rgba(30, 41, 59, 0.4) 0%, transparent 70%);
                    animation: drift 30s infinite linear;
                }
                .blob-sympathetic {
                    filter: blur(100px);
                    background: radial-gradient(circle, rgba(235, 94, 85, 0.5) 0%, transparent 60%);
                    animation: vibrate 0.2s infinite linear;
                }
                .blob-dorsal {
                    filter: blur(120px);
                    background: radial-gradient(circle, rgba(18, 22, 51, 0.6) 0%, transparent 80%);
                    animation: pulse-vagal 10s infinite ease-in-out;
                }
            `}</style>

            {state === 'ventral' && (
                <>
                    <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] blob-ventral"></div>
                    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] blob-ventral" style={{ animationDelay: '-15s' }}></div>
                </>
            )}

            {state === 'sympathetic' && (
                <>
                    <div className="absolute top-[10%] left-[20%] w-[40%] h-[40%] blob-sympathetic"></div>
                    <div className="absolute bottom-[20%] right-[10%] w-[45%] h-[45%] blob-sympathetic" style={{ animationDelay: '-0.1s' }}></div>
                    <div className="absolute top-[40%] right-[30%] w-[30%] h-[30%] blob-sympathetic" style={{ animationDelay: '-0.05s' }}></div>
                </>
            )}

            {state === 'dorsal' && (
                <>
                    <div className="absolute inset-0 bg-black/10 transition-opacity duration-[3000ms]"></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] blob-dorsal"></div>
                </>
            )}
        </div>
    );
};

export default VagalAmbientBackground;
