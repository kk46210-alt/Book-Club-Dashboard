import React from 'react';
import { BookOpen, User } from 'lucide-react';
import type { LibraryCardMember } from '../types/book';

interface LibraryCardsProps {
  members: LibraryCardMember[];
  selectedMemberKey: string | null;
  onSelectMember: (memberKey: string) => void;
}

export const LibraryCards: React.FC<LibraryCardsProps> = ({
  members,
  selectedMemberKey,
  onSelectMember,
}) => {
  return (
    <section aria-labelledby="library-cards-heading" className="mt-8 sm:mt-10">
      {/* Section Header */}
      <div className="mb-4 sm:mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <User className="h-5 w-5 text-[#d7c4a5] shrink-0" aria-hidden="true" />
          <h2
            id="library-cards-heading"
            className="font-serif text-lg sm:text-xl font-bold tracking-[0.04em] text-[#f4ece0]"
          >
            LIBRARY CARDS
          </h2>
        </div>

        <span className="text-xs font-medium text-[#96ab9e] tabular-nums">
          {members.length} {members.length === 1 ? 'member' : 'members'}
        </span>
      </div>

      {members.length === 0 ? (
        <div className="rounded-2xl border border-[#2a4236] bg-[#182921] p-6 text-center text-sm text-[#9ab0a2]">
          No library cards for this round yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {members.map((member) => {
            const isSelected = selectedMemberKey === member.key;
            const bookCountText = member.count === 1 ? '1 book' : `${member.count} books`;

            return (
              <button
                key={member.key}
                type="button"
                onClick={() => onSelectMember(member.key)}
                aria-pressed={isSelected}
                className={`group relative flex min-h-[138px] flex-col justify-between rounded-2xl border p-4 sm:p-5 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4d5bc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121f19] ${
                  isSelected
                    ? 'border-[#d9cbb3] bg-[#1f362b] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.65)] -translate-y-0.5'
                    : 'border-[#2c4538] bg-[#182921] hover:border-[#4b6f5c] hover:bg-[#1d3228] hover:-translate-y-0.5'
                }`}
              >
                {/* Top Row: LIBRARY CARD + small book icon */}
                <div className="flex w-full items-center justify-between border-b border-[#2a4236] pb-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9cb3a4]">
                    LIBRARY CARD
                  </span>
                  <BookOpen
                    className={`h-3.5 w-3.5 transition-colors ${
                      isSelected ? 'text-[#e7d8be]' : 'text-[#7f9a89] group-hover:text-[#d7c4a5]'
                    }`}
                    aria-hidden="true"
                  />
                </div>

                {/* Middle: Member @username */}
                <div className="my-3">
                  <p className="truncate font-serif text-lg sm:text-xl font-bold tracking-[0.01em] text-[#f5ede0]">
                    {member.displayUsername}
                  </p>
                </div>

                {/* Bottom Row: Submitted + dark count pill */}
                <div className="flex w-full items-center justify-between border-t border-[#263c31] pt-2.5">
                  <span className="text-xs font-medium text-[#98aea0]">
                    {isSelected ? 'Filtering shelf' : 'Submitted'}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                      isSelected
                        ? 'bg-[#d9cbb3] text-[#16261e]'
                        : 'border border-[#2b4437] bg-[#121f19] text-[#e4d5bc]'
                    }`}
                  >
                    {bookCountText}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
