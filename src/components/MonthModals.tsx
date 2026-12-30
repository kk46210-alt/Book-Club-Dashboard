import React, { useEffect, useState } from 'react';
import { CalendarPlus, Trash2, X } from 'lucide-react';

interface StartMonthModalProps {
  isOpen: boolean;
  suggestedName: string;
  currentMonthLabel: string;
  onClose: () => void;
  onConfirm: (monthName: string) => void;
}

export const StartMonthModal: React.FC<StartMonthModalProps> = ({
  isOpen,
  suggestedName,
  currentMonthLabel,
  onClose,
  onConfirm,
}) => {
  const [monthName, setMonthName] = useState(suggestedName);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMonthName(suggestedName);
      setError(null);
    }
  }, [isOpen, suggestedName]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = monthName.trim();
    if (!trimmed) {
      setError('Please enter a name for the new month.');
      return;
    }
    onConfirm(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09110d]/80 p-4 backdrop-blur-sm animate-backdrop-in"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="start-month-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-[#324f40] bg-[#182921] p-6 shadow-[0_28px_60px_-14px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CalendarPlus className="h-5 w-5 text-[#d7c4a5]" aria-hidden="true" />
            <h2
              id="start-month-title"
              className="font-serif text-xl font-bold text-[#f5ede0]"
            >
              Start New Month
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#a6baa9] hover:bg-[#233b2f] hover:text-[#f4ece0] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[#a8bdb0]">
          Create a fresh shelf for your next reading round.{' '}
          <span className="text-[#e2d3ba]">{currentMonthLabel}</span> will stay safely archived and
          accessible anytime using the ← / → arrows.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="new-month-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#b8cabf]"
            >
              Month Name
            </label>
            <input
              id="new-month-name"
              type="text"
              autoFocus
              value={monthName}
              onChange={(e) => {
                setMonthName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. January 2027"
              className="h-11 w-full rounded-xl border border-[#324f40] bg-[#121f19] px-4 text-sm text-[#f4ece0] placeholder:text-[#789182] focus:border-[#5f8872] focus:outline-none"
            />
            {error && <p className="mt-1.5 text-xs text-[#e3937e]">{error}</p>}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#314c3e] bg-[#14231c] px-5 py-2 text-sm font-medium text-[#d4e0d8] transition-colors hover:bg-[#1e3328] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#d9cbb3] px-5 py-2 text-sm font-semibold text-[#16251d] transition-colors hover:bg-[#e7dac5] cursor-pointer"
            >
              Start Month
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface DeleteMonthModalProps {
  isOpen: boolean;
  monthLabel: string;
  bookCount: number;
  onClose: () => void;
  onConfirmDelete: () => void;
}

export const DeleteMonthModal: React.FC<DeleteMonthModalProps> = ({
  isOpen,
  monthLabel,
  bookCount,
  onClose,
  onConfirmDelete,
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09110d]/82 p-4 backdrop-blur-sm animate-backdrop-in"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-month-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-[#5c3930] bg-[#182921] p-6 shadow-[0_28px_60px_-14px_rgba(0,0,0,0.85)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#8e4836]/25 text-[#e69f8b]">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2
              id="delete-month-title"
              className="font-serif text-xl font-bold text-[#f5ede0]"
            >
              Delete Month?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close confirmation"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#a6baa9] hover:bg-[#233b2f] hover:text-[#f4ece0] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#b4c6ba]">
          Permanently remove{' '}
          <strong className="font-semibold text-[#f5ede0]">{monthLabel}</strong>
          {bookCount > 0
            ? ` and its ${bookCount} ${bookCount === 1 ? 'book' : 'books'}`
            : ''}{' '}
          from your bookshelf? This cannot be undone in this browser.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#314c3e] bg-[#14231c] px-5 py-2 text-sm font-medium text-[#d4e0d8] transition-colors hover:bg-[#1e3328] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirmDelete}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#9c4632] px-5 py-2 text-sm font-semibold text-[#faf2e6] transition-colors hover:bg-[#b0503a] cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete Month</span>
          </button>
        </div>
      </div>
    </div>
  );
};
