// client/components/LiquidGlassCard.jsx
import React from 'react';

const LiquidGlassCard = ({ children, style, className = '' }) => {
  return (
    <div 
      className={`liquid-glass-card ${className}`} 
      style={{
        padding: '24px',
        ...style
      }}
    >
      {children}
    </div>
  );
};

export default LiquidGlassCard;