import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Check,
  EyeOff,
  Headphones,
  Pencil,
  RefreshCw,
  Search,
  Shuffle,
  Tablet,
  Trash2,
  X,
} from 'lucide-react';
import { BookOpeningSplash } from './components/BookOpeningSplash';
import { Bookshelf } from './components/Bookshelf';
import { HiddenBooksModal } from './components/HiddenBooksModal';
import { LibraryCards } from './components/LibraryCards';
import { DeleteMonthModal, StartMonthModal } from './components/MonthModals';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OpenBookModal, type SaveEditResult } from './components/OpenBookModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SAMPLE_BOOKS } from './data/sampleBooks';
import type {
  BookEditOverride,
  BookSubmission,
  CustomMonth,
  LibraryCardMember,
  RoundOption,
} from './types/book';
import {
  applyBookEditOverride,
  createMonthKeyFromName,
  parseFormResponsesCSV,
} from './utils/csvParser';

/**
 * Paste your published Google Sheet CSV URL for the "Form Responses 2" tab below.
 * In Google Sheets: File -> Share -> Publish to web -> select "Form Responses 2" -> Comma-separated values (.csv) -> Publish.
 * When left empty, the bookshelf displays curated sample books as fallback data.
 */
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTNRIJYtOZMUXkinRwWAHIX4JUqLWrHlFg9QwfbUI0II7hX5cI5eOnH9guk_Mhd1bjWOn9_rXXx7LL-/pub?gid=1530798407&single=true&output=csv";

/**
 * Optional Google Apps Script Web App URL for syncing edited book details back to your Google Sheet.
 * When set, saving edits POSTs the updated book JSON to this URL (all edits are also saved persistently in localStorage).
 */
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwYSZLRqtmF9o4j7fLzxXfxXHOZbaGs_Hhs40V4YY-2kvPg7gZnwEzqOfMPzl9pRzK8sw/exec";

const CACHE_STORAGE_KEY = 'book_submissions_cached_csv_v1';
const HIDDEN_IDS_STORAGE_KEY = 'book_submissions_hidden_ids_v1';
const EDITS_STORAGE_KEY = 'book_submissions_edits_v1';
const CUSTOM_MONTHS_STORAGE_KEY = 'book_submissions_custom_months_v1';
const DELETED_MONTHS_STORAGE_KEY = 'book_submissions_deleted_months_v1';
const MONTH_LABELS_STORAGE_KEY = 'book_submissions_month_labels_v1';

function readStorageJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorageJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

function getSuggestedNextMonthName(existingKeys: string[]): string {
  const ymKeys = existingKeys
    .filter((k) => /^\d{4}-\d{2}$/.test(k))
    .sort((a, b) => b.localeCompare(a));

  if (ymKeys.length > 0) {
    const [yearStr, monthStr] = ymKeys[0].split('-');
    const year = Number(yearStr);
    const month = Number(monthStr); // 1-12
    const nextDate = new Date(year, month, 1); // JS month is 0-indexed, so `month` is next month
    return nextDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return next.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export default function App() {
  const [rawBooks, setRawBooks] = useState<BookSubmission[]>(SAMPLE_BOOKS);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(SHEET_CSV_URL.trim()));
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [fetchNotice, setFetchNotice] = useState<string | null>(null);
  const [syncToast, setSyncToast] = useState<SaveEditResult | null>(null);

  // Startup book-pick-and-open splash screen synced with initial fresh Sheet load
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [splashMinDone, setSplashMinDone] = useState<boolean>(false);
  const [initialFetchDone, setInitialFetchDone] = useState<boolean>(false);
  const [isSplashExiting, setIsSplashExiting] = useState<boolean>(false);

  // Persisted user state (hidden books, edited book overrides, month management)
  const [hiddenBookIds, setHiddenBookIds] = useState<string[]>(() =>
    readStorageJson<string[]>(HIDDEN_IDS_STORAGE_KEY, [])
  );
  const [editOverrides, setEditOverrides] = useState<Record<string, BookEditOverride>>(() =>
    readStorageJson<Record<string, BookEditOverride>>(EDITS_STORAGE_KEY, {})
  );
  const [customMonths, setCustomMonths] = useState<CustomMonth[]>(() =>
    readStorageJson<CustomMonth[]>(CUSTOM_MONTHS_STORAGE_KEY, [])
  );
  const [deletedMonthKeys, setDeletedMonthKeys] = useState<string[]>(() =>
    readStorageJson<string[]>(DELETED_MONTHS_STORAGE_KEY, [])
  );
  const [monthLabelOverrides, setMonthLabelOverrides] = useState<Record<string, string>>(() =>
    readStorageJson<Record<string, string>>(MONTH_LABELS_STORAGE_KEY, {})
  );
  const [isRenamingMonth, setIsRenamingMonth] = useState<boolean>(false);
  const [renameMonthDraft, setRenameMonthDraft] = useState<string>('');

  // Active round / filters
  const [activeRoundKey, setActiveRoundKey] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterAudiobook, setFilterAudiobook] = useState<boolean>(false);
  const [filterKU, setFilterKU] = useState<boolean>(false);
  const [selectedMemberKey, setSelectedMemberKey] = useState<string | null>(null);

  // Modals & shuffle animation state
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [pullingBookId, setPullingBookId] = useState<string | null>(null);
  const [highlightedBookId, setHighlightedBookId] = useState<string | null>(null);
  const [winnerBookId, setWinnerBookId] = useState<string | null>(null);
  const [isShuffling, setIsShuffling] = useState<boolean>(false);

  const [isHiddenModalOpen, setIsHiddenModalOpen] = useState<boolean>(false);
  const [isStartMonthOpen, setIsStartMonthOpen] = useState<boolean>(false);
  const [isDeleteMonthOpen, setIsDeleteMonthOpen] = useState<boolean>(false);

  const pullTimerRef = useRef<number | null>(null);
  const shuffleTimersRef = useRef<number[]>([]);

  const clearShuffleTimers = useCallback(() => {
    for (const id of shuffleTimersRef.current) {
      window.clearTimeout(id);
    }
    shuffleTimersRef.current = [];
    setHighlightedBookId(null);
    setWinnerBookId(null);
    setIsShuffling(false);
  }, []);

  // Sync persisted state to localStorage
  useEffect(() => {
    writeStorageJson(HIDDEN_IDS_STORAGE_KEY, hiddenBookIds);
  }, [hiddenBookIds]);

  useEffect(() => {
    writeStorageJson(EDITS_STORAGE_KEY, editOverrides);
  }, [editOverrides]);

  useEffect(() => {
    writeStorageJson(CUSTOM_MONTHS_STORAGE_KEY, customMonths);
  }, [customMonths]);

  useEffect(() => {
    writeStorageJson(DELETED_MONTHS_STORAGE_KEY, deletedMonthKeys);
  }, [deletedMonthKeys]);

  useEffect(() => {
    writeStorageJson(MONTH_LABELS_STORAGE_KEY, monthLabelOverrides);
  }, [monthLabelOverrides]);

  const loadBooks = useCallback(async (manualRefresh = false) => {
    const csvUrl = SHEET_CSV_URL.trim();

    if (!csvUrl) {
      if (manualRefresh) {
        setIsRefreshing(true);
        window.setTimeout(() => setIsRefreshing(false), 360);
      }
      setRawBooks(SAMPLE_BOOKS);
      setIsLoading(false);
      setFetchNotice(null);
      setInitialFetchDone(true);
      return;
    }

    if (manualRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setFetchNotice(null);

    try {
      const requestUrl = `${csvUrl}${csvUrl.includes('?') ? '&' : '?'}_t=${Date.now()}`;

      const response = await fetch(requestUrl, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Sheet returned status ${response.status}`);
      }

      const csvText = await response.text();
      const parsed = parseFormResponsesCSV(csvText);

      if (parsed.length > 0) {
        setRawBooks(parsed);
        try {
          localStorage.setItem(CACHE_STORAGE_KEY, csvText);
        } catch {
          // Ignore storage quota issues
        }
      } else {
        setRawBooks([]);
      }
    } catch {
      let restored = false;
      try {
        const cachedCsv = localStorage.getItem(CACHE_STORAGE_KEY);
        if (cachedCsv) {
          const parsedCached = parseFormResponsesCSV(cachedCsv);
          if (parsedCached.length > 0) {
            setRawBooks(parsedCached);
            restored = true;
            setFetchNotice('Showing saved shelf — could not reach the Google Sheet right now.');
          }
        }
      } catch {
        // Ignore storage read issues
      }

      if (!restored) {
        setRawBooks(SAMPLE_BOOKS);
        setFetchNotice('Could not reach the Google Sheet — showing sample books.');
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
      setInitialFetchDone(true);
    }
  }, []);

  useEffect(() => {
    void loadBooks(false);
    const minSplashTimer = window.setTimeout(() => {
      setSplashMinDone(true);
    }, 1750);

    return () => {
      window.clearTimeout(minSplashTimer);
      if (pullTimerRef.current) {
        window.clearTimeout(pullTimerRef.current);
      }
      clearShuffleTimers();
    };
  }, [loadBooks, clearShuffleTimers]);

  // Replay book-opening refresh splash when reopening a suspended mobile PWA after being away
  useEffect(() => {
    let hiddenAt: number | null = null;
    let resumeTimer: number | null = null;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
        return;
      }

      if (hiddenAt !== null && Date.now() - hiddenAt >= 10_000) {
        hiddenAt = null;
        setIsSplashExiting(false);
        setShowSplash(true);
        setSplashMinDone(false);
        setInitialFetchDone(false);
        void loadBooks(false);
        if (resumeTimer) window.clearTimeout(resumeTimer);
        resumeTimer = window.setTimeout(() => {
          setSplashMinDone(true);
        }, 1750);
      } else {
        hiddenAt = null;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (resumeTimer) window.clearTimeout(resumeTimer);
    };
  }, [loadBooks]);

  // Dismiss startup splash smoothly once BOTH the book-open animation and fresh Sheet fetch complete
  useEffect(() => {
    if (!showSplash || !splashMinDone || !initialFetchDone) return;
    setIsSplashExiting(true);
    const unmountTimer = window.setTimeout(() => {
      setShowSplash(false);
    }, 420);
    return () => window.clearTimeout(unmountTimer);
  }, [showSplash, splashMinDone, initialFetchDone]);

  // Apply persisted edit overrides and remove any books belonging to permanently deleted months
  const deletedMonthSet = useMemo(() => new Set(deletedMonthKeys), [deletedMonthKeys]);
  const hiddenIdSet = useMemo(() => new Set(hiddenBookIds), [hiddenBookIds]);

  const allActiveBooks = useMemo(() => {
    return rawBooks
      .filter((b) => !deletedMonthSet.has(b.roundKey))
      .map((b) => applyBookEditOverride(b, editOverrides[b.id]));
  }, [rawBooks, deletedMonthSet, editOverrides]);

  // Build ordered month list (newest first) combining Sheet months + custom started months
  const roundOptions = useMemo<RoundOption[]>(() => {
    const monthMap = new Map<
      string,
      { label: string; count: number; isCustom: boolean; sortKey: string }
    >();

    // First register custom months (excluding deleted)
    for (const cm of customMonths) {
      if (deletedMonthSet.has(cm.key)) continue;
      monthMap.set(cm.key, {
        label: cm.label,
        count: 0,
        isCustom: true,
        sortKey: /^\d{4}-\d{2}$/.test(cm.key) ? cm.key : `9999-${cm.createdAt}`,
      });
    }

    // Merge book counts per month (only non-hidden books for display count)
    for (const book of allActiveBooks) {
      const existing = monthMap.get(book.roundKey);
      const increment = hiddenIdSet.has(book.id) ? 0 : 1;
      if (existing) {
        existing.count += increment;
      } else {
        monthMap.set(book.roundKey, {
          label: book.roundLabel,
          count: increment,
          isCustom: false,
          sortKey: book.roundKey === 'undated' ? '0000-00' : book.roundKey,
        });
      }
    }

    const sortedMonths: RoundOption[] = Array.from(monthMap.entries())
      .sort(([, a], [, b]) => b.sortKey.localeCompare(a.sortKey))
      .map(([key, val]) => ({
        key,
        label: monthLabelOverrides[key]?.trim() || val.label,
        count: val.count,
        isCustom: val.isCustom,
      }));

    if (sortedMonths.length === 0) {
      return [{ key: 'all', label: 'All Months', count: 0, isAll: true }];
    }

    if (sortedMonths.length === 1) {
      return sortedMonths;
    }

    const totalVisibleCount = allActiveBooks.filter((b) => !hiddenIdSet.has(b.id)).length;
    return [
      ...sortedMonths,
      { key: 'all', label: 'All Months', count: totalVisibleCount, isAll: true },
    ];
  }, [allActiveBooks, customMonths, deletedMonthSet, hiddenIdSet, monthLabelOverrides]);

  // Resolve active round cleanly (defaulting to the newest month at index 0)
  const activeRoundIndex = useMemo(() => {
    if (!activeRoundKey) return 0;
    const found = roundOptions.findIndex((r) => r.key === activeRoundKey);
    return found === -1 ? 0 : found;
  }, [roundOptions, activeRoundKey]);

  const activeRound = roundOptions[activeRoundIndex] ?? {
    key: 'all',
    label: 'All Months',
    count: 0,
    isAll: true,
  };

  // All non-deleted books in the current round (including hidden ones, used for delete count)
  const roundAllBooks = useMemo(() => {
    if (activeRound.isAll || activeRound.key === 'all') return allActiveBooks;
    return allActiveBooks.filter((b) => b.roundKey === activeRound.key);
  }, [allActiveBooks, activeRound]);

  // Non-hidden books in the active round (shown on shelf and Library Cards)
  const roundBooks = useMemo(
    () => roundAllBooks.filter((b) => !hiddenIdSet.has(b.id)),
    [roundAllBooks, hiddenIdSet]
  );

  // All hidden books across non-deleted months (so the Hidden modal can always view & restore them)
  const hiddenBooksList = useMemo(
    () => allActiveBooks.filter((b) => hiddenIdSet.has(b.id)),
    [allActiveBooks, hiddenIdSet]
  );

  // Unique submitters for Library Cards (case-insensitive, trimmed, "@" stripped)
  const libraryMembers = useMemo<LibraryCardMember[]>(() => {
    const map = new Map<string, LibraryCardMember>();

    for (const book of roundBooks) {
      const existing = map.get(book.discordKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(book.discordKey, {
          key: book.discordKey,
          displayUsername: book.discordDisplay,
          count: 1,
        });
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => b.count - a.count || a.displayUsername.localeCompare(b.displayUsername)
    );
  }, [roundBooks]);

  // Filtered visible (non-hidden) books on the shelf — also the exact Shuffle pool
  const visibleBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return roundBooks.filter((book) => {
      if (selectedMemberKey && book.discordKey !== selectedMemberKey) {
        return false;
      }
      if (filterAudiobook && !book.hasAudiobook) {
        return false;
      }
      if (filterKU && !book.isKU) {
        return false;
      }
      if (query) {
        const matchesTitle = book.title.toLowerCase().includes(query);
        const matchesAuthor = book.author.toLowerCase().includes(query);
        const matchesUser =
          book.discordDisplay.toLowerCase().includes(query) ||
          book.discordKey.includes(query);
        const matchesTrope = book.tropes.some((t) => t.toLowerCase().includes(query));
        if (!matchesTitle && !matchesAuthor && !matchesUser && !matchesTrope) {
          return false;
        }
      }
      return true;
    });
  }, [roundBooks, selectedMemberKey, filterAudiobook, filterKU, searchQuery]);

  // Stop any running shuffle animation if shelf contents change
  useEffect(() => {
    if (isShuffling) {
      clearShuffleTimers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRound.key, searchQuery, filterAudiobook, filterKU, selectedMemberKey, hiddenBookIds]);

  const activeBook = useMemo(
    () => (activeBookId ? allActiveBooks.find((b) => b.id === activeBookId) ?? null : null),
    [allActiveBooks, activeBookId]
  );

  const hasActiveFilters = Boolean(
    searchQuery.trim() || filterAudiobook || filterKU || selectedMemberKey
  );

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = [];
    if (selectedMemberKey) {
      const member = libraryMembers.find((m) => m.key === selectedMemberKey);
      parts.push(member ? member.displayUsername : `@${selectedMemberKey}`);
    }
    if (filterAudiobook) parts.push('Audiobook');
    if (filterKU) parts.push('Kindle Unlimited');
    if (searchQuery.trim()) parts.push(`"${searchQuery.trim()}"`);
    return parts.length > 0 ? parts.join(' · ') : null;
  }, [selectedMemberKey, libraryMembers, filterAudiobook, filterKU, searchQuery]);

  const triggerOpenBook = useCallback(
    (book: BookSubmission) => {
      if (isShuffling) {
        clearShuffleTimers();
      }
      if (pullTimerRef.current) {
        window.clearTimeout(pullTimerRef.current);
      }
      setPullingBookId(book.id);
      pullTimerRef.current = window.setTimeout(() => {
        setActiveBookId(book.id);
        setPullingBookId(null);
      }, 170);
    },
    [isShuffling, clearShuffleTimers]
  );

  /**
   * Carousel Shuffle Animation:
   * Steps a glowing highlight/lift across all currently visible (non-hidden) books,
   * gradually decelerating until landing on one randomly chosen winner, pulsing it,
   * and opening its detail modal.
   */
  const handleCarouselShuffle = () => {
    if (visibleBooks.length === 0 || isShuffling) return;

    clearShuffleTimers();
    setActiveBookId(null);
    setIsShuffling(true);

    const pool = visibleBooks;
    const winnerIndex = Math.floor(Math.random() * pool.length);
    const winnerBook = pool[winnerIndex];

    if (pool.length === 1) {
      setWinnerBookId(winnerBook.id);
      const openTimer = window.setTimeout(() => {
        setWinnerBookId(null);
        setIsShuffling(false);
        setActiveBookId(winnerBook.id);
      }, 650);
      shuffleTimersRef.current = [openTimer];
      return;
    }

    // Build sequential carousel hops ending squarely on winnerIndex
    const minSteps = Math.max(15, pool.length * 2 + 3);
    const startIndex = Math.floor(Math.random() * pool.length);
    const remainder = ((winnerIndex - startIndex) % pool.length + pool.length) % pool.length;
    const fullLoops = Math.max(2, Math.ceil((minSteps - remainder) / pool.length));
    const totalSteps = fullLoops * pool.length + remainder;

    let elapsed = 0;
    const timers: number[] = [];

    for (let step = 0; step <= totalSteps; step++) {
      const progress = step / totalSteps;
      // Smooth cubic ease-out slowdown: starts brisk (58ms), slows down smoothly to ~340ms
      const stepDelay = Math.round(58 + 285 * Math.pow(progress, 2.6));
      const bookIdx = (startIndex + step) % pool.length;
      const targetBook = pool[bookIdx];

      const t = window.setTimeout(() => {
        if (step === totalSteps) {
          // Landed on the winner — pulse before opening modal
          setHighlightedBookId(null);
          setWinnerBookId(targetBook.id);
        } else {
          setHighlightedBookId(targetBook.id);
        }
      }, elapsed);

      timers.push(t);
      elapsed += stepDelay;
    }

    // After celebratory winner pulse, open the winner's detail modal
    const openModalTimer = window.setTimeout(() => {
      setWinnerBookId(null);
      setHighlightedBookId(null);
      setIsShuffling(false);
      setActiveBookId(winnerBook.id);
    }, elapsed + 520);

    timers.push(openModalTimer);
    shuffleTimersRef.current = timers;
  };

  // Previous arrow (←) navigates to older/archived month; Next arrow (→) navigates to newer month
  const handlePrevRound = () => {
    if (roundOptions.length <= 1) return;
    clearShuffleTimers();
    const nextIdx = (activeRoundIndex + 1) % roundOptions.length;
    setActiveRoundKey(roundOptions[nextIdx].key);
    setSelectedMemberKey(null);
  };

  const handleNextRound = () => {
    if (roundOptions.length <= 1) return;
    clearShuffleTimers();
    const prevIdx = (activeRoundIndex - 1 + roundOptions.length) % roundOptions.length;
    setActiveRoundKey(roundOptions[prevIdx].key);
    setSelectedMemberKey(null);
  };

  // Start a new monthly shelf while archiving previous months
  const handleStartNewMonth = (monthName: string) => {
    const key = createMonthKeyFromName(monthName);
    const createdAt = new Date().toISOString();

    // If this key was previously deleted, allow re-creating it cleanly
    setDeletedMonthKeys((prev) => prev.filter((k) => k !== key));

    setCustomMonths((prev) => {
      const exists = prev.some((m) => m.key === key);
      if (exists) {
        return prev.map((m) => (m.key === key ? { ...m, label: monthName } : m));
      }
      return [{ key, label: monthName, createdAt }, ...prev];
    });

    setActiveRoundKey(key);
    setSelectedMemberKey(null);
    setSearchQuery('');
    setFilterAudiobook(false);
    setFilterKU(false);
    setIsStartMonthOpen(false);
  };

  // Permanently delete the currently active month
  const handleConfirmDeleteMonth = () => {
    if (activeRound.isAll || activeRound.key === 'all') {
      setIsDeleteMonthOpen(false);
      return;
    }

    const keyToDelete = activeRound.key;
    clearShuffleTimers();

    // Close modal if viewing a book from this month
    if (activeBook && activeBook.roundKey === keyToDelete) {
      setActiveBookId(null);
    }

    setCustomMonths((prev) => prev.filter((m) => m.key !== keyToDelete));
    setDeletedMonthKeys((prev) => (prev.includes(keyToDelete) ? prev : [...prev, keyToDelete]));

    // Move to the next available remaining round
    const remaining = roundOptions.filter((r) => r.key !== keyToDelete);
    setActiveRoundKey(remaining[0]?.key ?? 'all');
    setSelectedMemberKey(null);
    setIsDeleteMonthOpen(false);
  };

  // Hide or restore an individual book from the shelf (excluded from Shuffle)
  const handleToggleHideBook = (book: BookSubmission) => {
    const currentlyHidden = hiddenIdSet.has(book.id);
    if (currentlyHidden) {
      setHiddenBookIds((prev) => prev.filter((id) => id !== book.id));
    } else {
      setHiddenBookIds((prev) => (prev.includes(book.id) ? prev : [...prev, book.id]));
      setActiveBookId(null);
    }
  };

  const handleRestoreBook = (bookId: string) => {
    setHiddenBookIds((prev) => prev.filter((id) => id !== bookId));
  };

  const handleRestoreAllBooks = () => {
    setHiddenBookIds([]);
  };

  // Save edited book details persistently in localStorage + optional POST to APPS_SCRIPT_URL
  const handleSaveBookEdit = async (
    book: BookSubmission,
    override: BookEditOverride
  ): Promise<SaveEditResult> => {
    setEditOverrides((prev) => ({
      ...prev,
      [book.id]: override,
    }));

    const scriptUrl = APPS_SCRIPT_URL.trim();
    if (!scriptUrl) {
      const localResult: SaveEditResult = { status: 'saved-local', message: 'Saved' };
      setSyncToast(localResult);
      return localResult;
    }

    setSyncToast(null);

    try {
      const payload = {
        id: book.id,
        rowNumber: book.rowNumber,
        timestamp: book.timestampRaw,
        originalTitle: book.originalTitle,
        originalAuthor: book.originalAuthor,
        previousTitle: book.title,
        previousAuthor: book.author,
        bookTitle: override.title,
        author: override.author,
        discordUsername: override.discordUsername,
        pageCount: override.pageCount,
        stopChapter: override.stopChapter,
        goodreadsLink: override.goodreadsLink,
        kindleUnlimited: override.ku,
        audiobookAvailable: override.audiobook,
        tropes: override.tropes,
        description: override.description,
        updatedAt: override.updatedAt,
      };

      const response = await fetch(scriptUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
      }

      const rawText = await response.text();
      let resultJson: { ok?: boolean; error?: string } | null = null;
      try {
        resultJson = JSON.parse(rawText) as { ok?: boolean; error?: string };
      } catch {
        const isHtml = /^\s*</.test(rawText);
        throw new Error(
          isHtml
            ? 'Apps Script returned HTML instead of JSON (verify Web App access is set to "Anyone" and uses the /exec URL)'
            : `Unexpected response: ${rawText.slice(0, 120)}`
        );
      }

      if (!resultJson?.ok) {
        throw new Error(resultJson?.error || 'Apps Script did not return { ok: true }');
      }

      const syncedResult: SaveEditResult = {
        status: 'saved-synced',
        message: 'Saved & synced to Sheet',
      };
      setSyncToast(syncedResult);
      return syncedResult;
    } catch (err) {
      const reason =
        err instanceof Error && err.message ? err.message : 'Network or CORS error';
      const failedResult: SaveEditResult = {
        status: 'saved-sync-failed',
        message: `Google Sheet sync failed: ${reason}. Changes were saved locally on this device.`,
      };
      setSyncToast(failedResult);
      return failedResult;
    }
  };

  useEffect(() => {
    if (!syncToast || syncToast.status === 'saved-sync-failed') return;
    const timer = window.setTimeout(() => setSyncToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [syncToast]);

  const handleSelectTrope = (trope: string) => {
    setActiveBookId(null);
    setSearchQuery(trope);
  };

  const handleToggleMember = (memberKey: string) => {
    setSelectedMemberKey((prev) => (prev === memberKey ? null : memberKey));
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setFilterAudiobook(false);
    setFilterKU(false);
    setSelectedMemberKey(null);
  };

  const totalRoundCount = roundBooks.length;
  const headerCounterText = `${totalRoundCount} ${
    totalRoundCount === 1 ? 'BOOK' : 'BOOKS'
  } SUBMITTED`;
  const canDeleteCurrentMonth = !activeRound.isAll && activeRound.key !== 'all';

  const suggestedMonthName = useMemo(
    () => getSuggestedNextMonthName(roundOptions.map((r) => r.key)),
    [roundOptions]
  );

  return (
    <div className="min-h-dvh bg-[#121f19] text-[#f4ece0] safe-app-bottom">
      <div className="mx-auto max-w-6xl safe-app-container">
        {/* TOP HEADER */}
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          {/* Top-Left: Counter + Active Month + Serif Title + Previous/Next Round Arrows */}
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#a5b9ac]">
              <span className="tabular-nums">{headerCounterText}</span>
              <span aria-hidden="true" className="text-[#4a6556]">
                ·
              </span>
              {isRenamingMonth && canDeleteCurrentMonth ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = renameMonthDraft.trim();
                    if (trimmed) {
                      setMonthLabelOverrides((prev) => ({
                        ...prev,
                        [activeRound.key]: trimmed,
                      }));
                    }
                    setIsRenamingMonth(false);
                  }}
                  className="inline-flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    autoFocus
                    value={renameMonthDraft}
                    onChange={(e) => setRenameMonthDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setIsRenamingMonth(false);
                    }}
                    aria-label="Rename month"
                    className="h-7 w-40 rounded-md border border-[#4e7460] bg-[#182921] px-2 text-xs font-semibold normal-case tracking-normal text-[#f5ede0] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Save month name"
                    className="flex h-7 w-7 items-center justify-center rounded-md bg-[#2c523f] text-[#f5ede0] hover:bg-[#36644d] cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRenamingMonth(false)}
                    aria-label="Cancel rename"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#2f493c] bg-[#182921] text-[#b4c6ba] hover:text-[#f5ede0] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </form>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[#d9c5a3]">
                  <span>{activeRound.label}</span>
                  {canDeleteCurrentMonth && (
                    <button
                      type="button"
                      onClick={() => {
                        setRenameMonthDraft(activeRound.label);
                        setIsRenamingMonth(true);
                      }}
                      aria-label={`Rename ${activeRound.label}`}
                      title="Rename month label"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#8fa698] transition-colors hover:bg-[#1e3328] hover:text-[#f2e6d4] cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3 sm:gap-4">
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[0.02em] text-[#f6efe3] leading-none">
                BOOK SUBMISSIONS
              </h1>

              {/* Circular Previous & Next Round Buttons */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevRound}
                  disabled={roundOptions.length <= 1}
                  aria-label="Previous archived month"
                  title={
                    roundOptions.length > 1
                      ? 'Previous archived month'
                      : 'Only one month available'
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#304b3d] bg-[#182921] text-[#e7dac4] transition-colors hover:border-[#517562] hover:bg-[#20362b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4d5bc]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextRound}
                  disabled={roundOptions.length <= 1}
                  aria-label="Next month"
                  title={
                    roundOptions.length > 1 ? 'Next month' : 'Only one month available'
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#304b3d] bg-[#182921] text-[#e7dac4] transition-colors hover:border-[#517562] hover:bg-[#20362b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4d5bc]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Top-Right: Month Management (Start New Month + Delete Month) + Refresh + PWA Install */}
          <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
            <button
              type="button"
              onClick={() => setIsStartMonthOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#365645] bg-[#1b3026] px-4 py-2 text-xs sm:text-sm font-medium text-[#f2e8d8] transition-colors hover:border-[#5b856e] hover:bg-[#233d30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4d5bc] cursor-pointer whitespace-nowrap shrink-0"
            >
              <CalendarPlus className="h-4 w-4 text-[#d8c4a3]" aria-hidden="true" />
              <span>Start New Month</span>
            </button>

            {canDeleteCurrentMonth && (
              <button
                type="button"
                onClick={() => setIsDeleteMonthOpen(true)}
                aria-label={`Delete ${activeRound.label}`}
                title={`Delete ${activeRound.label}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#4a342c] bg-[#1f1c19] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#dfb1a3] transition-colors hover:border-[#8e4836] hover:bg-[#2d211d] hover:text-[#f6d9d0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4d5bc] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Delete Month</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void loadBooks(true)}
              disabled={isRefreshing || isLoading}
              aria-label="Refresh book submissions"
              title="Refresh submissions from Google Sheet"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#2f493c] bg-[#182921] text-[#cfdcd3] transition-colors hover:border-[#507461] hover:bg-[#21382d] hover:text-[#f5ede0] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4d5bc] shrink-0"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing || isLoading ? 'animate-spin' : ''}`}
              />
            </button>

            <PWAInstallButton />
          </div>
        </header>

        {/* Optional subtle fetch fallback notice */}
        {fetchNotice && (
          <div
            role="status"
            className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#4c3c2c] bg-[#241d16] px-4 py-2.5 text-xs text-[#e5d2b7]"
          >
            <span>{fetchNotice}</span>
            <button
              type="button"
              onClick={() => setFetchNotice(null)}
              aria-label="Dismiss notice"
              className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#352a1f] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* SEARCH & CONTROL BAR */}
        <div className="mt-6 mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Rounded Search Input */}
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8ba395]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books, authors, tropes..."
              aria-label="Search books, authors, tropes, or submitters"
              className="h-11 w-full rounded-full border border-[#2d473a] bg-[#182921] pl-11 pr-10 text-sm text-[#f4ece0] placeholder:text-[#849c8e] transition-colors focus:border-[#5b836d] focus:bg-[#1c3027] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#9eb4a6] hover:bg-[#243b30] hover:text-[#f4ece0] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Right: Carousel Shuffle + Hidden (count) + Audiobook/KU Filter Legend Pill */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Warm beige/tan Shuffle pill button */}
            <button
              type="button"
              onClick={handleCarouselShuffle}
              disabled={visibleBooks.length === 0 || isShuffling}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#d9cbb3] px-4 py-2 text-sm font-semibold text-[#16251d] shadow-xs transition-all hover:bg-[#e5d9c4] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4ece0]"
            >
              <Shuffle
                className={`h-4 w-4 ${isShuffling ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isShuffling ? 'Shuffling...' : 'Shuffle'}</span>
            </button>

            {/* Dark-green Hidden Books button with live hidden count */}
            <button
              type="button"
              onClick={() => setIsHiddenModalOpen(true)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4d5bc] ${
                hiddenBooksList.length > 0
                  ? 'border-[#b9a07b] bg-[#243b2f] text-[#f6efe2] hover:bg-[#2b4638]'
                  : 'border-[#2f493c] bg-[#182921] text-[#d9e4dc] hover:border-[#4e725f] hover:bg-[#20362b]'
              }`}
            >
              <EyeOff
                className={`h-4 w-4 ${
                  hiddenBooksList.length > 0 ? 'text-[#e2cfa9]' : 'text-[#a8bdaf]'
                }`}
                aria-hidden="true"
              />
              <span>
                {hiddenBooksList.length > 0
                  ? `Hidden (${hiddenBooksList.length})`
                  : 'Hidden'}
              </span>
            </button>

            {/* Clickable Filter / Legend Pill: Audiobook + Kindle Unlimited */}
            <div
              role="group"
              aria-label="Filter by book format"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#2f493c] bg-[#182921] p-1"
            >
              <button
                type="button"
                onClick={() => setFilterAudiobook((prev) => !prev)}
                aria-pressed={filterAudiobook}
                title="Filter by Audiobook Available"
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4d5bc] ${
                  filterAudiobook
                    ? 'bg-[#2c523f] text-[#f7f0e3]'
                    : 'text-[#b7cabd] hover:bg-[#20362b] hover:text-[#f2e9da]'
                }`}
              >
                <Headphones className="h-3.5 w-3.5 text-[#d7c4a4]" aria-hidden="true" />
                <span>Audiobook</span>
              </button>

              <span aria-hidden="true" className="mx-0.5 h-4 w-[1px] bg-[#2d4639]" />

              <button
                type="button"
                onClick={() => setFilterKU((prev) => !prev)}
                aria-pressed={filterKU}
                title="Filter by Confirmed on Kindle Unlimited (KU)"
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4d5bc] ${
                  filterKU
                    ? 'bg-[#2c523f] text-[#f7f0e3]'
                    : 'text-[#b7cabd] hover:bg-[#20362b] hover:text-[#f2e9da]'
                }`}
              >
                <Tablet className="h-3.5 w-3.5 text-[#d7c4a4]" aria-hidden="true" />
                <span>KU</span>
              </button>
            </div>
          </div>
        </div>

        {/* INTERACTIVE BOOKSHELF */}
        <main>
          {isLoading ? (
            <section className="rounded-3xl border border-[#2c4538] bg-[#182921] p-6">
              <div className="mb-5 flex items-center justify-between">
                <div className="h-6 w-48 animate-pulse rounded-lg bg-[#233a2f]" />
                <div className="h-7 w-20 animate-pulse rounded-full bg-[#233a2f]" />
              </div>
              <div className="rounded-2xl border border-[#23382d] bg-[#121e18]/85 p-6">
                <div className="flex items-end gap-2 pt-8">
                  {[200, 218, 192, 224, 206].map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h}px` }}
                      className="w-[52px] animate-pulse rounded-t-md bg-[#22392d]"
                    />
                  ))}
                </div>
                <div className="wood-shelf-front mt-0 h-[18px] w-full rounded-[4px]" />
              </div>
            </section>
          ) : (
            <Bookshelf
              books={visibleBooks}
              pullingBookId={pullingBookId}
              highlightedBookId={highlightedBookId}
              winnerBookId={winnerBookId}
              hasActiveFilters={hasActiveFilters}
              activeFilterSummary={activeFilterSummary}
              activeRoundLabel={activeRound.label}
              onSelectBook={triggerOpenBook}
              onClearFilters={handleClearFilters}
            />
          )}

          {/* LIBRARY CARDS SECTION */}
          <LibraryCards
            members={libraryMembers}
            selectedMemberKey={selectedMemberKey}
            onSelectMember={handleToggleMember}
          />
        </main>
      </div>

      {/* OPEN BOOK MODAL (Read + Inline Edit + Hide/Restore) */}
      <OpenBookModal
        book={activeBook}
        isHidden={activeBook ? hiddenIdSet.has(activeBook.id) : false}
        onClose={() => setActiveBookId(null)}
        onSelectTrope={handleSelectTrope}
        onToggleHide={handleToggleHideBook}
        onSaveEdit={handleSaveBookEdit}
      />

      {/* HIDDEN BOOKS MODAL */}
      <HiddenBooksModal
        isOpen={isHiddenModalOpen}
        hiddenBooks={hiddenBooksList}
        onClose={() => setIsHiddenModalOpen(false)}
        onRestoreBook={handleRestoreBook}
        onRestoreAll={handleRestoreAllBooks}
        onInspectBook={(book) => setActiveBookId(book.id)}
      />

      {/* START NEW MONTH MODAL */}
      <StartMonthModal
        isOpen={isStartMonthOpen}
        suggestedName={suggestedMonthName}
        currentMonthLabel={activeRound.label}
        onClose={() => setIsStartMonthOpen(false)}
        onConfirm={handleStartNewMonth}
      />

      {/* DELETE MONTH CONFIRMATION MODAL */}
      <DeleteMonthModal
        isOpen={isDeleteMonthOpen}
        monthLabel={activeRound.label}
        bookCount={roundAllBooks.length}
        onClose={() => setIsDeleteMonthOpen(false)}
        onConfirmDelete={handleConfirmDeleteMonth}
      />

      {/* GLOBAL SYNC TOAST (persists even after closing book modal) */}
      {syncToast && (
        <div
          role={syncToast.status === 'saved-sync-failed' ? 'alert' : 'status'}
          className={`fixed safe-toast-bottom right-4 left-4 sm:left-auto sm:max-w-md z-[60] flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-xs sm:text-sm font-medium shadow-2xl backdrop-blur-md ${
            syncToast.status === 'saved-sync-failed'
              ? 'border-red-500/75 bg-red-950/95 text-red-100'
              : 'border-[#3d6b52] bg-[#162e22]/95 text-[#eaf5ee]'
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            {syncToast.status === 'saved-sync-failed' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
            ) : (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#86d1a4]" aria-hidden="true" />
            )}
            <span className="break-words leading-snug">{syncToast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setSyncToast(null)}
            aria-label="Dismiss sync notification"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* STARTUP BOOK-PICK & OPEN LOADING SPLASH */}
      {showSplash && (
        <BookOpeningSplash
          isDataReady={initialFetchDone}
          isExiting={isSplashExiting}
        />
      )}

      {/* PWA OFFLINE INDICATOR */}
      <OfflineIndicator />
    </div>
  );
}
