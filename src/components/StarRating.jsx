import React, { useState } from 'react';
import { Star } from 'lucide-react';

export function StarDisplay({ rating = 0, size = 14 }) {
  const value = Number(rating) || 0;
  if (value <= 0) return null;

  return (
    <div className="inline-flex items-center gap-0.5" title={`${value.toFixed(1)} / 5 stars`}>
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const diff = value - (starIndex - 1);
        const fillPercent = diff >= 1 ? 100 : diff >= 0.5 ? 50 : 0;
        return (
          <span key={starIndex} className="relative inline-block" style={{ width: size, height: size }}>
            <Star
              size={size}
              className="text-[#3d4754]"
              strokeWidth={1.75}
              fill="currentColor"
            />
            {fillPercent > 0 && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fillPercent}%` }}
              >
                <Star
                  size={size}
                  className="text-[#00e054]"
                  strokeWidth={1.75}
                  fill="currentColor"
                />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

export function StarRatingInput({ value = 0, onChange, disabled = false, size = 24 }) {
  const [hoverValue, setHoverValue] = useState(null);
  const activeValue = hoverValue !== null ? hoverValue : Number(value) || 0;

  const handleMouseMove = (e, starIndex) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeftHalf = e.clientX - rect.left < rect.width / 2;
    setHoverValue(starIndex - (isLeftHalf ? 0.5 : 0));
  };

  const handleClick = (e, starIndex) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeftHalf = e.clientX - rect.left < rect.width / 2;
    const next = starIndex - (isLeftHalf ? 0.5 : 0);
    onChange(next === Number(value) ? 0 : next);
  };

  return (
    <div className="inline-flex items-center gap-2">
      <div
        className="inline-flex items-center gap-1"
        onMouseLeave={() => setHoverValue(null)}
        role="group"
        aria-label="Star rating"
      >
        {[1, 2, 3, 4, 5].map((starIndex) => {
          const diff = activeValue - (starIndex - 1);
          const fillPercent = diff >= 1 ? 100 : diff >= 0.5 ? 50 : 0;

          return (
            <button
              key={starIndex}
              type="button"
              disabled={disabled}
              onMouseMove={(e) => handleMouseMove(e, starIndex)}
              onClick={(e) => handleClick(e, starIndex)}
              className="relative p-0.5 transition-transform hover:scale-110 focus:outline-none disabled:opacity-50 cursor-pointer"
              aria-label={`Rate ${starIndex} stars`}
            >
              <span className="relative block" style={{ width: size, height: size }}>
                <Star
                  size={size}
                  className="text-[#2c3440]"
                  strokeWidth={1.6}
                  fill="currentColor"
                />
                {fillPercent > 0 && (
                  <span
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: `${fillPercent}%` }}
                  >
                    <Star
                      size={size}
                      className={hoverValue !== null ? 'text-[#40bcf4]' : 'text-[#00e054]'}
                      strokeWidth={1.6}
                      fill="currentColor"
                    />
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <span className="text-xs font-mono text-[#9ab] min-w-[3.2rem]">
        {activeValue > 0 ? `${activeValue.toFixed(1)} / 5` : 'Unrated'}
      </span>

      {Number(value) > 0 && !disabled && (
        <button
          type="button"
          onClick={() => onChange(0)}
          className="text-[11px] text-[#678] hover:text-white transition-colors cursor-pointer"
        >
          Clear
        </button>
      )}
    </div>
  );
}
