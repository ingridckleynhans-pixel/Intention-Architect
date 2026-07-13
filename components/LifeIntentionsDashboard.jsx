import React, { useState } from 'react';
import { Shield, Radio, Users, Activity, Eye, Copy, Check } from 'lucide-react';

const PILLARS_CONFIG = {
  access: {
    title: 'Access',
    subtitle: 'Foundational Entry & Alignment',
    icon: Shield,
    description: 'Securing your daily alignment and opening the gateway to clear intent.',
  },
  connect: {
    title: 'Connect',
    subtitle: 'Systemic Linkage & Channels',
    icon: Radio,
    description: 'Linking your immediate actions to long-term goals across all core life domains.',
  },
  collaborate: {
    title: 'Collaborate',
    subtitle: 'Shared Resonance & Input',
    icon: Users,
    description: 'Coordinating energy, feedback loops, and meaningful relationships.',
  },
  scale: {
    title: 'Scale',
    subtitle: 'Expansion & Impact Leverage',
    icon: Activity,
    description: 'Amplifying your outputs, growing personal wealth, and expanding your footprint.',
  }
};

export default function LifeIntentionsDashboard() {
  const [pillars, setPillars] = useState({
    access: { focus: 50, intention: '' },
    connect: { focus: 50, intention: '' },
    collaborate: { focus: 50, intention: '' },
    scale: { focus: 50, intention: '' }
  });

  const [copied, setCopied] = useState(false);

  const handleSliderChange = (key, value) => {
    setPillars(prev => ({
      ...prev,
      [key]: { ...prev[key], focus: parseInt(value, 10) }
    }));
  };

  const handleIntentionChange = (key, text) => {
    setPillars(prev => ({
      ...prev,
      [key]: { ...prev[key], intention: text }
    }));
  };

  const getOverallAlignment = () => {
    const total = Object.values(pillars).reduce((acc, curr) => acc + curr.focus, 0);
    return Math.round(total / 4);
  };

  const copySummaryToClipboard = () => {
    const summaryText = Object.entries(pillars)
      .map(([key, data]) => {
        const title = PILLARS_CONFIG[key].title;
        return `[${title}] Focus: ${data.focus}% | Intention: ${data.intention || 'None set'}`;
      })
      .join('\n');
    
    navigator.clipboard.writeText(`Intention Architect Status:\nOverall Alignment: ${getOverallAlignment()}%\n\n${summaryText}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const alignment = getOverallAlignment();

  return (
    <div style={styles.dashboardContainer}>
      {/* Header Panel */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Intention Architect</h1>
          <p style={styles.subtitle}>Bespoke Practice Framework</p>
        </div>
        
        {/* Dynamic Overall Metric */}
        <div style={styles.metricCard}>
          <span style={styles.metricLabel}>Overall Alignment Index</span>
          <span style={styles.metricValue}>{alignment}%</span>
          <div style={styles.progressTrack}>
            <div style={{ ...styles.progressBar, width: `${alignment}%` }} />
          </div>
        </div>
      </header>

      <hr style={styles.divider} />

      {/* Grid Layout of Core Pillars */}
      <div style={styles.grid}>
        {Object.entries(PILLARS_CONFIG).map(([key, config]) => {
          const IconComponent = config.icon;
          const currentData = pillars[key];

          return (
            <div key={key} style={styles.pillarCard}>
              <div style={styles.cardHeader}>
                <div style={styles.iconWrapper}>
                  <IconComponent size={20} color="#E25A53" />
                </div>
                <div>
                  <h3 style={styles.cardTitle}>{config.title}</h3>
                  <span style={styles.cardSubtitle}>{config.subtitle}</span>
                </div>
              </div>

              <p style={styles.descriptionText}>{config.description}</p>

              {/* Focus Slider UI Control */}
              <div style={styles.sliderContainer}>
                <div style={styles.sliderLabelRow}>
                  <label style={styles.controlLabel}>Energy Allocation</label>
                  <span style={styles.controlValue}>{currentData.focus}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={currentData.focus}
                  onChange={(e) => handleSliderChange(key, e.target.value)}
                  style={styles.sliderRange}
                />
              </div>

              {/* Active Intent Input */}
              <div style={styles.inputContainer}>
                <label style={styles.controlLabel}>Active Intention</label>
                <textarea
                  placeholder={`State your core ${config.title.toLowerCase()} goal...`}
                  value={currentData.intention}
                  onChange={(e) => handleIntentionChange(key, e.target.value)}
                  style={styles.textarea}
                  rows={3}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Action Dock */}
      <footer style={styles.footerDock}>
        <button onClick={copySummaryToClipboard} style={styles.actionButton}>
          {copied ? <Check size={18} /> : <Copy size={18} />}
          <span>{copied ? 'Summary Copied!' : 'Copy Architectural State'}</span>
        </button>
      </footer>
    </div>
  );
}

// Minimalist Layout Geometric Design System Styles
const styles = {
  dashboardContainer: {
    fontFamily: '"Plus Jakarta Sans", -apple-system, sans-serif',
    backgroundColor: '#0F1115',
    color: '#F3F4F6',
    minHeight: '100vh',
    padding: '40px 24px',
    boxSizing: 'border-box',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: '1200px',
    margin: '0 auto 32px auto',
    flexWrap: 'wrap',
    gap: '24px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    letterSpacing: '-0.025em',
    margin: '0 0 4px 0',
  },
  subtitle: {
    fontSize: '14px',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    margin: 0,
  },
  metricCard: {
    background: 'rgba(255, 255, 255, 0.03)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '16px',
    padding: '16px 24px',
    minWidth: '220px',
  },
  metricLabel: {
    display: 'block',
    fontSize: '12px',
    color: '#9CA3AF',
    marginBottom: '4px',
  },
  metricValue: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#E25A53',
  },
  progressTrack: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    height: '4px',
    borderRadius: '2px',
    marginTop: '8px',
    overflow: 'hidden',
  },
  progressBar: {
    backgroundColor: '#E25A53',
    height: '100%',
    transition: 'width 0.3s ease',
  },
  divider: {
    border: 'none',
    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
    maxWidth: '1200px',
    margin: '0 auto 40px auto',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '24px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  pillarCard: {
    background: 'rgba(255, 255, 255, 0.02)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '24px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.2s ease, border-color 0.2s ease',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '16px',
  },
  iconWrapper: {
    backgroundColor: 'rgba(228, 90, 83, 0.1)',
    borderRadius: '12px',
    padding: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    margin: '0 0 2px 0',
  },
  cardSubtitle: {
    fontSize: '11px',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: '0.025em',
  },
  descriptionText: {
    fontSize: '13px',
    color: '#9CA3AF',
    lineHeight: '1.5',
    margin: '0 0 24px 0',
    flexGrow: 1,
  },
  sliderContainer: {
    marginBottom: '20px',
  },
  sliderLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  controlLabel: {
    fontSize: '12px',
    fontWeight: '500',
    color: '#9CA3AF',
  },
  controlValue: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#F3F4F6',
  },
  sliderRange: {
    width: '100%',
    accentColor: '#E25A53',
    cursor: 'pointer',
  },
  inputContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  textarea: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '12px',
    color: '#F3F4F6',
    padding: '12px',
    fontSize: '13px',
    fontFamily: 'inherit',
    resize: 'none',
    outline: 'none',
    transition: 'border-color 0.2s ease',
  },
  footerDock: {
    maxWidth: '1200px',
    margin: '40px auto 0 auto',
    display: 'flex',
    justifyContent: 'center',
  },
  actionButton: {
    backgroundColor: '#E25A53',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '14px',
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'opacity 0.2s ease',
  }
};
