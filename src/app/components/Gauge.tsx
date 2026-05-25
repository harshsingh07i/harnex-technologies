import React from 'react';
import { motion } from 'framer-motion';

interface GaugeProps {
  value: number; // 0 to 100
  label?: string;
  subLabel?: string;
  size?: number;
  strokeWidth?: number;
  color?: string; // hex or CSS color
  variant?: 'harnex' | 'convix';
}

export const Gauge: React.FC<GaugeProps> = ({
  value,
  label = '',
  subLabel = '',
  size = 120,
  strokeWidth = 8,
  color = '#38BDF8',
  variant = 'harnex'
}) => {
  if (variant === 'convix') {
    const cx = size / 2;
    const cy = size / 2 + 10; // offset down slightly to center the arch vertically
    const totalTicks = 40;
    const activeColor = color === '#38BDF8' ? '#ef4d23' : color;
    
    // Draw 40 tick marks in a 180-degree arch (top half)
    const ticks = Array.from({ length: totalTicks }).map((_, i) => {
      const angle = -180 + i * (180 / (totalTicks - 1));
      const rad = (angle * Math.PI) / 180;
      const innerR = size / 2 - 12;
      const outerR = size / 2 - 2;
      
      const x1 = cx + innerR * Math.cos(rad);
      const y1 = cy + innerR * Math.sin(rad);
      const x2 = cx + outerR * Math.cos(rad);
      const y2 = cy + outerR * Math.sin(rad);
      
      const isActive = (i / (totalTicks - 1)) * 100 <= value;
      
      return {
        id: i,
        x1,
        y1,
        x2,
        y2,
        isActive
      };
    });

    return (
      <div className="flex flex-col items-center justify-center font-sans">
        <div className="relative" style={{ width: size, height: size + 15 }}>
          <svg className="w-full h-full overflow-visible">
            {/* Draw Ticks */}
            {ticks.map((tick) => (
              <line
                key={tick.id}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.isActive ? activeColor : '#d1d5db'}
                strokeWidth={tick.isActive ? 2.5 : 1.5}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
            ))}
          </svg>

          {/* Center value overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-end text-center pb-2">
            <span className="text-2xl font-bold tracking-tight text-neutral-900 font-sans leading-none">
              {value}%
            </span>
            {label && (
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider mt-1 block">
                {label}
              </span>
            )}
          </div>
          
          {/* Min / Max Labels under the arc end points */}
          <div className="absolute bottom-[-5px] left-0 right-0 flex justify-between px-1 text-[9px] text-neutral-400 font-semibold font-mono">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>
      </div>
    );
  }

  // DEFAULT HARNEX GAUGE
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center font-space">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Glow Filters */}
        <svg className="w-full h-full transform -rotate-90">
          <defs>
            <filter id={`gauge-glow-${label.replace(/\s+/g, '-')}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id={`gradient-${label.replace(/\s+/g, '-')}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor={color} />
            </linearGradient>
          </defs>

          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-white/5"
            strokeWidth={strokeWidth}
            fill="transparent"
          />

          {/* Animated active circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={`url(#gradient-${label.replace(/\s+/g, '-')})`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeLinecap="round"
            filter={`url(#gauge-glow-${label.replace(/\s+/g, '-')})`}
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <motion.span 
            className="text-2xl font-bold tracking-tight text-white font-space"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            {value}%
          </motion.span>
          {subLabel && (
            <span className="text-[10px] text-white/40 uppercase tracking-widest mt-0.5">
              {subLabel}
            </span>
          )}
        </div>
      </div>
      {label && (
        <span className="text-[13px] font-medium text-white/70 mt-3 text-center">
          {label}
        </span>
      )}
    </div>
  );
};
