import React, { useId } from 'react';

export interface BrandLogoProps {
  /** Height of the icon mark in pixels (default 36). */
  size?: number;
  /** Show the "Domour Copilot" wordmark alongside the icon (default true). */
  showWordmark?: boolean;
  /** Color theme variant (default "light"). */
  variant?: 'light' | 'dark' | 'mono';
  className?: string;
}

export const BrandMark: React.FC<{
  size?: number;
  variant?: 'light' | 'dark' | 'mono';
  className?: string;
}> = ({ size = 36, variant = 'light', className }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `dc-mark-grad-${uid}`;
  const isDark = variant === 'dark';
  const isMono = variant === 'mono';

  const hexStroke = isMono ? 'currentColor' : isDark ? '#E8EFF7' : '#162436';
  const pentFill = isMono ? 'currentColor' : `url(#${gradId})`;
  const gradStart = isDark ? '#16D8EC' : '#00C4DC';
  const gradEnd = isDark ? '#0A8CE0' : '#0080CC';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      style={{ display: 'block', flexShrink: 0 }}
    >
      {!isMono && (
        <defs>
          <linearGradient
            id={gradId}
            x1="68.07"
            y1="22.43"
            x2="105.57"
            y2="59.93"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={gradStart} />
            <stop offset="100%" stopColor={gradEnd} />
          </linearGradient>
        </defs>
      )}
      <path
        d="M 51.90 45.66 L 31.55 51.11 A 10.20 10.20 0 0 0 24.34 58.33 L 18.33 80.76 A 10.20 10.20 0 0 0 20.97 90.61 L 37.39 107.03 A 10.20 10.20 0 0 0 47.24 109.67 L 69.67 103.66 A 10.20 10.20 0 0 0 76.89 96.45 L 82.34 76.10"
        stroke={hexStroke}
        strokeWidth={isMono ? 8.2 : 7.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 100.48 22.87 A 5.60 5.60 0 0 1 105.13 27.52 L 108.46 48.51 A 5.60 5.60 0 0 1 105.47 54.38 L 86.53 64.03 A 5.60 5.60 0 0 1 80.03 63.00 L 65.00 47.97 A 5.60 5.60 0 0 1 63.97 41.47 L 73.62 22.53 A 5.60 5.60 0 0 1 79.49 19.54 Z"
        fill={pentFill}
      />
    </svg>
  );
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 38,
  showWordmark = true,
  variant = 'light',
  className,
}) => {
  const isDark = variant === 'dark';
  const fontSize = Math.round(size * 0.54);

  return (
    <span
      className={className}
      aria-label="Domour Copilot"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.round(size * 0.26),
        lineHeight: 1,
        userSelect: 'none',
      }}
    >
      <BrandMark size={size} variant={variant} />
      {showWordmark && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'baseline',
            gap: '0.28em',
            fontSize,
            fontWeight: 700,
            letterSpacing: '-0.025em',
            fontFamily:
              'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          <span style={{ color: isDark ? '#F1F5F9' : '#162436' }}>Domour</span>
          <span
            style={{
              backgroundImage: isDark
                ? 'linear-gradient(135deg, #16D8EC 0%, #0A8CE0 100%)'
                : 'linear-gradient(135deg, #00B8D4 0%, #0078C8 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Copilot
          </span>
        </span>
      )}
    </span>
  );
};
