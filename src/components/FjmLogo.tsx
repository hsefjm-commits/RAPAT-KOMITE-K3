import React, { useId } from "react";

interface FjmLogoProps {
  customLogo?: string;
  className?: string;
}

export const FjmLogo: React.FC<FjmLogoProps> = ({
  customLogo,
  className = "w-full h-full",
}) => {
  const uid = useId().replace(/:/g, "");

  if (customLogo && customLogo.startsWith("data:image")) {
    return (
      <img
        src={customLogo}
        alt="Logo PT Fokus Jasa Mitra"
        referrerPolicy="no-referrer"
        className={`${className} object-contain rounded-lg`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 220 200"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Logo PT Fokus Jasa Mitra"
    >
      <defs>
        <linearGradient id={`fjmBlueGrad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2B3990" />
          <stop offset="55%" stopColor="#6B79C6" />
          <stop offset="100%" stopColor="#C8D0F4" />
        </linearGradient>
        <linearGradient id={`fjmRedTop-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ED1C24" />
          <stop offset="70%" stopColor="#F14249" />
          <stop offset="100%" stopColor="#FF9EA2" />
        </linearGradient>
        <linearGradient id={`fjmRedBottom-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#D9161E" />
          <stop offset="65%" stopColor="#ED1C24" />
          <stop offset="100%" stopColor="#FF9EA2" />
        </linearGradient>
        <linearGradient id={`fjmGreenGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00A651" />
          <stop offset="60%" stopColor="#19B866" />
          <stop offset="100%" stopColor="#7EE2AE" />
        </linearGradient>
        <linearGradient id={`fjmMetalDark-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9CA3AF" />
          <stop offset="40%" stopColor="#374151" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
      </defs>
      <polygon points="34,14 114,58 114,68 58,48" fill={`url(#fjmMetalDark-${uid})`} />
      <polygon points="34,186 114,142 114,132 58,152" fill={`url(#fjmMetalDark-${uid})`} />
      <polygon points="34,14 78,14 202,100 172,100 66,34" fill={`url(#fjmRedTop-${uid})`} />
      <polygon points="34,186 78,186 202,100 172,100 66,166" fill={`url(#fjmRedBottom-${uid})`} />
      <polygon points="104,54 172,100 104,146" fill={`url(#fjmGreenGrad-${uid})`} />
      <polygon points="34,14 102,100 34,186" fill={`url(#fjmBlueGrad-${uid})`} />
      <polyline
        points="34,14 102,100 34,186"
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.5"
      />
      <polyline
        points="104,54 172,100 104,146"
        fill="none"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="1.2"
      />
    </svg>
  );
};
