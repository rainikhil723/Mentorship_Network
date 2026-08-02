import React from 'react';

/**
 * LiquidGlassCard — Reusable Apple Liquid Glass container
 *
 * Props:
 * - hover: boolean — enable scale-up hover animation (default true)
 * - glow: boolean — accent glow on hover
 * - className: string — additional CSS classes
 * - style: object — inline styles
 * - onClick: function — click handler
 * - children: ReactNode
 */
function LiquidGlassCard({
  children,
  hover = true,
  glow = false,
  className = '',
  style,
  onClick,
  ...rest
}) {
  const classes = [
    'glass-card',
    hover && 'glass-card--hover',
    glow && 'glass-card--glow',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} style={style} onClick={onClick} {...rest}>
      {children}
    </div>
  );
}

export default LiquidGlassCard;
