import React from 'react';
import { Headphones, Tablet } from 'lucide-react';
import type { BookSubmission, SpineTone } from '../types/book';

interface BookSpineProps {
  book: BookSubmission;
  isPulling: boolean;
  isShuffleHighlighted: boolean;
  isShuffleWinner: boolean;
  onSelect: (book: BookSubmission) => void;
}

const SPINE_STYLES: Record<
  SpineTone,
  {
    bg: string;
    text: string;
    mutedText: string;
    band: string;
    edge: string;
    iconBg: string;
  }
> = {
  forest: {
    bg: 'bg-gradient-to-r from-[#2c5440] via-[#224332] to-[#193225]',
    text: 'text-[#f4ecdf]',
    mutedText: 'text-[#d9cbb5]/75',
    band: 'bg-[#d9c4a1]/25',
    edge: 'border-[#38664f]/50',
    iconBg: 'bg-[#12241b]/45 text-[#e9dcc6]',
  },
  terracotta: {
    bg: 'bg-gradient-to-r from-[#a15440] via-[#8c4534] to-[#6e3426]',
    text: 'text-[#faf2e6]',
    mutedText: 'text-[#f2dcc0]/80',
    band: 'bg-[#f5dfc1]/25',
    edge: 'border-[#b96751]/45',
    iconBg: 'bg-[#4f2419]/45 text-[#f8e7d0]',
  },
  cream: {
    bg: 'bg-gradient-to-r from-[#e5d8c2] via-[#d7c6aa] to-[#bea989]',
    text: 'text-[#241b15]',
    mutedText: 'text-[#4c3a2d]/75',
    band: 'bg-[#4a372a]/20',
    edge: 'border-[#f0e5d2]/60',
    iconBg: 'bg-[#4a372a]/14 text-[#2c2119]',
  },
  sage: {
    bg: 'bg-gradient-to-r from-[#61826b] via-[#4f6e58] to-[#3c5745]',
    text: 'text-[#f6efe2]',
    mutedText: 'text-[#e3dac9]/80',
    band: 'bg-[#efe4cf]/25',
    edge: 'border-[#779a82]/45',
    iconBg: 'bg-[#263b2d]/45 text-[#f1e8d8]',
  },
  espresso: {
    bg: 'bg-gradient-to-r from-[#573f32] via-[#442f24] to-[#312119]',
    text: 'text-[#f2e7d6]',
    mutedText: 'text-[#d4bfa3]/75',
    band: 'bg-[#d9be97]/25',
    edge: 'border-[#6d5142]/45',
    iconBg: 'bg-[#221610]/55 text-[#e8d5b8]',
  },
};

export const BookSpine: React.FC<BookSpineProps> = ({
  book,
  isPulling,
  isShuffleHighlighted,
  isShuffleWinner,
  onSelect,
}) => {
  const style = SPINE_STYLES[book.spineTone];

  const widthClass =
    book.widthVariant === 'wide'
      ? 'w-[52px] sm:w-[62px]'
      : book.widthVariant === 'narrow'
        ? 'w-[45px] sm:w-[52px]'
        : 'w-[48px] sm:w-[56px]';

  // Subtle deterministic height variation while staying comfortable to tap
  const heightPx = 186 + book.heightOffset;

  return (
    <button
      type="button"
      onClick={() => onSelect(book)}
      data-pulling={isPulling ? 'true' : 'false'}
      data-highlighted={isShuffleHighlighted ? 'true' : 'false'}
      data-winner={isShuffleWinner ? 'true' : 'false'}
      style={{ height: `${heightPx}px` }}
      aria-label={`${book.title} by ${book.author}. Tap to open.`}
      title={`${book.title} — ${book.author}`}
      className={`book-spine group relative flex ${widthClass} shrink-0 flex-col items-center justify-between overflow-hidden rounded-t-[5px] rounded-b-[2px] border-t border-l ${style.bg} ${style.edge} px-1 py-2.5 text-center shadow-[inset_-4px_0_8px_rgba(0,0,0,0.28),inset_2px_0_4px_rgba(255,255,255,0.12),2px_0_6px_rgba(0,0,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4d5bc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14221b] cursor-pointer select-none`}
    >
      {/* Decorative top spine rib bands */}
      <div className="flex w-full flex-col items-center gap-1.5 shrink-0">
        <div className={`h-[2px] w-[78%] rounded-full ${style.band}`} />

        {/* Audiobook & KU micro-icons near top of spine */}
        {(book.hasAudiobook || book.isKU) && (
          <div className="flex flex-col items-center gap-1 pt-0.5">
            {book.hasAudiobook && (
              <span
                className={`flex h-[18px] w-[18px] items-center justify-center rounded-full ${style.iconBg}`}
                title="Audiobook Available"
              >
                <Headphones className="h-2.5 w-2.5" strokeWidth={2.2} aria-hidden="true" />
              </span>
            )}
            {book.isKU && (
              <span
                className={`flex h-[18px] w-[18px] items-center justify-center rounded-full ${style.iconBg}`}
                title="Confirmed on Kindle Unlimited (KU)"
              >
                <Tablet className="h-2.5 w-2.5" strokeWidth={2.2} aria-hidden="true" />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Vertical book title */}
      <div className="my-2 flex w-full flex-1 min-h-0 items-center justify-center overflow-hidden">
        <span
          className={`spine-title max-h-full overflow-hidden text-ellipsis whitespace-nowrap font-serif text-[13px] sm:text-[14px] font-semibold tracking-[0.02em] leading-none ${style.text}`}
        >
          {book.title}
        </span>
      </div>

      {/* Decorative bottom spine bands */}
      <div className="flex w-full flex-col items-center gap-1 shrink-0">
        <div className={`h-[1.5px] w-[62%] rounded-full ${style.band}`} />
        <div className={`h-[2px] w-[78%] rounded-full ${style.band}`} />
      </div>
    </button>
  );
};
