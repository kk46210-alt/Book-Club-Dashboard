import type { BookEditOverride, BookSubmission, SpineTone } from '../types/book';

const SPINE_TONES: SpineTone[] = ['forest', 'terracotta', 'cream', 'sage', 'espresso'];

/**
 * RFC-4180 compliant CSV parser supporting quoted fields, escaped quotes (""),
 * embedded commas, and multi-line text inside quoted cells.
 */
export function parseCSVMatrix(csvText: string): string[][] {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (next === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        row.push(cell);
        cell = '';
      } else if (char === '\r' && next === '\n') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
        i++;
      } else if (char === '\n' || char === '\r') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += char;
      }
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((value) => value.trim().length > 0));
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function normalizeDiscordUsername(raw: string): { key: string; display: string } {
  const trimmed = raw.trim().replace(/^@+/, '').trim();
  if (!trimmed) {
    return { key: 'anonymous', display: '@anonymous' };
  }
  return {
    key: trimmed.toLowerCase(),
    display: `@${trimmed}`,
  };
}

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^www\./i.test(trimmed)
      ? `https://${trimmed}`
      : '';

  if (!candidate) return '';

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }

  return '';
}

export function formatPageCount(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^\d[\d,]*$/.test(trimmed)) {
    return `${trimmed} pages`;
  }
  if (/page|pg|p\./i.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed} pages`;
}

function parseTimestamp(raw: string): {
  date: Date | null;
  label: string;
  roundKey: string;
  roundLabel: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { date: null, label: '', roundKey: 'undated', roundLabel: 'Archive' };
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return { date: null, label: trimmed, roundKey: 'undated', roundLabel: 'Archive' };
  }

  const label = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Book club nominations submitted in a given month are for the following month's read
  const readMonthDate = new Date(parsed.getFullYear(), parsed.getMonth() + 1, 1);
  const year = readMonthDate.getFullYear();
  const month = String(readMonthDate.getMonth() + 1).padStart(2, '0');
  const roundLabel = readMonthDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return {
    date: parsed,
    label,
    roundKey: `${year}-${month}`,
    roundLabel,
  };
}

export function parseTropes(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(',')) {
    const cleaned = part.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
  }

  return result;
}

export function parseAudiobook(raw: string): { hasAudiobook: boolean; label: string } {
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();

  if (lower === 'yes' || lower.startsWith('yes')) {
    return { hasAudiobook: true, label: 'Yes' };
  }
  if (lower === 'no' || lower.startsWith('no')) {
    return { hasAudiobook: false, label: 'No' };
  }
  if (lower === 'unsure' || lower.includes('unsure') || lower.includes('not sure')) {
    return { hasAudiobook: false, label: 'Unsure' };
  }
  if (!trimmed) {
    return { hasAudiobook: false, label: 'Unsure' };
  }
  return { hasAudiobook: false, label: trimmed };
}

/**
 * Generates a normalized YYYY-MM key when a user names a month like "January 2027",
 * or a unique custom slug key otherwise so live Sheet entries naturally align with matching month names.
 */
export function createMonthKeyFromName(name: string): string {
  const trimmed = name.trim();
  const monthNames = [
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december',
  ];
  const shortMonthNames = [
    'jan', 'feb', 'mar', 'apr', 'may', 'jun',
    'jul', 'aug', 'sep', 'oct', 'nov', 'dec',
  ];

  const match = trimmed.match(/^([a-zA-Z]+)\s+(\d{4})$/);
  if (match) {
    const mLower = match[1].toLowerCase();
    const year = match[2];
    const fullIdx = monthNames.indexOf(mLower);
    const shortIdx = shortMonthNames.indexOf(mLower);
    const idx = fullIdx !== -1 ? fullIdx : shortIdx;
    if (idx !== -1) {
      return `${year}-${String(idx + 1).padStart(2, '0')}`;
    }
  }

  const slug = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return `custom-${slug || 'round'}-${Date.now().toString(36)}`;
}

export function buildBookRecord(
  fields: {
    timestamp: string;
    discordUsername: string;
    title: string;
    author: string;
    pageCount: string;
    goodreadsLink: string;
    ku: string;
    audiobook: string;
    tropes: string;
    description: string;
    stopChapter: string;
  },
  index: number,
  rowNumber = index + 2
): BookSubmission {
  const title = fields.title.trim();
  const author = fields.author.trim() || 'Unknown Author';
  const discord = normalizeDiscordUsername(fields.discordUsername);
  const ts = parseTimestamp(fields.timestamp);
  const kuRaw = fields.ku.trim();
  const isKU = kuRaw.toLowerCase().startsWith('yes');
  const audiobookParsed = parseAudiobook(fields.audiobook);

  // Stable deterministic ID anchored to timestamp + original title + author
  const stableSeed = `${fields.timestamp.trim()}|${title.toLowerCase()}|${author.toLowerCase()}`;
  const hash = hashString(stableSeed);
  const heightOffset = (hash % 5) * 9;
  const widthChoices: Array<'narrow' | 'standard' | 'wide'> = [
    'narrow',
    'standard',
    'standard',
    'wide',
  ];
  const widthVariant = widthChoices[hash % widthChoices.length];

  return {
    id: `book-${hash.toString(36)}`,
    rowNumber,
    originalTitle: title,
    originalAuthor: author,
    timestampRaw: fields.timestamp.trim(),
    submittedDate: ts.date,
    submittedDateLabel: ts.label,
    roundKey: ts.roundKey,
    roundLabel: ts.roundLabel,
    discordUsernameRaw: fields.discordUsername.trim(),
    discordKey: discord.key,
    discordDisplay: discord.display,
    title,
    author,
    pageCountRaw: fields.pageCount.trim(),
    pageCountLabel: formatPageCount(fields.pageCount),
    goodreadsLink: sanitizeExternalUrl(fields.goodreadsLink),
    kuRaw,
    isKU,
    audiobookRaw: fields.audiobook.trim(),
    hasAudiobook: audiobookParsed.hasAudiobook,
    audiobookLabel: audiobookParsed.label,
    tropesRaw: fields.tropes.trim(),
    tropes: parseTropes(fields.tropes),
    description: fields.description.trim(),
    stopChapter: fields.stopChapter.trim(),
    spineTone: SPINE_TONES[index % SPINE_TONES.length],
    heightOffset,
    widthVariant,
  };
}

/**
 * Applies a persisted localStorage edit override on top of a BookSubmission record,
 * recomputing all derived labels, filter flags, and sanitized URLs.
 */
export function applyBookEditOverride(
  book: BookSubmission,
  override: BookEditOverride | undefined
): BookSubmission {
  if (!override) return book;

  const title = override.title.trim() || book.title;
  const author = override.author.trim() || 'Unknown Author';
  const discord = normalizeDiscordUsername(override.discordUsername);
  const kuRaw = override.ku.trim();
  const isKU = kuRaw.toLowerCase().startsWith('yes');
  const audiobookParsed = parseAudiobook(override.audiobook);

  return {
    ...book,
    title,
    author,
    discordUsernameRaw: override.discordUsername.trim(),
    discordKey: discord.key,
    discordDisplay: discord.display,
    pageCountRaw: override.pageCount.trim(),
    pageCountLabel: formatPageCount(override.pageCount),
    stopChapter: override.stopChapter.trim(),
    goodreadsLink: sanitizeExternalUrl(override.goodreadsLink),
    kuRaw,
    isKU,
    audiobookRaw: override.audiobook.trim(),
    hasAudiobook: audiobookParsed.hasAudiobook,
    audiobookLabel: audiobookParsed.label,
    tropesRaw: override.tropes.trim(),
    tropes: parseTropes(override.tropes),
    description: override.description.trim(),
    isEdited: true,
  };
}

/**
 * Maps row 1 headers from Google Sheets ("Form Responses 2") into typed BookSubmission records.
 */
export function parseFormResponsesCSV(csvText: string): BookSubmission[] {
  const matrix = parseCSVMatrix(csvText);
  if (matrix.length < 2) return [];

  const headerRow = matrix[0].map((h) => h.trim().toLowerCase());

  const findColumn = (exactName: string, fallbackKeywords: string[]): number => {
    const exactIdx = headerRow.findIndex((h) => h === exactName.toLowerCase());
    if (exactIdx !== -1) return exactIdx;
    return headerRow.findIndex((h) =>
      fallbackKeywords.every((kw) => h.includes(kw.toLowerCase()))
    );
  };

  const colIndex = {
    timestamp: findColumn('Timestamp', ['timestamp']),
    discordUsername: findColumn('Discord Username', ['discord']),
    title: findColumn('Book Title', ['book title']),
    author: findColumn('Author', ['author']),
    pageCount: findColumn('Page Count', ['page']),
    goodreadsLink: findColumn('Goodreads Link', ['goodreads']),
    ku: findColumn('Confirmed on Kindle Unlimited (KU)?', ['kindle unlimited']),
    audiobook: findColumn('Audiobook Available?', ['audiobook']),
    tropes: findColumn('Tropes / Shelf Tags', ['tropes']),
    description: findColumn('Book Description', ['description']),
    stopChapter: findColumn('Stop Chapter', ['stop']),
  };

  const getCell = (row: string[], idx: number): string =>
    idx >= 0 && idx < row.length ? row[idx] : '';

  const books: BookSubmission[] = [];
  const seenIds = new Map<string, number>();

  for (let i = 1; i < matrix.length; i++) {
    const row = matrix[i];
    const title = getCell(row, colIndex.title).trim();
    if (!title) continue;

    const record = buildBookRecord(
      {
        timestamp: getCell(row, colIndex.timestamp),
        discordUsername: getCell(row, colIndex.discordUsername),
        title,
        author: getCell(row, colIndex.author),
        pageCount: getCell(row, colIndex.pageCount),
        goodreadsLink: getCell(row, colIndex.goodreadsLink),
        ku: getCell(row, colIndex.ku),
        audiobook: getCell(row, colIndex.audiobook),
        tropes: getCell(row, colIndex.tropes),
        description: getCell(row, colIndex.description),
        stopChapter: getCell(row, colIndex.stopChapter),
      },
      books.length,
      i + 1
    );

    const dupCount = seenIds.get(record.id) ?? 0;
    seenIds.set(record.id, dupCount + 1);
    if (dupCount > 0) {
      record.id = `${record.id}-${dupCount}`;
    }

    books.push(record);
  }

  return books;
}
