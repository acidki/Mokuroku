import React from 'react';
import { BookOpen, Headphones, Quote } from 'lucide-react';
import { MokurokuLogo } from './MokurokuLogo';

export function AboutSection({ onNavigate }) {
  return (
    <footer
      id="about-creator"
      className="mt-16 border-t border-white/10 bg-[#111519] py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        {/* Creator / About Card */}
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#1e2329] p-6 sm:p-8">
          <div
            className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full bg-[#ff8000]/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#ff8000]">
                <Quote className="h-3.5 w-3.5" />
                Creator / About Mokuroku
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Built by Sudipto Chakraborty Suvo
              </h2>

              <p className="font-editorial text-base sm:text-lg italic leading-relaxed text-[#d7dfe7]">
                &ldquo;I always faced difficulty remembering the books I&apos;ve read and wanted an app that could keep track of them for me. Since there wasn&apos;t any website or app available to my knowledge that fit what I needed, I built Mokuroku.&rdquo;
              </p>
            </div>

            <div className="flex flex-wrap gap-2 md:flex-col md:items-end shrink-0">
              <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-xs text-[#9ab]">
                <BookOpen className="h-3.5 w-3.5 text-[#00e054]" />
                <span>Books via Open Library</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#14181c] px-3 py-2 text-xs text-[#9ab]">
                <Headphones className="h-3.5 w-3.5 text-[#40bcf4]" />
                <span>Podcasts &amp; YouTube Shows</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer Row */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-6 sm:flex-row text-xs text-[#678]">
          <MokurokuLogo size="sm" />
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Discover
            </button>
            <button
              type="button"
              onClick={() => onNavigate('diary')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Diary
            </button>
            <button
              type="button"
              onClick={() => onNavigate('lists')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Lists
            </button>
            <button
              type="button"
              onClick={() => onNavigate('queue')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Queue
            </button>
          </div>
          <p>Mokuroku · Catalog your Books &amp; Podcasts</p>
        </div>
      </div>
    </footer>
  );
}
