import React from 'react';

export type CategoryIconKey =
  | 'combos'
  | 'pizzas'
  | 'empanadas'
  | 'hamburguesas'
  | 'sandwiches'
  | 'papas'
  | 'completos'
  | 'desayunos'
  | 'postres'
  | 'helados'
  | 'bebidas'
  | 'otros';

export function CornerFlourishes({ variant = 'page' }: { variant?: 'cover' | 'page' }) {
  if (variant === 'cover') {
    return (
      <>
        <svg
          className="w-10 h-10 text-[#B69A62] absolute top-3 left-3 pointer-events-none"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <path d="M2 38V8C2 4.7 4.7 2 8 2H38" stroke="currentColor" strokeWidth="1.5" />
          <path d="M7 24V10C7 8.3 8.3 7 10 7H24" stroke="#782F35" strokeWidth="1" />
          <circle cx="11" cy="11" r="2" fill="#782F35" />
        </svg>
        <svg
          className="w-10 h-10 text-[#B69A62] absolute top-3 right-3 pointer-events-none"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <path d="M38 38V8C38 4.7 35.3 2 32 2H2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M33 24V10C33 8.3 31.7 7 30 7H16" stroke="#782F35" strokeWidth="1" />
          <circle cx="29" cy="11" r="2" fill="#782F35" />
        </svg>
        <svg
          className="w-10 h-10 text-[#B69A62] absolute bottom-3 left-3 pointer-events-none"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <path d="M2 2V32C2 35.3 4.7 38 8 38H38" stroke="currentColor" strokeWidth="1.5" />
          <path d="M7 16V30C7 31.7 8.3 33 10 33H24" stroke="#782F35" strokeWidth="1" />
          <circle cx="11" cy="29" r="2" fill="#782F35" />
        </svg>
        <svg
          className="w-10 h-10 text-[#B69A62] absolute bottom-3 right-3 pointer-events-none"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <path d="M38 2V32C38 35.3 35.3 38 32 38H2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M33 16V30C33 31.7 31.7 33 30 33H16" stroke="#782F35" strokeWidth="1" />
          <circle cx="29" cy="29" r="2" fill="#782F35" />
        </svg>
      </>
    );
  }

  return (
    <>
      <svg
        className="w-8 h-8 text-[#B69A62] absolute top-2 left-2 pointer-events-none"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <path d="M2 30V6C2 3.8 3.8 2 6 2H30" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="8" cy="8" r="2" fill="#782F35" />
      </svg>
      <svg
        className="w-8 h-8 text-[#B69A62] absolute top-2 right-2 pointer-events-none"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <path d="M30 30V6C30 3.8 28.2 2 26 2H2" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="24" cy="8" r="2" fill="#782F35" />
      </svg>
      <svg
        className="w-8 h-8 text-[#B69A62] absolute bottom-2 left-2 pointer-events-none"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <path d="M2 2V26C2 28.2 3.8 30 6 30H30" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="8" cy="24" r="2" fill="#782F35" />
      </svg>
      <svg
        className="w-8 h-8 text-[#B69A62] absolute bottom-2 right-2 pointer-events-none"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <path d="M30 2V26C30 28.2 28.2 30 26 30H2" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="2" fill="#782F35" />
      </svg>
    </>
  );
}

export function CoverBrandLogo() {
  return (
    <div className="relative w-64 h-64 md:w-72 md:h-72 flex items-center justify-center">
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 280 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Outer Delicate Engraved Wreath */}
        <path
          d="M140 226C82 226 38 184 38 128C38 82 68 44 110 32"
          stroke="#B69A62"
          strokeWidth="1.4"
          strokeDasharray="3 3"
        />
        <path
          d="M140 226C198 226 242 184 242 128C242 82 212 44 170 32"
          stroke="#B69A62"
          strokeWidth="1.4"
          strokeDasharray="3 3"
        />

        {/* Left Wheat & Laurel Leaves */}
        <g stroke="#B69A62" strokeWidth="1.3" strokeLinecap="round">
          <path d="M56 184C45 168 41 146 43 122" />
          <path d="M44 162C35 158 30 150 29 142C37 145 43 152 44 162Z" fill="#B69A62" fillOpacity="0.22" />
          <path d="M42 142C33 136 29 128 29 119C37 123 42 132 42 142Z" fill="#B69A62" fillOpacity="0.22" />
          <path d="M44 122C37 114 35 105 37 96C43 102 46 112 44 122Z" fill="#B69A62" fillOpacity="0.22" />
          <path d="M52 104C46 95 46 86 49 78C54 85 55 94 52 104Z" fill="#B69A62" fillOpacity="0.22" />
          <path d="M46 166C55 162 61 156 65 148C57 150 50 157 46 166Z" fill="#B69A62" fillOpacity="0.22" />
          <path d="M44 145C53 142 59 135 63 128C55 130 48 136 44 145Z" fill="#B69A62" fillOpacity="0.22" />
        </g>

        {/* Right Wheat & Laurel Leaves */}
        <g stroke="#B69A62" strokeWidth="1.3" strokeLinecap="round">
          <path d="M224 184C235 168 239 146 237 122" />
          <path d="M236 162C245 158 250 150 251 142C243 145 237 152 236 162Z" fill="#B69A62" fillOpacity="0.22" />
          <path d="M238 142C247 136 251 128 251 119C243 123 238 132 238 142Z" fill="#B69A62" fillOpacity="0.22" />
          <path d="M236 122C243 114 245 105 243 96C237 102 234 112 236 122Z" fill="#B69A62" fillOpacity="0.22" />
          <path d="M228 104C234 95 234 86 231 78C226 85 225 94 228 104Z" fill="#B69A62" fillOpacity="0.22" />
          <path d="M234 166C225 162 219 156 215 148C223 150 230 157 234 166Z" fill="#B69A62" fillOpacity="0.22" />
          <path d="M236 145C227 142 221 135 217 128C225 130 232 136 236 145Z" fill="#B69A62" fillOpacity="0.22" />
        </g>

        {/* Classic Engraved Ribbon Banner Below Logo */}
        <path
          d="M68 232H212L204 245L212 258H68L76 245L68 232Z"
          fill="#F3E8D0"
          stroke="#782F35"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M74 236H206M74 254H206" stroke="#B69A62" strokeWidth="0.9" />
        <text
          x="140"
          y="249"
          textAnchor="middle"
          fill="#782F35"
          fontFamily="Playfair Display, Georgia, serif"
          fontSize="11.5"
          fontWeight="700"
          letterSpacing="2.2"
        >
          COMIDA RÁPIDA
        </text>
      </svg>

      {/* Official Pastelería Hijitos Logo Centerpiece */}
      <div className="relative z-10 -mt-6 w-44 h-44 md:w-48 md:h-48 rounded-full bg-[#FFFDF8] border-2 border-[#B69A62] p-2.5 flex items-center justify-center">
        <img
          src="/logo.webp"
          alt="Logo oficial de Pastelería Hijitos"
          className="w-full h-full object-contain"
        />
      </div>
    </div>
  );
}

export function OrnamentalDivider({
  variant = 'three-dots',
  className = '',
}: {
  variant?: 'star' | 'three-dots' | 'single-dot';
  className?: string;
}) {
  if (variant === 'star') {
    return (
      <div className={`flex items-center justify-center gap-4 w-full max-w-md ${className}`} aria-hidden="true">
        <span className="h-px flex-1 bg-[#B69A62]" />
        <svg className="w-6 h-6 text-[#782F35] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3z" />
          <circle cx="12" cy="12" r="2" fill="#B69A62" stroke="none" />
        </svg>
        <span className="h-px flex-1 bg-[#B69A62]" />
      </div>
    );
  }

  if (variant === 'single-dot') {
    return (
      <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
        <span className="h-px flex-1 bg-[#B69A62]" />
        <span className="w-2 h-2 rounded-full bg-[#782F35]" />
        <span className="h-px flex-1 bg-[#B69A62]" />
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-[#B69A62]" />
      <span className="w-2 h-2 rounded-full bg-[#782F35]" />
      <span className="w-2 h-2 rounded-full bg-[#B69A62]" />
      <span className="w-2 h-2 rounded-full bg-[#782F35]" />
      <span className="h-px flex-1 bg-[#B69A62]" />
    </div>
  );
}

export function CategoryIcon({ sectionKey }: { sectionKey: CategoryIconKey }) {
  const baseClass = 'w-7 h-7 text-[#782F35] shrink-0';

  switch (sectionKey) {
    case 'combos':
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" stroke="#B69A62" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2" />
        </svg>
      );
    case 'pizzas':
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M12 3L3 20l9-2 9 2L12 3z" />
          <path d="M5.5 16.5c4-1 9-1 13 0" stroke="#B69A62" />
          <circle cx="11" cy="11" r="1.2" fill="currentColor" />
          <circle cx="14" cy="14" r="1.2" fill="currentColor" />
          <circle cx="9.5" cy="14.5" r="1" fill="#B69A62" />
        </svg>
      );
    case 'empanadas':
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M4 15c0-4.5 3.6-8 8-8s8 3.5 8 8c0 1.5-3.6 3-8 3s-8-1.5-8-3z" />
          <path d="M6 15.5c2 1 4 1.5 6 1.5s4-.5 6-1.5" stroke="#B69A62" />
          <path d="M7 11l1.5 1M12 8.5v1.5M17 11l-1.5 1" stroke="#B69A62" />
        </svg>
      );
    case 'hamburguesas':
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M4 11c0-3.5 3.6-6 8-6s8 2.5 8 6H4z" />
          <path d="M3 14h18" stroke="#B69A62" strokeWidth="2" />
          <path d="M4 17h16c0 1.5-1.5 2.5-3 2.5H7c-1.5 0-3-1-3-2.5z" />
        </svg>
      );
    case 'sandwiches':
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M4 10c0-3 3.6-5 8-5s8 2 8 5H4z" />
          <path d="M3 13h18" stroke="#B69A62" strokeWidth="2" />
          <path d="M4 16h16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2z" />
        </svg>
      );
    case 'papas':
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M6 10l1.5 10h9L18 10H6z" />
          <path d="M8 10V5M10.5 10V4M13.5 10V4.5M16 10V6" stroke="#B69A62" strokeWidth="1.5" />
        </svg>
      );
    case 'completos':
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="3" y="9" width="18" height="6" rx="3" />
          <path d="M5 12c2-1 3 1 5 0s3 1 5 0 3 1 4 0" stroke="#B69A62" strokeWidth="1.5" />
        </svg>
      );
    case 'desayunos':
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M5 12c0-4 3-7 7-7s7 3 7 7-3 7-7 7-7-3-7-7z" />
          <circle cx="12" cy="12" r="2.5" stroke="#B69A62" strokeWidth="1.5" />
        </svg>
      );
    case 'postres':
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M7 11c0-2.5 2-4.5 5-4.5s5 2 5 4.5" />
          <path d="M5 11h14l-2 6H7l-2-6z" stroke="#B69A62" />
          <path d="M12 17v3M8 20h8" />
          <circle cx="12" cy="4.5" r="1" fill="currentColor" />
        </svg>
      );
    case 'helados':
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M8 10a4 4 0 0 1 8 0" />
          <path d="M8 10l4 10 4-10H8z" stroke="#B69A62" />
        </svg>
      );
    case 'bebidas':
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M5 10h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-5z" />
          <path d="M16 11h2a2 2 0 0 1 0 4h-2" stroke="#B69A62" />
          <path d="M8 6c0-1 1-1.5 1-2.5M12 6c0-1 1-1.5 1-2.5" stroke="#B69A62" />
        </svg>
      );
    default:
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v8M8 12h8" stroke="#B69A62" />
        </svg>
      );
  }
}
