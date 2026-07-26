import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface LiquidGlassToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LiquidGlassToggle: React.FC<LiquidGlassToggleProps> = ({
  checked,
  onChange,
  disabled = false,
  ariaLabel = 'Toggle switch',
  size = 'md'
}) => {
  const shouldReduceMotion = useReducedMotion();

  // Flatter size configurations (height reduced by ~15%)
  const dimensions = {
    sm: { trackW: 42, trackH: 21, knobSize: 17, padding: 2, travel: 21 },
    md: { trackW: 51, trackH: 26, knobSize: 22, padding: 2, travel: 25 },
    lg: { trackW: 60, trackH: 30, knobSize: 26, padding: 2, travel: 30 },
  }[size];

  const handleToggle = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={handleToggle}
      style={{
        width: dimensions.trackW,
        height: dimensions.trackH,
      }}
      className={`relative inline-flex items-center rounded-full p-[2px] cursor-pointer select-none transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#007aff] focus-visible:ring-offset-2 ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}
    >
      {/* Background Track with Liquid Glass effect */}
      <motion.div
        className="absolute inset-0 rounded-full transition-colors duration-300 shadow-inner"
        animate={{
          backgroundColor: checked ? '#34C759' : '#E9E9EA',
          borderColor: checked ? 'rgba(52, 199, 89, 0.4)' : 'rgba(0, 0, 0, 0.08)',
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        style={{
          borderWidth: '1px',
          borderStyle: 'solid',
          boxShadow: checked
            ? 'inset 0 1px 3px rgba(0,0,0,0.15), inset 0 -1px 2px rgba(255,255,255,0.3)'
            : 'inset 0 1.5px 3px rgba(0,0,0,0.12), inset 0 -1px 1px rgba(255,255,255,0.8)',
        }}
      />

      {/* Glossy Liquid Track Specular Overlay */}
      <div 
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 60%)',
        }}
      />

      {/* Floating Glass Knob */}
      <motion.div
        className="relative z-10 rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,0.22),0_1px_2px_rgba(0,0,0,0.12)] flex items-center justify-center overflow-hidden"
        style={{
          width: dimensions.knobSize,
          height: dimensions.knobSize,
        }}
        initial={false}
        animate={{
          x: checked ? dimensions.travel : 0,
          scaleX: shouldReduceMotion ? 1 : [1, 1.25, 0.95, 1],
          scaleY: shouldReduceMotion ? 1 : [1, 0.85, 1.05, 1],
        }}
        transition={{
          x: {
            type: 'spring',
            stiffness: 450,
            damping: 28,
            mass: 0.8,
          },
          scaleX: {
            duration: shouldReduceMotion ? 0 : 0.35,
            times: [0, 0.4, 0.8, 1],
            ease: 'easeInOut',
          },
          scaleY: {
            duration: shouldReduceMotion ? 0 : 0.35,
            times: [0, 0.4, 0.8, 1],
            ease: 'easeInOut',
          },
        }}
      >
        {/* Knob Specular Highlight (Arced glare on top half) */}
        <motion.div
          className="absolute inset-0 rounded-full pointer-events-none"
          animate={{
            background: checked
              ? 'radial-gradient(circle at 65% 25%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 60%)'
              : 'radial-gradient(circle at 35% 25%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 60%)',
          }}
          transition={{ duration: 0.3 }}
        />

        {/* Delicate Top Rim Arc Light */}
        <div 
          className="absolute top-0 left-1/2 -translate-x-1/2 w-4/5 h-1/2 rounded-t-full pointer-events-none"
          style={{
            borderTop: '1px solid rgba(255,255,255,0.9)',
          }}
        />
      </motion.div>
    </button>
  );
};
