import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  Pencil,
  Tablet,
  User,
  X,
} from 'lucide-react';
import type { BookEditOverride, BookSubmission, SpineTone } from '../types/book';

export interface SaveEditResult {
  status: 'saved-local' | 'saved-synced' | 'saved-sync-failed';
  message: string;
}

interface OpenBookModalProps {
  book: BookSubmission | null;
  isHidden: boolean;
  onClose: () => void;
  onSelectTrope: (trope: string) => void;
  onToggleHide: (book: BookSubmission) => void;
  onSaveEdit: (book: BookSubmission, edit: BookEditOverride) => Promise<SaveEditResult>;
}

const COVER_FRAME_STYLES: Record<SpineTone, string> = {
  forest: 'bg-[#213e2f] border-[#38614b]',
  terracotta: 'bg-[#7b3d2d] border-[#a55c47]',
  cream: 'bg-[#5c4a3a] border-[#826a54]',
  sage: 'bg-[#3d5745] border-[#5f826a]',
  espresso: 'bg-[#3b2920] border-[#614638]',
};

interface EditFormState {
  title: string;
  author: string;
  discordUsername: string;
  pageCount: string;
  stopChapter: string;
  goodreadsLink: string;
  ku: string;
  audiobook: string;
  tropes: string;
  description: string;
}

function buildInitialForm(book: BookSubmission): EditFormState {
  return {
    title: book.title,
    author: book.author,
    discordUsername: book.discordDisplay,
    pageCount: book.pageCountRaw,
    stopChapter: book.stopChapter,
    goodreadsLink: book.goodreadsLink,
    ku: book.isKU ? 'Yes' : 'No',
    audiobook:
      book.audiobookLabel === 'Yes' || book.audiobookLabel === 'No'
        ? book.audiobookLabel
        : 'Unsure',
    tropes: book.tropes.join(', '),
    description: book.description,
  };
}

export const OpenBookModal: React.FC<OpenBookModalProps> = ({
  book,
  isHidden,
  onClose,
  onSelectTrope,
  onToggleHide,
  onSaveEdit,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState<SaveEditResult | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<EditFormState>({
    title: '',
    author: '',
    discordUsername: '',
    pageCount: '',
    stopChapter: '',
    goodreadsLink: '',
    ku: 'No',
    audiobook: 'Unsure',
    tropes: '',
    description: '',
  });

  // Reset edit mode and banner whenever a different book is opened
  useEffect(() => {
    setIsEditing(false);
    setIsSaving(false);
    setSaveBanner(null);
    setFormError(null);
    if (book) {
      setForm(buildInitialForm(book));
    }
  }, [book?.id]);

  // Keep form synced if book updates externally
  useEffect(() => {
    if (book && !isEditing) {
      setForm(buildInitialForm(book));
    }
  }, [book, isEditing]);

  // Auto-dismiss success banners only; keep red sync-error banners visible until dismissed
  useEffect(() => {
    if (!saveBanner || saveBanner.status === 'saved-sync-failed') return;
    const timer = window.setTimeout(() => setSaveBanner(null), 4000);
    return () => window.clearTimeout(timer);
  }, [saveBanner]);

  useEffect(() => {
    if (!book) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isEditing && !isSaving) {
          setIsEditing(false);
          setFormError(null);
          setForm(buildInitialForm(book));
        } else if (!isSaving) {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [book, isEditing, isSaving, onClose]);

  if (!book) return null;

  const coverFrameClass = COVER_FRAME_STYLES[book.spineTone];
  const paragraphs = book.description
    ? book.description
        .split(/\r?\n/)
        .map((p) => p.trim())
        .filter((p) => p.length > 0)
    : [];

  const handleStartEdit = () => {
    setForm(buildInitialForm(book));
    setFormError(null);
    setSaveBanner(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    if (isSaving) return;
    setForm(buildInitialForm(book));
    setFormError(null);
    setIsEditing(false);
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Book Title is required.');
      return;
    }

    setFormError(null);
    setIsSaving(true);

    try {
      const override: BookEditOverride = {
        title: form.title.trim(),
        author: form.author.trim(),
        discordUsername: form.discordUsername.trim(),
        pageCount: form.pageCount.trim(),
        stopChapter: form.stopChapter.trim(),
        goodreadsLink: form.goodreadsLink.trim(),
        ku: form.ku,
        audiobook: form.audiobook,
        tropes: form.tropes.trim(),
        description: form.description.trim(),
        updatedAt: new Date().toISOString(),
      };

      const result = await onSaveEdit(book, override);
      setIsEditing(false);
      setSaveBanner(result);
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-[#cbb79b] bg-[#faf4ea] px-3 py-2 text-sm text-[#221a14] placeholder:text-[#8f7b66] focus:border-[#244634] focus:bg-white focus:outline-none';
  const labelClass =
    'mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6d5845]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09110d]/82 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-6 backdrop-blur-sm animate-backdrop-in"
      onClick={() => {
        if (!isSaving) onClose();
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="open-book-title"
        onClick={(e) => e.stopPropagation()}
        className={`animate-book-unfold relative w-full max-w-[940px] max-h-[92dvh] rounded-2xl sm:rounded-[22px] border-2 p-2 sm:p-3 shadow-[0_32px_70px_-12px_rgba(0,0,0,0.85)] ${coverFrameClass}`}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          aria-label="Close book"
          className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-[#c9b79c] bg-[#f4ece0]/95 text-[#382a20] shadow-md transition-colors hover:bg-[#e7dac5] hover:text-[#1b140f] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244634] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {isEditing ? (
          <form
            onSubmit={handleSubmitEdit}
            className="relative grid max-h-[calc(92dvh-20px)] sm:max-h-[calc(92dvh-28px)] grid-cols-1 md:grid-cols-2 overflow-y-auto md:overflow-hidden rounded-xl sm:rounded-2xl bg-[#f4ece0] text-[#231b15] shadow-[inset_0_0_0_1px_rgba(120,96,72,0.22)]"
          >
            {/* Desktop Center Spine Gutter */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute inset-y-0 left-1/2 z-10 w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#5e4734]/20 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute inset-y-0 left-1/2 z-10 w-[1px] -translate-x-1/2 bg-[#6d543f]/28"
            />

            {/* LEFT EDIT PAGE */}
            <div className="bg-gradient-to-br from-[#f7f0e4] via-[#f3eadc] to-[#ece0cd] p-5 pt-6 sm:p-7 md:pr-9 md:overflow-y-auto parchment-scroll border-b md:border-b-0 border-[#d6c6ad]">
              <div className="mb-4 flex items-center gap-2 pr-12 text-[11px] font-bold uppercase tracking-[0.16em] text-[#7a644e]">
                <Pencil className="h-3.5 w-3.5 text-[#8c4534]" aria-hidden="true" />
                <h2 id="open-book-title">Edit Book Details</h2>
              </div>

              {formError && (
                <div className="mb-4 rounded-lg border border-[#a54434]/40 bg-[#a54434]/12 px-3 py-2 text-xs font-medium text-[#7e2b1d]">
                  {formError}
                </div>
              )}

              <div className="space-y-3.5">
                <div>
                  <label htmlFor="edit-book-title" className={labelClass}>
                    Book Title
                  </label>
                  <input
                    id="edit-book-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="edit-book-author" className={labelClass}>
                    Author
                  </label>
                  <input
                    id="edit-book-author"
                    type="text"
                    value={form.author}
                    onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="edit-book-discord" className={labelClass}>
                    Discord Username
                  </label>
                  <input
                    id="edit-book-discord"
                    type="text"
                    value={form.discordUsername}
                    onChange={(e) => setForm((f) => ({ ...f, discordUsername: e.target.value }))}
                    placeholder="@username"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="edit-book-pages" className={labelClass}>
                      Page Count
                    </label>
                    <input
                      id="edit-book-pages"
                      type="text"
                      value={form.pageCount}
                      onChange={(e) => setForm((f) => ({ ...f, pageCount: e.target.value }))}
                      placeholder="e.g. 498"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-book-stop" className={labelClass}>
                      Stop Chapter
                    </label>
                    <input
                      id="edit-book-stop"
                      type="text"
                      value={form.stopChapter}
                      onChange={(e) => setForm((f) => ({ ...f, stopChapter: e.target.value }))}
                      placeholder="e.g. ~p. 249"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-book-goodreads" className={labelClass}>
                    Goodreads Link
                  </label>
                  <input
                    id="edit-book-goodreads"
                    type="url"
                    value={form.goodreadsLink}
                    onChange={(e) => setForm((f) => ({ ...f, goodreadsLink: e.target.value }))}
                    placeholder="https://www.goodreads.com/book/..."
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="edit-book-ku" className={labelClass}>
                      Kindle Unlimited
                    </label>
                    <select
                      id="edit-book-ku"
                      value={form.ku}
                      onChange={(e) => setForm((f) => ({ ...f, ku: e.target.value }))}
                      className={inputClass}
                    >
                      <option value="Yes">Yes (KU)</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="edit-book-audio" className={labelClass}>
                      Audiobook
                    </label>
                    <select
                      id="edit-book-audio"
                      value={form.audiobook}
                      onChange={(e) => setForm((f) => ({ ...f, audiobook: e.target.value }))}
                      className={inputClass}
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                      <option value="Unsure">Unsure</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT EDIT PAGE */}
            <div className="flex flex-col justify-between bg-gradient-to-bl from-[#f7f0e4] via-[#f2e8d9] to-[#eae0ce] p-5 sm:p-7 md:pl-9 md:max-h-[82dvh] md:overflow-y-auto parchment-scroll">
              <div className="flex flex-1 flex-col space-y-4">
                <div className="md:pr-10">
                  <label htmlFor="edit-book-tropes" className={labelClass}>
                    Tropes / Shelf Tags
                  </label>
                  <input
                    id="edit-book-tropes"
                    type="text"
                    value={form.tropes}
                    onChange={(e) => setForm((f) => ({ ...f, tropes: e.target.value }))}
                    placeholder="Dark Academia, Slow Burn, Mystery..."
                    className={inputClass}
                  />
                  <p className="mt-1 text-[11px] text-[#7c6854]">
                    Separate multiple tags with commas.
                  </p>
                </div>

                <div className="flex flex-1 flex-col">
                  <label htmlFor="edit-book-description" className={labelClass}>
                    Book Description
                  </label>
                  <textarea
                    id="edit-book-description"
                    rows={8}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Enter book synopsis..."
                    className={`${inputClass} min-h-[170px] flex-1 resize-y leading-relaxed`}
                  />
                </div>
              </div>

              {/* Save / Cancel buttons */}
              <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#dacbb4] pt-4">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#c6b397] bg-[#efe3cf] px-5 py-2 text-sm font-semibold text-[#3c2f24] transition-colors hover:bg-[#e5d5bc] disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#1b3327] px-6 py-2 text-sm font-semibold text-[#f5ede0] shadow-md transition-colors hover:bg-[#254535] disabled:opacity-60 cursor-pointer"
                >
                  {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* READ VIEW: Stacked paper edge illusion + two-page parchment spread */
          <div className="relative grid max-h-[calc(92dvh-20px)] sm:max-h-[calc(92dvh-28px)] grid-cols-1 md:grid-cols-2 overflow-y-auto md:overflow-hidden rounded-xl sm:rounded-2xl bg-[#f4ece0] text-[#231b15] shadow-[inset_0_0_0_1px_rgba(120,96,72,0.22)]">
            {/* Desktop Center Spine Gutter Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute inset-y-0 left-1/2 z-10 w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#5e4734]/22 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute inset-y-0 left-1/2 z-10 w-[1px] -translate-x-1/2 bg-[#6d543f]/30"
            />

            {/* LEFT PAGE (Top section on mobile): Title, Author, Submitter, Badges, Actions */}
            <div className="animate-page-left relative flex flex-col justify-between bg-gradient-to-br from-[#f7f0e4] via-[#f3eadc] to-[#ece0cd] p-5 pt-6 sm:p-8 md:pr-10 md:overflow-y-auto parchment-scroll border-b md:border-b-0 border-[#d6c6ad]">
              <div>
                {/* Subtle running header */}
                <div className="mb-4 flex flex-wrap items-center gap-2 pr-12 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a644e]">
                  <BookOpen className="h-3.5 w-3.5 text-[#8c4534]" aria-hidden="true" />
                  <span>Book Club Submission</span>
                  {isHidden && (
                    <span className="text-[#8c4534]">· Hidden</span>
                  )}
                </div>

                {/* Save Confirmation / Red Error Banner */}
                {saveBanner && (
                  <div
                    role={saveBanner.status === 'saved-sync-failed' ? 'alert' : 'status'}
                    className={`mb-4 flex items-start justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                      saveBanner.status === 'saved-sync-failed'
                        ? 'border-red-600/60 bg-red-600/12 text-red-900'
                        : 'border-[#2d6a49]/35 bg-[#1e5137]/14 text-[#1b4d33]'
                    }`}
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      {saveBanner.status === 'saved-sync-failed' ? (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                      ) : (
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span className="break-words leading-snug">{saveBanner.message}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSaveBanner(null)}
                      aria-label="Dismiss message"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full hover:bg-black/10 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* Book Title & Author */}
                <h2
                  id="open-book-title"
                  className="font-serif text-2xl sm:text-[30px] font-bold leading-tight text-[#1a2921] [text-wrap:balance]"
                >
                  {book.title}
                </h2>
                <p className="mt-2 font-serif text-base sm:text-lg italic text-[#5c4a3a]">
                  by {book.author}
                </p>

                {/* Submitted by Discord Username + Date */}
                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-y border-[#dacbb4] py-3.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1e3328] px-3 py-1 text-xs font-semibold text-[#f3eadc] shadow-xs">
                    <User className="h-3 w-3 text-[#d5c1a0]" aria-hidden="true" />
                    {book.discordDisplay}
                  </span>
                  {book.submittedDateLabel && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#6d5947]">
                      <Calendar className="h-3.5 w-3.5 text-[#8a735c]" aria-hidden="true" />
                      Submitted {book.submittedDateLabel}
                    </span>
                  )}
                </div>

                {/* Quick-info badges */}
                <div className="mt-5 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {/* Page Count (hide if blank) */}
                    {book.pageCountLabel && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4c3aa] bg-[#ebe0ce]/80 px-3 py-1.5 text-xs font-semibold tabular-nums text-[#352920]">
                        <BookOpen className="h-3.5 w-3.5 text-[#6b5542]" aria-hidden="true" />
                        {book.pageCountLabel}
                      </span>
                    )}

                    {/* Kindle Unlimited (KU) green confirmed badge when starts with Yes */}
                    {book.isKU && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#2d6a49]/35 bg-[#1e5137]/14 px-3 py-1.5 text-xs font-semibold text-[#1b4d33]">
                        <Tablet className="h-3.5 w-3.5 text-[#1f5e3d]" aria-hidden="true" />
                        Kindle Unlimited (KU)
                      </span>
                    )}

                    {/* Audiobook badge */}
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        book.hasAudiobook
                          ? 'border-[#2d6a49]/35 bg-[#1e5137]/12 text-[#1b4d33]'
                          : 'border-[#d4c3aa] bg-[#ebe0ce]/70 text-[#574537]'
                      }`}
                    >
                      <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                      Audiobook: {book.audiobookLabel}
                    </span>
                  </div>

                  {/* Stop Chapter callout (highlighted neatly if provided, hide if blank) */}
                  {book.stopChapter && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-[#c8a98a]/70 bg-[#e9d9c0]/70 px-3.5 py-2.5 text-xs sm:text-[13px] text-[#3a281c]">
                      <Bookmark
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8c4534]"
                        aria-hidden="true"
                      />
                      <div>
                        <span className="font-semibold text-[#6e3426]">Stop Point: </span>
                        <span className="font-medium text-[#2c1f16]">{book.stopChapter}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Bar: Goodreads + Edit Details + Hide/Restore from Shelf */}
              <div className="mt-6 space-y-2.5 border-t border-[#dacbb4] pt-4">
                {book.goodreadsLink && (
                  <a
                    href={book.goodreadsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1b3327] px-5 py-2.5 text-sm font-semibold text-[#f5ede0] shadow-md transition-colors hover:bg-[#254535] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b3327] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f3eadc]"
                  >
                    <span>View on Goodreads</span>
                    <ExternalLink className="h-4 w-4 text-[#d8c4a4]" aria-hidden="true" />
                  </a>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#c4b195] bg-[#efe3cf] px-4 py-2 text-xs sm:text-[13px] font-semibold text-[#2d3e34] transition-colors hover:border-[#244634] hover:bg-[#e5d5bc] cursor-pointer whitespace-nowrap"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit Details</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleHide(book)}
                    className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isHidden
                        ? 'border-[#2d6a49]/45 bg-[#1e5137]/14 text-[#1b4d33] hover:bg-[#1e5137]/22'
                        : 'border-[#b98d7e] bg-[#f1dfd8]/80 text-[#753222] hover:bg-[#ebd0c5]'
                    }`}
                  >
                    {isHidden ? (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Restore to Shelf</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hide from Shelf</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT PAGE (Lower section on mobile): Tropes / Shelf Tags + Book Description */}
            <div className="animate-page-right relative flex flex-col bg-gradient-to-bl from-[#f7f0e4] via-[#f2e8d9] to-[#eae0ce] p-5 sm:p-8 md:pl-10 md:max-h-[78dvh] md:overflow-hidden">
              {/* Tropes / Shelf Tags */}
              <div className="shrink-0">
                <div className="mb-2.5 flex items-center justify-between gap-2 md:pr-10">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#7a644e]">
                    Tropes &amp; Shelf Tags
                  </h3>
                  {book.tropes.length > 0 && (
                    <span className="text-[11px] text-[#8a7560]">Tap a tag to filter</span>
                  )}
                </div>

                {book.tropes.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {book.tropes.map((trope) => (
                      <button
                        key={trope}
                        type="button"
                        onClick={() => onSelectTrope(trope)}
                        className="inline-flex min-h-[34px] items-center rounded-full border border-[#cbb79b] bg-[#efe3cf] px-3 py-1 text-xs font-medium text-[#2d3e34] transition-colors hover:border-[#214231] hover:bg-[#214231] hover:text-[#f5ede0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#214231] cursor-pointer"
                      >
                        {trope}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs italic text-[#8a7560]">No shelf tags listed.</p>
                )}
              </div>

              {/* Subtle horizontal rule */}
              <div className="my-4 h-[1px] w-full shrink-0 bg-[#dacbb4]" />

              {/* Scrollable Book Description */}
              <div className="flex min-h-0 flex-1 flex-col">
                <h3 className="mb-2.5 shrink-0 text-[11px] font-bold uppercase tracking-[0.15em] text-[#7a644e]">
                  Synopsis
                </h3>

                <div className="parchment-scroll flex-1 overflow-y-auto pr-1.5 text-[14.5px] sm:text-[15px] leading-[1.7] text-[#2f251d]">
                  {paragraphs.length > 0 ? (
                    <div className="space-y-3.5 pb-2">
                      {paragraphs.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                    </div>
                  ) : (
                    <p className="italic text-[#7e6a56]">No description provided yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
