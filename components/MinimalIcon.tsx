
import React from 'react';

interface MinimalIconProps {
  icon: string;
  className?: string;
  size?: number;
  color?: string; 
  title?: string;
}

const MinimalIcon: React.FC<MinimalIconProps> = ({ icon, className = "", size = 24, color, title }) => {
  const defaultColorClass = "text-[var(--accent-sage)]";
  const iconColor = color || defaultColorClass;
  
  // Hardcoded key normalization
  const key = icon.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  const isVisionary = key === 'futureself' || key === 'star' || key === 'futureselftracker';
  
  const baseClass = `inline-block ${iconColor} ${className} ${isVisionary ? 'icon-visionary' : ''}`;
  
  const getSvgContent = () => {
    switch (key) {
      case 'dashboard':
      case 'overview':
        return (
          <>
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </>
        );
      case 'gratitude':
      case 'gratitudejournal':
      case 'book':
        return (
          <>
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </>
        );
      case 'futureself':
      case 'futureselftracker':
      case 'star':
      case 'radiant':
      case 'joyful':
        return (
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        );
      case 'sprout':
      case 'seed':
      case 'health':
      case 'growth':
        return (
          <>
            <path d="M7 20h10" />
            <path d="M10 20c5.5-2.5 8-6.4 8-10" />
            <path d="M14 20c-5.5-2.5-8-6.4-8-10" />
            <path d="M12 20V4" />
          </>
        );
      case 'rocket':
      case 'transformed':
        return (
          <>
            <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
            <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
          </>
        );
      case 'bolt':
      case 'immediate':
      case 'immediatefocus':
      case 'inspired':
      case 'energized':
        return (
          <polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        );
      case 'relationships':
      case 'primaryrelationship':
      case 'loved':
      case 'connected':
        return (
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        );
      case 'friendship':
      case 'friendshipsocial':
        return (
          <>
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </>
        );
      case 'parenting':
      case 'parentinglegacy':
        return (
          <>
            <circle cx="9" cy="7" r="4" />
            <path d="M10 15H8a4 4 0 0 0-4 4v2" />
            <circle cx="15" cy="11" r="3" />
            <path d="M15 14h-1a3 3 0 0 0-3 3v4" />
          </>
        );
      case 'suit':
      case 'briefcase':
      case 'career':
      case 'careerpath':
        return (
          <>
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </>
        );
      case 'target':
      case 'focused':
      case 'fun':
      case 'funrecreation':
        return (
          <>
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="2" />
            <path d="M12 3v18" />
            <path d="M3 12h18" />
          </>
        );
      case 'spiritual':
      case 'spiritualgrowth':
      case 'enlightened':
      case 'serene':
      case 'peaceful':
        return (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" /><path d="M12 20v2" />
            <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
            <path d="M2 12h2" /><path d="M20 12h2" />
            <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
          </>
        );
      case 'home':
      case 'homeenvironment':
      case 'environment':
        return (
          <>
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </>
        );
      case 'diamond':
      case 'worthy':
      case 'abundance':
      case 'abundant':
        return (
          <path d="M6 3h12l4 6-10 12L2 9z" />
        );
      case 'calendar':
        return (
          <>
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </>
        );
      case 'search':
        return (
          <>
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </>
        );
      case 'info':
        return (
          <>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </>
        );
      case 'edit':
        return (
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        );
      case 'trash':
        return (
          <>
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </>
        );
      case 'close':
      case 'x':
        return (
          <>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </>
        );
      case 'check':
        return <polyline points="20 6 9 17 4 12" />;
      case 'menu':
        return (
          <>
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </>
        );
      case 'thought':
        return <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-7.6-7.6 8.38 8.38 0 0 1 3.8-.9h.5a4.5 4.5 0 0 0 4.5 4.5v.5z" />;
      case 'feeling':
        return <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />;
      case 'badge':
      case 'trophy':
        return (
          <>
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
            <path d="M4 22h16" />
            <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
            <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
            <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
          </>
        );
      case 'settings':
      case 'areasettings':
        return (
          <>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1-2 2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </>
        );
      default:
        // Geometry fallback for unmapped icons
        return (
          <>
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M9 12h6" />
          </>
        );
    }
  };

  return (
    <span className={baseClass}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        {title && <title>{title}</title>}
        {getSvgContent()}
      </svg>
    </span>
  );
};

export default MinimalIcon;
