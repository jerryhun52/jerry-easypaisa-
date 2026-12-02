import React from 'react';

export const PakPayLogo: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <circle cx="14" cy="14" r="13" fill="#08B665" />
    <path
      d="M10 8.5H15.2C17.4 8.5 19 9.9 19 12C19 14.1 17.4 15.5 15.2 15.5H12.4V19.5H10V8.5ZM12.4 13.4H14.9C15.9 13.4 16.6 12.8 16.6 12C16.6 11.2 15.9 10.6 14.9 10.6H12.4V13.4Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const EasypaisaSmallLogo = PakPayLogo;

export const WalletGraphicBadge: React.FC<{ className?: string }> = ({ className = 'w-14 h-12' }) => (
  <svg viewBox="0 0 72 60" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="14" width="50" height="36" rx="10" fill="#0B8F4E" />
    <rect x="10" y="18" width="42" height="28" rx="7" fill="#10B967" />
    <path
      d="M42 26H58C60.2 26 62 27.8 62 30V36C62 38.2 60.2 40 58 40H42C39.8 40 38 38.2 38 36V30C38 27.8 39.8 26 42 26Z"
      fill="#076E3B"
    />
    <circle cx="46" cy="33" r="2.5" fill="#A7F3D0" />
    {/* Floating coins */}
    <circle cx="24" cy="14" r="8" fill="#FACC15" stroke="#EAB308" strokeWidth="1.5" />
    <text x="24" y="17.5" textAnchor="middle" fill="#854D0E" fontSize="9" fontWeight="800">
      P
    </text>
    <circle cx="38" cy="24" r="7" fill="#FDE047" stroke="#EAB308" strokeWidth="1.5" />
    <text x="38" y="27" textAnchor="middle" fill="#854D0E" fontSize="8" fontWeight="800">
      P
    </text>
  </svg>
);

export const BankEmblemCircle: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path d="M12 21L32 13L52 21V24H12V21Z" fill="#0A6B49" />
    <rect x="29" y="10" width="6" height="4" rx="1" fill="#0A6B49" />
    <rect x="14" y="25" width="36" height="3.5" rx="1" fill="#109060" />
    <rect x="17" y="30" width="4.5" height="12" rx="1" fill="#0A6B49" />
    <rect x="25.5" y="30" width="4.5" height="12" rx="1" fill="#0A6B49" />
    <rect x="34" y="30" width="4.5" height="12" rx="1" fill="#0A6B49" />
    <rect x="42.5" y="30" width="4.5" height="12" rx="1" fill="#0A6B49" />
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
