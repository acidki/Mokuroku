import React, { useEffect, useState } from 'react';
import { BookOpen, Headphones } from 'lucide-react';
import { extractDirectImageUrl } from '../lib/supabase';

const PALETTES = [
  ['#1f2937', '#0f172a', '#00e054'],
  ['#262033', '#14181c', '#40bcf4'],
  ['#2e211b', '#14181c', '#ff8000'],
  ['#1b2b28', '#14181c', '#00e054'],
  ['#1e2736', '#11161c', '#40bcf4'],
  ['#2c242b', '#14181c', '#ff8000'],
];

function pickPalette(seedText = '') {
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  return PALETTES[hash % PALETTES.length];
}

export function CoverArt({ item, className = '', showTypeFallbackBadge = true }) {
  const resolvedCoverUrl = extractDirectImageUrl(item?.cover_url || '');
  const [status, setStatus] = useState(resolvedCoverUrl ? 'loading' : 'error');

  useEffect(() => {
    setStatus(resolvedCoverUrl ? 'loading' : 'error');
  }, [resolvedCoverUrl]);

  const [bgTop, bgBottom, accent] = pickPalette(item?.title || item?.id || 'mokuroku');
  const isPodcast = item?.type === 'podcast';

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#1e2329] select-none ${className}`}
    >
      {/* Loading shimmer while remote cover fetches */}
      {status === 'loading' && (
        <div className="absolute inset-0 cover-shimmer z-10" aria-hidden="true" />
      )}

      {/* Real cover image */}
      {resolvedCoverUrl && status !== 'error' && (
        <img
          src={resolvedCoverUrl}
          alt={item.title}
          loading="lazy"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Clean styled CSS fallback when no cover_url or image fails */}
      {status === 'error' && (
        <div
          className="absolute inset-0 flex flex-col justify-between p-3.5 text-left"
          style={{
            background: `radial-gradient(circle at 85% 15%, ${accent}26, transparent 55%), linear-gradient(155deg, ${bgTop} 0%, ${bgBottom} 100%)`,
          }}
        >
          {/* Top badge & decorative waveform or spine rule */}
          <div className="flex items-center justify-between gap-2">
            {showTypeFallbackBadge ? (
              <span
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider border"
                style={{
                  color: accent,
                  borderColor: `${accent}44`,
                  backgroundColor: `${accent}14`,
                }}
              >
                {isPodcast ? (
                  <>
                    <Headphones className="w-2.5 h-2.5" />
                    Podcast
                  </>
                ) : (
                  <>
                    <BookOpen className="w-2.5 h-2.5" />
                    Book
                  </>
                )}
              </span>
            ) : (
              <span />
            )}

            {isPodcast && (
              <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
                <span className="w-0.5 h-1.5 rounded-full opacity-75" style={{ backgroundColor: accent }} />
                <span className="w-0.5 h-3 rounded-full" style={{ backgroundColor: accent }} />
                <span className="w-0.5 h-2 rounded-full opacity-85" style={{ backgroundColor: accent }} />
                <span className="w-0.5 h-3.5 rounded-full" style={{ backgroundColor: accent }} />
                <span className="w-0.5 h-1.5 rounded-full opacity-70" style={{ backgroundColor: accent }} />
              </div>
            )}
          </div>

          {/* Center/Bottom editorial typography */}
          <div className="my-auto py-1">
            <p
              className={`font-display font-bold leading-tight text-white line-clamp-3 ${
                isPodcast ? 'text-sm sm:text-base' : 'text-sm'
              }`}
            >
              {item?.title}
            </p>
            <p className="mt-1 text-[11px] text-[#9ab] truncate">{item?.creator}</p>
          </div>

          {/* Subtle footer metadata */}
          <div className="flex items-center justify-between text-[10px] text-[#678] border-t border-white/10 pt-1.5">
            <span className="truncate">{item?.category || (isPodcast ? 'Audio' : 'Edition')}</span>
            {item?.year && <span className="shrink-0 font-mono">{item.year}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
