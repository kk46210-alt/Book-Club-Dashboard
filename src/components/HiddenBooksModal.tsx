import React, { useEffect } from 'react';
import { BookOpen, Eye, EyeOff, RotateCcw, X } from 'lucide-react';
import type { BookSubmission } from '../types/book';

interface HiddenBooksModalProps {
  isOpen: boolean;
  hiddenBooks: BookSubmission[];
  onClose: () => void;
  onRestoreBook: (bookId: string) => void;
  onRestoreAll: () => void;
  onInspectBook: (book: BookSubmission) => void;
}

export const HiddenBooksModal: React.FC<HiddenBooksModalProps> = ({
  isOpen,
  hiddenBooks,
  onClose,
  onRestoreBook,
  onRestoreAll,
  onInspectBook,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09110d]/80 p-4 backdrop-blur-sm animate-backdrop-in"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="hidden-books-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[85dvh] flex flex-col rounded-3xl border border-[#324f40] bg-[#182921] shadow-[0_28px_60px_-14px_rgba(0,0,0,0.8)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#294034] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <EyeOff className="h-5 w-5 text-[#d7c4a5]" aria-hidden="true" />
            <div>
              <h2
                id="hidden-books-title"
                className="font-serif text-xl font-bold tracking-[0.02em] text-[#f5ede0]"
              >
                Hidden Books
              </h2>
              <p className="text-xs text-[#9cb1a4]">
                Excluded from the main shelf and Shuffle pool
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close hidden books panel"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#2f493c] bg-[#122019] text-[#cad7ce] transition-colors hover:bg-[#22392d] hover:text-[#f5ede0] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {hiddenBooks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <BookOpen className="mb-3 h-9 w-9 text-[#5c7867]" aria-hidden="true" />
              <p className="font-serif text-lg font-semibold text-[#ede3d2]">
                No hidden books right now
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#9ab0a2]">
                Open any book on the shelf and select &ldquo;Hide from Shelf&rdquo; to set it aside
                and keep it out of Shuffle.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {hiddenBooks.map((book) => (
                <li
                  key={book.id}
                  className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#2b4337] bg-[#121f19] p-4"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onInspectBook(book);
                    }}
                    className="min-w-0 flex-1 text-left group cursor-pointer focus-visible:outline-none"
                  >
                    <p className="truncate font-serif text-base font-bold text-[#f4ece0] group-hover:text-[#e3cfa9] transition-colors">
                      {book.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#9fb4a7]">
                      by {book.author} · {book.discordDisplay} · {book.roundLabel}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRestoreBook(book.id)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#d9cbb3] px-4 py-2 text-xs font-semibold text-[#16251d] transition-colors hover:bg-[#e7dac5] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Restore to Shelf</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {hiddenBooks.length > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-[#294034] bg-[#14231c] px-5 py-3.5 sm:px-6">
            <span className="text-xs text-[#9cb1a4] tabular-nums">
              {hiddenBooks.length} hidden books
            </span>
            <button
              type="button"
              onClick={onRestoreAll}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#3a5a49] bg-[#1c3127] px-4 py-1.5 text-xs font-semibold text-[#efe5d5] transition-colors hover:bg-[#254033] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restore All</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
