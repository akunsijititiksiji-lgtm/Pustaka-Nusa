import { useState } from 'react';

interface AppLogoMarkProps {
  size?: 'sm' | 'md' | 'lg';
}

export function AppLogoMark({ size = 'md' }: AppLogoMarkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-8 h-8 rounded-lg'
      : size === 'lg'
        ? 'w-12 h-12 rounded-xl'
        : 'w-9 h-9 rounded-lg';

  if (imgFailed) {
    return (
      <div
        className={`${dims} shrink-0 bg-[#0F2F33] border border-teal-800/30 flex items-center justify-center`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="w-5 h-5"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M5 10.5C9.5 10.5 13.5 12 16 14.5C18.5 12 22.5 10.5 27 10.5V23.5C22.5 23.5 18.5 24.8 16 27C13.5 24.8 9.5 23.5 5 23.5V10.5Z"
            stroke="#E7CFA0"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M16 14.5V6.5M16 6.5C13.8 8.7 13.8 11.5 16 13.5C18.2 11.5 18.2 8.7 16 6.5Z"
            stroke="#5EEAD4"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <img
      src="/src/assets/images/pustaka_nusa_icon_1796512785750.jpg"
      alt="Ikon Pustaka Nusa Digitalisasi Anak Penghayat"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${dims} shrink-0 object-cover border border-slate-200`}
    />
  );
}
