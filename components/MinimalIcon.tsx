import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Star, 
  Sprout, 
  Rocket, 
  Zap, 
  Heart, 
  Users, 
  Briefcase, 
  Target, 
  Sun, 
  Home, 
  Gem, 
  Calendar, 
  Search, 
  Info, 
  Edit2, 
  Trash2, 
  X, 
  Check, 
  Menu, 
  Lightbulb,
  Smile,
  Trophy,
  Settings,
  Circle
} from 'lucide-react';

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
  
  const getLucideIcon = () => {
    switch (key) {
      case 'dashboard':
      case 'overview':
        return <LayoutDashboard size={size} strokeWidth={1.5} />;
      case 'gratitude':
      case 'gratitudejournal':
      case 'book':
        return <BookOpen size={size} strokeWidth={1.5} />;
      case 'futureself':
      case 'futureselftracker':
      case 'star':
      case 'radiant':
      case 'joyful':
        return <Star size={size} strokeWidth={1.5} />;
      case 'sprout':
      case 'seed':
      case 'health':
      case 'growth':
        return <Sprout size={size} strokeWidth={1.5} />;
      case 'rocket':
      case 'transformed':
        return <Rocket size={size} strokeWidth={1.5} />;
      case 'bolt':
      case 'immediate':
      case 'immediatefocus':
      case 'inspired':
      case 'energized':
        return <Zap size={size} strokeWidth={1.5} />;
      case 'relationships':
      case 'primaryrelationship':
      case 'loved':
      case 'connected':
        return <Heart size={size} strokeWidth={1.5} />;
      case 'friendship':
      case 'friendshipsocial':
      case 'parenting':
      case 'parentinglegacy':
        return <Users size={size} strokeWidth={1.5} />;
      case 'suit':
      case 'briefcase':
      case 'career':
      case 'careerpath':
        return <Briefcase size={size} strokeWidth={1.5} />;
      case 'target':
      case 'focused':
      case 'fun':
      case 'funrecreation':
        return <Target size={size} strokeWidth={1.5} />;
      case 'spiritual':
      case 'spiritualgrowth':
      case 'enlightened':
      case 'serene':
      case 'peaceful':
        return <Sun size={size} strokeWidth={1.5} />;
      case 'home':
      case 'homeenvironment':
      case 'environment':
        return <Home size={size} strokeWidth={1.5} />;
      case 'diamond':
      case 'worthy':
      case 'abundance':
      case 'abundant':
        return <Gem size={size} strokeWidth={1.5} />;
      case 'calendar':
        return <Calendar size={size} strokeWidth={1.5} />;
      case 'search':
        return <Search size={size} strokeWidth={1.5} />;
      case 'info':
        return <Info size={size} strokeWidth={1.5} />;
      case 'edit':
        return <Edit2 size={size} strokeWidth={1.5} />;
      case 'trash':
        return <Trash2 size={size} strokeWidth={1.5} />;
      case 'close':
      case 'x':
        return <X size={size} strokeWidth={1.5} />;
      case 'check':
        return <Check size={size} strokeWidth={1.5} />;
      case 'menu':
        return <Menu size={size} strokeWidth={1.5} />;
      case 'thought':
        return <Lightbulb size={size} strokeWidth={1.5} />;
      case 'feeling':
        return <Smile size={size} strokeWidth={1.5} />;
      case 'badge':
      case 'trophy':
        return <Trophy size={size} strokeWidth={1.5} />;
      case 'settings':
      case 'areasettings':
        return <Settings size={size} strokeWidth={1.5} />;
      default:
        return <Circle size={size} strokeWidth={1.5} />;
    }
  };

  return (
    <span className={baseClass} title={title}>
      {getLucideIcon()}
    </span>
  );
};

export default MinimalIcon;
