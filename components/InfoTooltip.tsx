import React from 'react';
import MinimalIcon from './MinimalIcon';

interface InfoTooltipProps {
  content: string;
  className?: string;
}

const InfoTooltip: React.FC<InfoTooltipProps> = ({ content, className = '' }) => {
  return (
    <div className={`relative inline-block group/tooltip ${className}`}>
      <button 
        type="button" 
        className="p-1 rounded-full text-text-sage/30 hover:text-accent-sage transition-colors focus:outline-none"
      >
        <MinimalIcon icon="info" size={14} color="inherit" />
      </button>
      
      {/* Tooltip content */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-4 bg-stone-dark text-white text-[10px] sm:text-xs font-medium leading-relaxed rounded-2xl shadow-2xl opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-300 z-[1000] border border-white/10 pointer-events-none">
        {content}
        {/* Arrow */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-stone-dark"></div>
      </div>
    </div>
  );
};

export default InfoTooltip;
