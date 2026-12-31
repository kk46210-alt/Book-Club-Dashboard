import React from 'react';

interface BookOpeningSplashProps {
  isDataReady: boolean;
  isExiting: boolean;
}

export const BookOpeningSplash: React.FC<BookOpeningSplashProps> = ({
  isDataReady,
  isExiting,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Opening Book Submissions and refreshing shelf from Google Sheets"
      className={`fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#121f19] px-6 transition-all duration-400 ease-out ${
        isExiting ? 'pointer-events-none opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(ellipse 70% 50% at 50% 42%, rgba(56, 94, 72, 0.34), transparent 72%), radial-gradient(ellipse 45% 35% at 50% 52%, rgba(142, 72, 54, 0.16), transparent 70%)',
      }}
    >
      {/* Centered 3D Book-Pick & Unfold Stage */}
      <div className="relative flex h-[210px] w-[280px] sm:w-[320px] items-center justify-center">
        {/* PHASE 1: Miniature Cozy Bookshelf + Picked Book */}
        <div className="absolute inset-x-0 bottom-5 flex flex-col items-center">
          <div className="flex items-end justify-center gap-2 px-4">
            {/* Left neighbor 1 (Forest) */}
            <div className="splash-shelf-recede h-[112px] w-[28px] rounded-t-[4px] border-t border-l border-[#38664f]/50 bg-gradient-to-r from-[#2c5440] to-[#193225] shadow-md flex flex-col justify-between items-center py-2">
              <span className="h-[2px] w-4 rounded-full bg-[#d9c4a1]/30" />
              <span className="h-[2px] w-4 rounded-full bg-[#d9c4a1]/30" />
            </div>

            {/* Left neighbor 2 (Sage) */}
            <div className="splash-shelf-recede h-[126px] w-[30px] rounded-t-[4px] border-t border-l border-[#779a82]/45 bg-gradient-to-r from-[#61826b] to-[#3c5745] shadow-md flex flex-col justify-between items-center py-2">
              <span className="h-[2px] w-4 rounded-full bg-[#efe4cf]/30" />
              <span className="h-[2px] w-4 rounded-full bg-[#efe4cf]/30" />
            </div>

            {/* CENTER PICKED BOOK (Terracotta hardcover lifting off the shelf) */}
            <div className="splash-book-pick relative z-10 h-[136px] w-[34px] rounded-t-[5px] border-t border-l border-[#c97862]/60 bg-gradient-to-r from-[#a95a45] via-[#8c4534] to-[#6d3426] shadow-[0_14px_26px_rgba(0,0,0,0.6),0_0_24px_rgba(235,198,142,0.28)] flex flex-col justify-between items-center py-2.5">
              <span className="h-[2px] w-5 rounded-full bg-[#f5dfc1]/55" />
              <span className="font-serif text-[11px] text-[#f8e7d0]/85" aria-hidden="true">
                ✦
              </span>
              <span className="h-[2px] w-5 rounded-full bg-[#f5dfc1]/55" />
            </div>

            {/* Right neighbor 1 (Cream) */}
            <div className="splash-shelf-recede h-[118px] w-[28px] rounded-t-[4px] border-t border-l border-[#f0e5d2]/60 bg-gradient-to-r from-[#e5d8c2] to-[#bea989] shadow-md flex flex-col justify-between items-center py-2">
              <span className="h-[2px] w-4 rounded-full bg-[#4a372a]/25" />
              <span className="h-[2px] w-4 rounded-full bg-[#4a372a]/25" />
            </div>

            {/* Right neighbor 2 (Espresso) */}
            <div className="splash-shelf-recede h-[128px] w-[30px] rounded-t-[4px] border-t border-l border-[#6d5142]/50 bg-gradient-to-r from-[#573f32] to-[#312119] shadow-md flex flex-col justify-between items-center py-2">
              <span className="h-[2px] w-4 rounded-full bg-[#d9be97]/30" />
              <span className="h-[2px] w-4 rounded-full bg-[#d9be97]/30" />
            </div>
          </div>

          {/* 3D Wooden Shelf Plank */}
          <div className="splash-shelf-recede w-[230px] sm:w-[260px] -mt-[1px]">
            <div className="wood-shelf-top mx-0.5 h-[6px] rounded-t-[3px]" />
            <div className="wood-shelf-front h-[13px] w-full rounded-[3px]" />
          </div>
        </div>

        {/* PHASE 2: Unfolding Open Book Spread */}
        <div
          className="splash-open-stage absolute inset-0 flex items-center justify-center"
          style={{ perspective: '1100px' }}
        >
          <div
            className="relative flex h-[142px] w-[224px] sm:h-[154px] sm:w-[248px] items-stretch"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Left Cover + Parchment Page */}
            <div className="splash-page-left relative flex-1 rounded-l-[10px] border-y-4 border-l-4 border-[#8c4534] bg-gradient-to-r from-[#ece0cc] via-[#f4ece0] to-[#e9dcc6] p-3.5 shadow-[inset_-10px_0_14px_rgba(94,71,52,0.16),0_18px_32px_rgba(4,10,7,0.65)]">
              <div className="space-y-2.5 pt-1">
                <div className="h-2 w-3/4 rounded-full bg-[#7c6550]/35" />
                <div className="h-1.5 w-full rounded-full bg-[#9a846e]/25" />
                <div className="h-1.5 w-5/6 rounded-full bg-[#9a846e]/25" />
                <div className="h-1.5 w-2/3 rounded-full bg-[#9a846e]/25" />
                <div className="pt-2 flex gap-1.5">
                  <div className="h-3 w-10 rounded-full bg-[#244634]/25" />
                  <div className="h-3 w-8 rounded-full bg-[#8c4534]/25" />
                </div>
              </div>
            </div>

            {/* Center Spine Crease */}
            <div className="w-[3px] shrink-0 bg-gradient-to-b from-[#6e3426] via-[#4c241a] to-[#6e3426] shadow-inner" />

            {/* Right Cover + Parchment Page */}
            <div className="splash-page-right relative flex-1 rounded-r-[10px] border-y-4 border-r-4 border-[#8c4534] bg-gradient-to-l from-[#ece0cc] via-[#f4ece0] to-[#e9dcc6] p-3.5 shadow-[inset_10px_0_14px_rgba(94,71,52,0.16),0_18px_32px_rgba(4,10,7,0.65)]">
              {/* Terracotta bookmark ribbon */}
              <div
                aria-hidden="true"
                className="absolute -top-1 right-4 h-7 w-2.5 rounded-b-[2px] bg-[#8c4534] shadow-xs"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)' }}
              />
              <div className="space-y-2.5 pt-2">
                <div className="h-1.5 w-5/6 rounded-full bg-[#9a846e]/28" />
                <div className="h-1.5 w-full rounded-full bg-[#9a846e]/25" />
                <div className="h-1.5 w-4/5 rounded-full bg-[#9a846e]/25" />
                <div className="h-1.5 w-full rounded-full bg-[#9a846e]/25" />
                <div className="h-1.5 w-2/3 rounded-full bg-[#9a846e]/25" />
              </div>
            </div>

            {/* Turning Parchment Page Leaves while syncing */}
            <div
              aria-hidden="true"
              className="splash-leaf-flip pointer-events-none absolute top-[4px] bottom-[4px] left-1/2 w-[calc(50%-5px)] rounded-r-[6px] border-r border-[#d5c3a7] bg-gradient-to-l from-[#efe4d2] via-[#f7f0e4] to-[#e6d7be] shadow-md"
            />
            <div
              aria-hidden="true"
              className="splash-leaf-flip-delayed pointer-events-none absolute top-[4px] bottom-[4px] left-1/2 w-[calc(50%-5px)] rounded-r-[6px] border-r border-[#d5c3a7] bg-gradient-to-l from-[#f3eadb] via-[#faf4ea] to-[#e9dcc4] shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Title & Live Sync Caption */}
      <div className="mt-2 text-center">
        <p className="font-serif text-2xl sm:text-[26px] font-bold tracking-[0.06em] text-[#f5ede0]">
          BOOK SUBMISSIONS
        </p>
        <p className="mt-2 text-xs sm:text-[13px] font-medium tracking-[0.04em] text-[#a9bfb1]">
          {isDataReady ? 'Shelf ready' : 'Refreshing shelf from Google Sheets...'}
        </p>
      </div>
    </div>
  );
};
