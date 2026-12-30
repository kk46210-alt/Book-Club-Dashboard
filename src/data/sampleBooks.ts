import { buildBookRecord } from '../utils/csvParser';
import type { BookSubmission } from '../types/book';

/**
 * Fallback sample books shown when SHEET_CSV_URL is empty.
 * Includes varied Discord username casing/spacing, multi-paragraph descriptions,
 * KU & Audiobook combinations, and two monthly rounds to showcase every feature.
 */
export const SAMPLE_BOOKS: BookSubmission[] = [
  buildBookRecord(
    {
      timestamp: '12/18/2026 19:42:10',
      discordUsername: ' @moth_and_tea ',
      title: 'The Shadow of the Wind',
      author: 'Carlos Ruiz Zafón',
      pageCount: '487',
      goodreadsLink: 'https://www.goodreads.com/book/show/1232.The_Shadow_of_the_Wind',
      ku: 'No',
      audiobook: 'Yes',
      tropes: 'Gothic Mystery, Books About Books, Historical Fiction, Atmospheric, Slow Burn',
      description:
        'Barcelona, 1945: A city slowly heals in the aftermath of the Spanish Civil War, and Daniel, an antiquarian book dealer’s son who mourns the loss of his mother, finds solace in a mysterious book entitled The Shadow of the Wind, by one Julián Carax.\n\nBut when he sets out to find the author’s other works, he makes a shocking discovery: someone has been systematically destroying every copy of every book Carax has written. In fact, Daniel may have the last of Carax’s books in existence.\n\nSoon Daniel’s seemingly innocent quest opens a door into one of Barcelona’s darkest secrets—an epic story of murder, madness, and doomed love.',
      stopChapter: '~p. 244 (The City of Shadows)',
    },
    0
  ),
  buildBookRecord(
    {
      timestamp: '12/15/2026 14:11:05',
      discordUsername: 'cedar_pages',
      title: 'Piranesi',
      author: 'Susanna Clarke',
      pageCount: '272',
      goodreadsLink: 'https://www.goodreads.com/book/show/50202953-piranesi',
      ku: 'Yes (Confirmed)',
      audiobook: 'Yes',
      tropes: 'Magical Realism, Labyrinth, Mystery, Dark Academia, Unreliable Narrator',
      description:
        'Piranesi’s house is no ordinary building: its rooms are infinite, its corridors endless, its walls are lined with thousands upon thousands of statues, each one different from all the others. Within the labyrinth of halls an ocean is imprisoned; waves thunder up staircases, rooms are flooded in an instant.\n\nPiranesi explores the House, records the tides, and meets twice a week with the Other to help in his research into A Great and Secret Knowledge. Then evidence appears of another person, and a terrible truth begins to unravel.',
      stopChapter: '~p. 136 (Part Four)',
    },
    1
  ),
  buildBookRecord(
    {
      timestamp: '12/11/2026 21:05:33',
      discordUsername: 'Moth_And_Tea',
      title: 'The Bear and the Nightingale',
      author: 'Katherine Arden',
      pageCount: '323',
      goodreadsLink: 'https://www.goodreads.com/book/show/25489134-the-bear-and-the-nightingale',
      ku: 'Yes',
      audiobook: 'Yes',
      tropes: 'Winter Folklore, Historical Fantasy, Found Magic, Cozy Forest, Strong Heroine',
      description:
        'At the edge of the Russian wilderness, winter lasts most of the year and the snowdrifts grow taller than houses. Vasilisa doesn’t mind—she spends the winter nights huddled around the embers of a fire with her beloved siblings, listening to her nurse’s fairy tales.\n\nAfter Vasilisa’s mother dies, her father brings home a new wife from Moscow who forbids the family from honoring the household spirits. As crops fail and misfortune creeps closer from the dark woods, Vasya must call upon dangerous gifts she has long concealed.',
      stopChapter: '~p. 162 (Chapter 10)',
    },
    2
  ),
  buildBookRecord(
    {
      timestamp: '11/24/2026 16:30:00',
      discordUsername: '@fern_velvet',
      title: 'Babel: Or the Necessity of Violence',
      author: 'R.F. Kuang',
      pageCount: '545',
      goodreadsLink: 'https://www.goodreads.com/book/show/57945316-babel',
      ku: 'No',
      audiobook: 'Yes',
      tropes: 'Dark Academia, Historical Fantasy, Translation Magic, Found Family, Political Intrigue',
      description:
        '1828. Robin Swift, orphaned by cholera in Canton, is brought to London by the mysterious Professor Lovell. There, he trains for years in Latin, Ancient Greek, and Chinese, all in preparation for the day he’ll enroll in Oxford University’s prestigious Royal Institute of Translation—also known as Babel.\n\nBabel is the world’s center for translation and, more importantly, magic. Silver-working—the art of manifesting the meaning lost in translation using enchanted silver bars—has made the British Empire unparalleled in power. As Robin’s cohort uncovers the true cost of Babel’s empire, loyalty and conscience collide.',
      stopChapter: '~p. 270 (Book Three)',
    },
    3
  ),
  buildBookRecord(
    {
      timestamp: '11/19/2026 10:18:45',
      discordUsername: '@inkwell_jun',
      title: 'Emily Wilde’s Encyclopaedia of Faeries',
      author: 'Heather Fawcett',
      pageCount: '336',
      goodreadsLink: 'https://www.goodreads.com/book/show/60657589-emily-wilde-s-encyclopaedia-of-faeries',
      ku: 'Yes',
      audiobook: 'Unsure',
      tropes: 'Cozy Fantasy, Academic Rivals, Grumpy x Sunshine, Epistolary, Folklore',
      description:
        'Cambridge professor Emily Wilde is good at many things: she is the foremost expert on the study of faeries, a genius scholar, and a meticulous researcher writing the world’s first encyclopaedia of faerie lore. But she is not good at people.\n\nArriving in the remote northern village of Hrafnsvik to study the elusive Hidden Ones, Emily expects quiet solitude—until her impossibly charming academic rival, Wendell Bambleby, shows up and turns her fieldwork upside down.',
      stopChapter: '~p. 168 (December 14th entry)',
    },
    4
  ),
];
