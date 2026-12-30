export type SpineTone = 'forest' | 'terracotta' | 'cream' | 'sage' | 'espresso';

export interface BookSubmission {
  id: string;
  rowNumber: number;
  originalTitle: string;
  originalAuthor: string;
  timestampRaw: string;
  submittedDate: Date | null;
  submittedDateLabel: string;
  roundKey: string;
  roundLabel: string;
  discordUsernameRaw: string;
  discordKey: string;
  discordDisplay: string;
  title: string;
  author: string;
  pageCountRaw: string;
  pageCountLabel: string;
  goodreadsLink: string;
  kuRaw: string;
  isKU: boolean;
  audiobookRaw: string;
  hasAudiobook: boolean;
  audiobookLabel: string;
  tropesRaw: string;
  tropes: string[];
  description: string;
  stopChapter: string;
  spineTone: SpineTone;
  heightOffset: number;
  widthVariant: 'narrow' | 'standard' | 'wide';
  isEdited?: boolean;
}

export interface BookEditOverride {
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
  updatedAt: string;
}

export interface CustomMonth {
  key: string;
  label: string;
  createdAt: string;
}

export interface LibraryCardMember {
  key: string;
  displayUsername: string;
  count: number;
}

export interface RoundOption {
  key: string;
  label: string;
  count: number;
  isAll?: boolean;
  isCustom?: boolean;
}
