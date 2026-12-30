import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, RotateCcw } from 'lucide-react';
import type { BookSubmission } from '../types/book';
import { BookSpine } from './BookSpine';

interface BookshelfProps {
  books: BookSubmission[];
  pullingBookId: string | null;
  highlightedBookId: string | null;
  winnerBookId: string | null;
  hasActiveFilters: boolean;
  activeFilterSummary: string | null;
  activeRoundLabel: string;
  onSelectBook: (book: BookSubmission) => void;
  onClearFilters: () => void;
}

function getBooksPerShelf(width: number): number {
  if (width < 430) return 5;
  if (width < 640) return 6;
  if (width < 900) return 9;
  if (width < 1180) return 11;
  return 13;
}

export const Bookshelf: React.FC<BookshelfProps> = ({
  books,
  pullingBookId,
  highlightedBookId,
  winnerBookId,
  hasActiveFilters,
  activeFilterSummary,
  activeRoundLabel,
  onSelectBook,
  onClearFilters,
}) => {
  const [booksPerShelf, setBooksPerShelf] = useState<number>(() =>
    typeof window !== 'undefined' ? getBooksPerShelf(window.innerWidth) : 11
  );

  useEffect(() => {
    const handleResize = () => {
      setBooksPerShelf(getBooksPerShelf(window.innerWidth));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const shelves = useMemo(() => {
    const rows: BookSubmission[][] = [];
    for (let i = 0; i < books.length; i += booksPerShelf) {
      rows.push(books.slice(i, i + booksPerShelf));
    }
    // Always render at least 2 cozy wooden shelves when books are displayed
    while (rows.length > 0 && rows.length < 2) {
      rows.push([]);
    }
    return rows;
  }, [books, booksPerShelf]);

  const countLabel = books.length === 1 ? '1 Book' : `${books.length} Books`;

  return (
    <section
      aria-labelledby="submitted-books-heading"
      className="rounded-3xl border border-[#2c4538] bg-[#182921] p-4 sm:p-6 shadow-[0_18px_40px_-20px_rgba(4,10,7,0.7)]"
    >
      {/* Container Header */}
      <div className="mb-4 sm:mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#d7c4a5] shrink-0" aria-hidden="true" />
            <h2
              id="submitted-books-heading"
              className="font-serif text-lg sm:text-xl font-bold tracking-[0.04em] text-[#f4ece0]"
            >
              SUBMITTED BOOKS
            </h2>
          </div>

          {hasActiveFilters && (
            <div className="flex items-center gap-2 text-xs text-[#b5c7bb]">
              <span aria-hidden="true" className="text-[#4a6656]">
                ·
              </span>
              {activeFilterSummary && (
                <span className="max-w-[200px] sm:max-w-[300px] truncate text-[#d7c4a5]">
                  {activeFilterSummary}
                </span>
              )}
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#355243] bg-[#122019] px-3 py-1 text-xs font-medium text-[#e4d5bc] transition-colors hover:bg-[#1f342a] hover:text-[#f8f2e8] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            </div>
          )}
        </div>

        {/* Live count pill */}
        <span className="inline-flex items-center rounded-full border border-[#2f493c] bg-[#121f19] px-3.5 py-1.5 text-xs font-semibold tabular-nums tracking-wide text-[#e4d5bc] whitespace-nowrap shrink-0">
          {countLabel}
        </span>
      </div>

      {/* Bookcase Interior */}
      <div className="rounded-2xl border border-[#23382d] bg-[#121e18]/85 px-2 pt-3 pb-5 sm:px-5 sm:pt-4 sm:pb-6 shadow-[inset_0_8px_24px_rgba(5,12,8,0.55)]">
        {books.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
            <BookOpen className="mb-3 h-9 w-9 text-[#5c7867]" aria-hidden="true" />
            <p className="font-serif text-lg font-semibold text-[#ede3d2]">
              {hasActiveFilters
                ? 'No books match this shelf view'
                : `No books on the ${activeRoundLabel} shelf yet`}
            </p>
            <p className="mt-1.5 max-w-sm text-sm text-[#9eb2a5]">
              {hasActiveFilters
                ? 'Try clearing your search or toggling off one of the format or member filters.'
                : 'New submissions for this month will appear here, or use the arrows above to browse archived months.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#d9cbb3] px-5 py-2.5 text-sm font-semibold text-[#182921] transition-transform hover:bg-[#e5d9c4] active:scale-[0.98] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Show all books
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-6 sm:gap-8">
            {shelves.map((shelfBooks, shelfIdx) => (
              <div key={`shelf-${shelfIdx}`} className="relative">
                {/* Standing books row */}
                <div
                  className={`relative z-10 flex items-end justify-start gap-1.5 sm:gap-2 px-1.5 sm:px-5 ${
                    shelfBooks.length === 0 ? 'min-h-[120px] sm:min-h-[140px]' : 'min-h-[228px] pt-5'
                  }`}
                >
                  {shelfBooks.map((book) => (
                    <BookSpine
                      key={book.id}
                      book={book}
                      isPulling={pullingBookId === book.id}
                      isShuffleHighlighted={highlightedBookId === book.id}
                      isShuffleWinner={winnerBookId === book.id}
                      onSelect={onSelectBook}
                    />
                  ))}
                  {shelfBooks.length === 0 && (
                    <div className="mb-2 flex w-full items-end justify-center pb-1">
                      <span className="text-xs italic tracking-wide text-[#5e7768]/70">
                        Room for more submissions...
                      </span>
                    </div>
                  )}
                </div>

                {/* 3D Warm Wooden Shelf Bar */}
                <div className="relative z-0 -mt-[2px]">
                  {/* Top shelf ledge */}
                  <div className="wood-shelf-top mx-0.5 h-[7px] rounded-t-[4px]" />
                  {/* Front wooden plank face with drop shadow */}
                  <div className="wood-shelf-front h-[16px] sm:h-[18px] w-full rounded-[4px]" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
