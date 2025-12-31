
import React from 'react';

interface MinimalIconProps {
  icon: string;
  className?: string;
  size?: number;
  color?: string; 
  title?: string;
}

const MinimalIcon: React.FC<MinimalIconProps> = ({ icon, className = "", size = 24, color, title }) => {
  const iconColor = color || "text-accent-sage";
  const baseClass = `inline-block stroke-current fill-none ${iconColor} ${className}`;
  
  const getSvg = () => {
    const key = icon.toLowerCase().trim().replace(/[^a-z0-9]/g, '');

    const content = (() => {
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
          return (
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          );
        case 'sprout':
        case 'seed':
        case 'health':
          return (
            <>
              <path d="M7 20h10" />
              <path d="M10 20c5.5-2.5 8-6.4 8-10" />
              <path d="M14 20c-5.5-2.5-8-6.4-8-10" />
              <path d="M12 20V4" />
            </>
          );
        case 'rocket':
        case 'businessbventure':
          return (
            <>
              <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
              <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
            </>
          );
        case 'quill':
          return (
            <>
              <path d="m11 17 2 2" />
              <path d="M14 14l5-5c.7-.7.7-1.9 0-2.6-.7-.7-1.9-.7-2.6 0l-5 5" />
              <path d="M17.5 6.5l-1 1" />
              <path d="m9 19-5 2 2-5L16 6l2 2z" />
            </>
          );
        case 'crown':
          return (
            <>
              <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7z" />
              <path d="M5 20h14" />
            </>
          );
        case 'suit':
          return (
            <>
              <path d="M16 2v4" />
              <path d="M8 2v4" />
              <rect x="3" y="6" width="18" height="14" rx="2" />
              <path d="M3 10h18" />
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
        case 'immediate':
        case 'immediatefocus':
        case 'bolt':
          return (
            <polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          );
        case 'relationships':
        case 'primaryrelationship':
          return (
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          );
        case 'friendship':
        case 'friendshipsocial':
          return (
            <>
              <path d="M10 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M12 4l-4 4-4-4" />
              <path d="M8 8c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4z" />
              <path d="M16 8c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4z" />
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
        case 'career':
        case 'careerpath':
        case 'businessaprimary':
        case 'briefcase':
          return (
            <>
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </>
          );
        case 'spiritual':
        case 'spiritualgrowth':
          return (
            <>
              <path d="M12 2v4" />
              <path d="M12 18v4" />
              <path d="M4.93 4.93l2.83 2.83" />
              <path d="M16.24 16.24l2.83 2.83" />
              <path d="M2 12h4" />
              <path d="M18 12h4" />
              <path d="M4.93 19.07l2.83-2.83" />
              <path d="M16.24 7.76l2.83-2.83" />
            </>
          );
        case 'environment':
        case 'homeenvironment':
        case 'home':
          return (
            <>
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </>
          );
        case 'financial':
        case 'financialfreedom':
        case 'dollar':
        case 'moneybag':
          return (
            <>
              <path d="M6 3h12l1 5-2 13H7L5 8l1-5z" />
              <path d="M12 8v8" />
              <path d="M15 11l-6 2" />
            </>
          );
        case 'fun':
        case 'funrecreation':
        case 'target':
        case 'ferriswheel':
          return (
            <>
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="2" />
              <path d="M12 3v18" />
              <path d="M3 12h18" />
              <path d="M18.36 5.64l-12.72 12.72" />
              <path d="M18.36 18.36L5.64 5.64" />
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
          return (
            <polyline points="20 6 9 17 4 12" />
          );
        case 'search':
          return (
            <>
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </>
          );
        case 'menu':
          return (
            <>
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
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
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </>
          );
        case 'thought':
          return (
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-7.6-7.6 8.38 8.38 0 0 1 3.8-.9h.5a4.5 4.5 0 0 0 4.5 4.5v.5z" />
          );
        case 'feeling':
          return (
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          );
        default:
          return <text x="12" y="16" textAnchor="middle" style={{ fontSize: '12px' }}>{icon}</text>;
      }
    })();

    return (
      <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        {title && <title>{title}</title>}
        {content}
      </svg>
    );
  };

  return <span className={baseClass}>{getSvg()}</span>;
};

export default MinimalIcon;
