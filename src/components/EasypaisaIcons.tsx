import React from 'react';

export const EasypaisaSmallLogo: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2.5C6.75 2.5 2.5 6.5 2.5 11.75C2.5 16.5 6.1 20.5 11.4 21.1C15.5 21.55 19.2 19.6 20.7 16.4H15.8C14.8 17.5 13.4 18.1 11.6 18.1C8.8 18.1 6.7 16.3 6.2 13.7H21.2C21.4 12.9 21.5 12.1 21.5 11.3C21.5 6.2 17.4 2.5 12 2.5Z"
      fill="#00A859"
    />
    <path
      d="M6.3 10.6C6.9 8.1 9.1 6.4 12 6.4C14.8 6.4 16.9 8.1 17.4 10.6H6.3Z"
      fill="#FFFFFF"
    />
    <path
      d="M3.3 9.2C4.2 5.4 7.7 2.5 12 2.5C15.5 2.5 18.5 4.3 20.1 7.1L16.5 8.1C15.5 6.8 13.9 6.1 12 6.1C9.5 6.1 7.4 7.5 6.5 9.6L3.3 9.2Z"
      fill="#1E293B"
    />
  </svg>
);

export const BankEmblemCircle: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Stylized green bank facade matching screenshot */}
    <path d="M12 21L32 13L52 21V24H12V21Z" fill="#0A6B49" />
    <rect x="29" y="10" width="6" height="4" rx="1" fill="#0A6B49" />
    <rect x="14" y="25" width="36" height="3.5" rx="1" fill="#109060" />
    {/* Columns */}
    <rect x="17" y="30" width="4.5" height="12" rx="1" fill="#0A6B49" />
    <rect x="25.5" y="30" width="4.5" height="12" rx="1" fill="#0A6B49" />
    <rect x="34" y="30" width="4.5" height="12" rx="1" fill="#0A6B49" />
    <rect x="42.5" y="30" width="4.5" height="12" rx="1" fill="#0A6B49" />
    {/* Base steps */}
    <rect x="13" y="43.5" width="38" height="3" rx="1" fill="#109060" />
    <path d="M15 50C24 47.5 40 47.5 49 50" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const BankMicroIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M2.5 7.5L10 3.5L17.5 7.5V9H2.5V7.5Z" fill="#00A859" />
    <rect x="4.2" y="10" width="2" height="5" fill="#00A859" />
    <rect x="9" y="10" width="2" height="5" fill="#00A859" />
    <rect x="13.8" y="10" width="2" height="5" fill="#00A859" />
    <rect x="2.5" y="15.5" width="15" height="2" rx="0.5" fill="#00A859" />
  </svg>
);

export const StarBadgeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M10 1.5L12.45 6.46L17.92 7.26L13.96 11.12L14.89 16.57L10 14L5.11 16.57L6.04 11.12L2.08 7.26L7.55 6.46L10 1.5Z"
      fill="#FACC15"
      stroke="#FFFFFF"
      strokeWidth="1.2"
    />
  </svg>
);

export const YellowInfoIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10.5" fill="#FACC15" />
    <rect x="11" y="6.8" width="2" height="6.8" rx="1" fill="#FFFFFF" />
    <circle cx="12" cy="16.4" r="1.2" fill="#FFFFFF" />
  </svg>
);

export const ReceiptLineIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 3.5H18C18.55 3.5 19 3.95 19 4.5V20.5L16.5 19L14.25 20.5L12 19L9.75 20.5L7.5 19L5 20.5V4.5C5 3.95 5.45 3.5 6 3.5Z"
      stroke="#262626"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path d="M8.5 8.5H15.5" stroke="#262626" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M8.5 12H15.5" stroke="#262626" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M8.5 15.2H12.5" stroke="#262626" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const ShareNodesIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="17.5" cy="6" r="2.3" stroke="#262626" strokeWidth="1.4" />
    <circle cx="6.5" cy="12" r="2.3" stroke="#262626" strokeWidth="1.4" />
    <circle cx="17.5" cy="18" r="2.3" stroke="#262626" strokeWidth="1.4" />
    <path d="M8.6 10.9L15.4 7.1" stroke="#262626" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M8.6 13.1L15.4 16.9" stroke="#262626" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);
