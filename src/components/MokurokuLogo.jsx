import React from 'react';

export function MokurokuLogo({ size = 'md', showWordmark = true }) {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 40 : 34;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Custom SVG: Open book / stacked pages fused with a tri-accent soundwave line */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Subtle stacked page back-layer */}
        <path
          d="M7 11.5C7 10.1193 8.11929 9 9.5 9H16.5C18.1569 9 19.5 10.3431 19.5 12V30C19.5 28.8954 18.6046 28 17.5 28H9.5C8.11929 28 7 26.8807 7 25.5V11.5Z"
          fill="#1e2329"
          stroke="#40bcf4"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M33 11.5C33 10.1193 31.8807 9 30.5 9H23.5C21.8431 9 20.5 10.3431 20.5 12V30C20.5 28.8954 21.3954 28 22.5 28H30.5C31.8807 28 33 26.8807 33 25.5V11.5Z"
          fill="#1e2329"
          stroke="#ff8000"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Bottom stacked page edge */}
        <path
          d="M9.5 31.5H17.5C18.8 31.5 19.7 32.1 20 33C20.3 32.1 21.2 31.5 22.5 31.5H30.5"
          stroke="#678"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Fused soundwave pulse crossing the open pages */}
        <path
          d="M10.5 19H13.5L15.4 14.2L18 24L20.4 13.5L22.9 22.5L24.8 17.2L26.4 19H29.5"
          stroke="#00e054"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <span className="font-display text-xl sm:text-[22px] font-bold tracking-tight text-white">
          Mokuroku
        </span>
      )}
    </div>
  );
}
