import topBooks from './topBooks.json';

export function getOpenLibraryCoverUrl(isbn) {
  const clean = (isbn || '').replace(/[^0-9Xx]/g, '');
  if (!clean) return '';
  return `https://covers.openlibrary.org/b/isbn/${clean}-L.jpg?default=false`;
}

export const STARTER_BOOKS = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    type: 'book',
    title: 'Dune',
    creator: 'Frank Herbert',
    year: 1965,
    category: 'Sci-Fi',
    isbn: '9780441172719',
    cover_url: getOpenLibraryCoverUrl('9780441172719'),
    source: 'Open Library',
    description:
      'Set on the desert planet Arrakis, Dune follows young Paul Atreides as his noble family navigates imperial betrayal, ecology, and destiny.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9780441172719' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=Dune+Frank+Herbert' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9780441172719' },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    type: 'book',
    title: 'Project Hail Mary',
    creator: 'Andy Weir',
    year: 2021,
    category: 'Sci-Fi',
    isbn: '9780593135204',
    cover_url: getOpenLibraryCoverUrl('9780593135204'),
    source: 'Open Library',
    description:
      'A lone astronaut wakes up aboard a spacecraft light-years from Earth with amnesia and an impossible scientific mission to save humanity.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9780593135204' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=Project+Hail+Mary' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9780593135204' },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    type: 'book',
    title: 'Atomic Habits',
    creator: 'James Clear',
    year: 2018,
    category: 'Productivity',
    isbn: '9780735211292',
    cover_url: getOpenLibraryCoverUrl('9780735211292'),
    source: 'Open Library',
    description:
      'An actionable framework for compounding tiny daily improvements into remarkable long-term results by redesigning systems and cues.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9780735211292' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=Atomic+Habits' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9780735211292' },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000004',
    type: 'book',
    title: 'The Creative Act: A Way of Being',
    creator: 'Rick Rubin',
    year: 2023,
    category: 'Creativity',
    isbn: '9780593652886',
    cover_url: getOpenLibraryCoverUrl('9780593652886'),
    source: 'Open Library',
    description:
      'Legendary music producer Rick Rubin distills decades of artistic intuition into calm meditations on noticing, craft, and creative courage.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9780593652886' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=The+Creative+Act+Rick+Rubin' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9780593652886' },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000005',
    type: 'book',
    title: '1984',
    creator: 'George Orwell',
    year: 1949,
    category: 'Classic',
    isbn: '9780451524935',
    cover_url: getOpenLibraryCoverUrl('9780451524935'),
    source: 'Open Library',
    description:
      'Winston Smith quietly rebels against the omnipresent surveillance state of Oceania in one of the most enduring dystopian novels ever written.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9780451524935' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=1984+George+Orwell' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9780451524935' },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000006',
    type: 'book',
    title: 'Sapiens: A Brief History of Humankind',
    creator: 'Yuval Noah Harari',
    year: 2014,
    category: 'History',
    isbn: '9780062316097',
    cover_url: getOpenLibraryCoverUrl('9780062316097'),
    source: 'Open Library',
    description:
      'A sweeping narrative tracing how Homo sapiens evolved from foraging bands to builders of empires, currencies, and global networks.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9780062316097' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=Sapiens+Harari' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9780062316097' },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000007',
    type: 'book',
    title: 'The Design of Everyday Things',
    creator: 'Don Norman',
    year: 2013,
    category: 'Design',
    isbn: '9780465050659',
    cover_url: getOpenLibraryCoverUrl('9780465050659'),
    source: 'Open Library',
    description:
      'A foundational guide to human-centered design exploring affordances, signifiers, mental models, and why great products feel effortless.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9780465050659' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=Design+of+Everyday+Things' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9780465050659' },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000008',
    type: 'book',
    title: 'Tomorrow, and Tomorrow, and Tomorrow',
    creator: 'Gabrielle Zevin',
    year: 2022,
    category: 'Fiction',
    isbn: '9780593321201',
    cover_url: getOpenLibraryCoverUrl('9780593321201'),
    source: 'Open Library',
    description:
      'Spanning thirty years of friendship, ambition, and heartbreak, two game designers build worlds together while navigating real life.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9780593321201' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=Tomorrow+and+Tomorrow+Gabrielle+Zevin' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9780593321201' },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000009',
    type: 'book',
    title: 'Deep Work',
    creator: 'Cal Newport',
    year: 2016,
    category: 'Productivity',
    isbn: '9781455586691',
    cover_url: getOpenLibraryCoverUrl('9781455586691'),
    source: 'Open Library',
    description:
      'Rules for focused success in a distracted world — why unbroken cognitive concentration is becoming both rarer and more valuable.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9781455586691' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=Deep+Work+Cal+Newport' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9781455586691' },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000010',
    type: 'book',
    title: 'Meditations',
    creator: 'Marcus Aurelius',
    year: 2003,
    category: 'Philosophy',
    isbn: '9780812968255',
    cover_url: getOpenLibraryCoverUrl('9780812968255'),
    source: 'Open Library',
    description:
      'Private reflections of Roman Emperor Marcus Aurelius on Stoic resilience, humility, duty, and staying grounded amidst chaos.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9780812968255' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=Meditations+Marcus+Aurelius' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9780812968255' },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000011',
    type: 'book',
    title: 'Kafka on the Shore',
    creator: 'Haruki Murakami',
    year: 2005,
    category: 'Literary Fiction',
    isbn: '9781400079278',
    cover_url: getOpenLibraryCoverUrl('9781400079278'),
    source: 'Open Library',
    description:
      'Two interwoven journeys — a runaway teenager and an elderly man who speaks with cats — collide in a surreal labyrinth of memory and myth.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9781400079278' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=Kafka+on+the+Shore' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9781400079278' },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000012',
    type: 'book',
    title: 'Piranesi',
    creator: 'Susanna Clarke',
    year: 2020,
    category: 'Fantasy',
    isbn: '9781635575637',
    cover_url: getOpenLibraryCoverUrl('9781635575637'),
    source: 'Open Library',
    description:
      'In an infinite House of statues and imprisoned tides, Piranesi journals every wonder until clues emerge of a forgotten world beyond.',
    links: [
      { label: 'Open Library', url: 'https://openlibrary.org/isbn/9781635575637' },
      { label: 'Goodreads', url: 'https://www.goodreads.com/search?q=Piranesi+Susanna+Clarke' },
      { label: 'Amazon', url: 'https://www.amazon.com/s?k=9781635575637' },
    ],
  },
];

export const STARTER_PODCASTS = [
  {
    id: '20000000-0000-4000-8000-000000000001',
    type: 'podcast',
    title: 'Huberman Lab',
    creator: 'Andrew Huberman',
    year: 2021,
    category: 'Science & Health',
    isbn: null,
    cover_url: '',
    source: 'YouTube',
    description:
      'Stanford neuroscientist Dr. Andrew Huberman breaks down neuroscience, sleep, focus, and actionable science-based tools for everyday life.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/@hubermanlab' },
      { label: 'Spotify', url: 'https://open.spotify.com/search/Huberman%20Lab' },
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    type: 'podcast',
    title: 'Lex Fridman Podcast',
    creator: 'Lex Fridman',
    year: 2018,
    category: 'AI & Philosophy',
    isbn: null,
    cover_url: '',
    source: 'YouTube',
    description:
      'Long-form conversations about artificial intelligence, science, history, philosophy, and the nature of consciousness and human connection.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/@lexfridman' },
      { label: 'Spotify', url: 'https://open.spotify.com/search/Lex%20Fridman%20Podcast' },
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000003',
    type: 'podcast',
    title: 'Acquired',
    creator: 'Ben Gilbert & David Rosenthal',
    year: 2015,
    category: 'Business & Tech',
    isbn: null,
    cover_url: '',
    source: 'YouTube',
    description:
      'Every company has a story. Exhaustively researched multi-hour deep dives into the playbooks behind the greatest companies in history.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/@AcquiredFM' },
      { label: 'Spotify', url: 'https://open.spotify.com/search/Acquired%20Podcast' },
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000004',
    type: 'podcast',
    title: 'Waveform: The MKBHD Podcast',
    creator: 'Marques Brownlee & Andrew Manganelli',
    year: 2019,
    category: 'Technology',
    isbn: null,
    cover_url: '',
    source: 'YouTube',
    description:
      'A tech podcast for gadget lovers and creators covering smartphones, cameras, EVs, silicon, and the business of consumer tech.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/@waveform' },
      { label: 'Spotify', url: 'https://open.spotify.com/search/Waveform%20MKBHD' },
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000005',
    type: 'podcast',
    title: 'Hardcore History',
    creator: 'Dan Carlin',
    year: 2006,
    category: 'History',
    isbn: null,
    cover_url: '',
    source: 'YouTube',
    description:
      'Cinematic, immersive storytelling exploring pivotal historical turning points through the human experiences of those who lived them.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/@dancarlinpod' },
      { label: 'Spotify', url: 'https://open.spotify.com/search/Dan%20Carlin%20Hardcore%20History' },
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000006',
    type: 'podcast',
    title: 'The Ezra Klein Show',
    creator: 'Ezra Klein',
    year: 2016,
    category: 'Culture & Ideas',
    isbn: null,
    cover_url: '',
    source: 'YouTube',
    description:
      'Thoughtful, probing interviews with authors, thinkers, and policymakers examining culture, technology, politics, and modern society.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/results?search_query=The+Ezra+Klein+Show' },
      { label: 'Spotify', url: 'https://open.spotify.com/search/The%20Ezra%20Klein%20Show' },
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000007',
    type: 'podcast',
    title: 'The Joe Rogan Experience',
    creator: 'Joe Rogan',
    year: 2009,
    category: 'Conversations',
    isbn: null,
    cover_url: '',
    source: 'YouTube',
    description:
      'Unscripted multi-hour conversations with comedians, scientists, athletes, musicians, and authors from across the cultural spectrum.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/@joerogan' },
      { label: 'Spotify', url: 'https://open.spotify.com/search/Joe%20Rogan%20Experience' },
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000008',
    type: 'podcast',
    title: "Conan O'Brien Needs a Friend",
    creator: "Conan O'Brien",
    year: 2018,
    category: 'Comedy',
    isbn: null,
    cover_url: '',
    source: 'YouTube',
    description:
      'Comedy legend Conan O’Brien sits down with actors, writers, and icons for hilarious, candid conversations about comedy and life.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/@teamcoco' },
      { label: 'Spotify', url: 'https://open.spotify.com/search/Conan%20O%27Brien%20Needs%20a%20Friend' },
    ],
  },
];

export const TOP_POPULAR_BOOKS = topBooks.map((b) => {
  const query = encodeURIComponent(`${b.t} ${b.a}`);
  const links = [
    { label: 'Open Library', url: `https://openlibrary.org${b.k}` },
    { label: 'Goodreads', url: `https://www.goodreads.com/search?q=${query}` },
    {
      label: 'Amazon',
      url: b.i
        ? `https://www.amazon.com/s?k=${b.i}`
        : `https://www.amazon.com/s?k=${query}`,
    },
  ];
  return {
    id: b.id,
    type: 'book',
    title: b.t,
    creator: b.a,
    year: b.y,
    category: b.c,
    isbn: b.i || null,
    cover_url: `https://covers.openlibrary.org/b/id/${b.cid}-L.jpg?default=false`,
    source: 'Open Library',
    description: `${b.t} by ${b.a}${b.y ? ` (${b.y})` : ''} — ${b.c}.`,
    links,
  };
});

export const STARTER_TED_TALKS = [
  {
    id: '30000000-0000-4000-8000-000000000001',
    type: 'podcast',
    title: 'Do schools kill creativity?',
    creator: 'Sir Ken Robinson',
    year: 2006,
    category: 'Creativity & Education',
    isbn: null,
    cover_url: 'https://i.ytimg.com/vi/iG9CE55wbtY/hqdefault.jpg',
    source: 'TED Talks',
    description:
      'Sir Ken Robinson makes an entertaining and profoundly moving case for creating an education system that nurtures rather than undermines creativity.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/watch?v=iG9CE55wbtY' },
      { label: 'TED', url: 'https://www.ted.com/search?q=Do+schools+kill+creativity' },
    ],
  },
  {
    id: '30000000-0000-4000-8000-000000000002',
    type: 'podcast',
    title: 'The power of vulnerability',
    creator: 'Brené Brown',
    year: 2010,
    category: 'Psychology & Connection',
    isbn: null,
    cover_url: 'https://i.ytimg.com/vi/iCvmsMzlF7o/hqdefault.jpg',
    source: 'TED Talks',
    description:
      'Researcher Brené Brown shares a deep insight from her research on human connection—how embracing vulnerability is the birthplace of joy, belonging, and courage.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/watch?v=iCvmsMzlF7o' },
      { label: 'TED', url: 'https://www.ted.com/search?q=The+power+of+vulnerability' },
    ],
  },
  {
    id: '30000000-0000-4000-8000-000000000003',
    type: 'podcast',
    title: 'How great leaders inspire action',
    creator: 'Simon Sinek',
    year: 2009,
    category: 'Leadership & Purpose',
    isbn: null,
    cover_url: 'https://i.ytimg.com/vi/qp0HIF3SfI4/hqdefault.jpg',
    source: 'TED Talks',
    description:
      'Simon Sinek introduces the Golden Circle—explaining why the most inspiring leaders and movements always start with Why.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/watch?v=qp0HIF3SfI4' },
      { label: 'TED', url: 'https://www.ted.com/search?q=How+great+leaders+inspire+action' },
    ],
  },
  {
    id: '30000000-0000-4000-8000-000000000004',
    type: 'podcast',
    title: 'Inside the mind of a master procrastinator',
    creator: 'Tim Urban',
    year: 2016,
    category: 'Productivity & Habits',
    isbn: null,
    cover_url: 'https://i.ytimg.com/vi/arj7oStGLkU/hqdefault.jpg',
    source: 'TED Talks',
    description:
      'With unforgettable humor and stick-figure illustrations, Tim Urban exposes the Instant Gratification Monkey and why long-term dreams need a deadline.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/watch?v=arj7oStGLkU' },
      { label: 'TED', url: 'https://www.ted.com/search?q=Inside+the+mind+of+a+master+procrastinator' },
    ],
  },
  {
    id: '30000000-0000-4000-8000-000000000005',
    type: 'podcast',
    title: 'What makes a good life? Lessons from the longest study on happiness',
    creator: 'Robert Waldinger',
    year: 2015,
    category: 'Well-being & Life',
    isbn: null,
    cover_url: 'https://i.ytimg.com/vi/8KkKuTCFvzI/hqdefault.jpg',
    source: 'TED Talks',
    description:
      'Drawing from Harvard’s 75-year study of adult development, psychiatrist Robert Waldinger reveals the clearest lesson on what truly keeps us happier and healthier.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/watch?v=8KkKuTCFvzI' },
      { label: 'TED', url: 'https://www.ted.com/search?q=What+makes+a+good+life+Robert+Waldinger' },
    ],
  },
  {
    id: '30000000-0000-4000-8000-000000000006',
    type: 'podcast',
    title: 'Grit: The power of passion and perseverance',
    creator: 'Angela Lee Duckworth',
    year: 2013,
    category: 'Mindset & Resilience',
    isbn: null,
    cover_url: 'https://i.ytimg.com/vi/H14bBuluwB8/hqdefault.jpg',
    source: 'TED Talks',
    description:
      'Psychologist Angela Lee Duckworth explains why grit—sustained passion and perseverance for long-term goals—predicts success far more than talent or IQ.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/watch?v=H14bBuluwB8' },
      { label: 'TED', url: 'https://www.ted.com/search?q=Grit+Angela+Duckworth' },
    ],
  },
  {
    id: '30000000-0000-4000-8000-000000000007',
    type: 'podcast',
    title: 'The happy secret to better work',
    creator: 'Shawn Achor',
    year: 2011,
    category: 'Positive Psychology',
    isbn: null,
    cover_url: 'https://i.ytimg.com/vi/fLJsdqxnZb0/hqdefault.jpg',
    source: 'TED Talks',
    description:
      'Psychologist Shawn Achor argues we have the happiness formula backward—happiness fuels success, not the other way around—and shares simple daily habits to rewire optimism.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/watch?v=fLJsdqxnZb0' },
      { label: 'TED', url: 'https://www.ted.com/search?q=The+happy+secret+to+better+work' },
    ],
  },
  {
    id: '30000000-0000-4000-8000-000000000008',
    type: 'podcast',
    title: 'How to speak so that people want to listen',
    creator: 'Julian Treasure',
    year: 2013,
    category: 'Communication',
    isbn: null,
    cover_url: 'https://i.ytimg.com/vi/eIho2S0ZahI/hqdefault.jpg',
    source: 'TED Talks',
    description:
      'Sound expert Julian Treasure breaks down the seven deadly sins of speaking and practical vocal habits that make your words more grounded, trustworthy, and empathetic.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/watch?v=eIho2S0ZahI' },
      { label: 'TED', url: 'https://www.ted.com/search?q=How+to+speak+so+that+people+want+to+listen' },
    ],
  },
  {
    id: '30000000-0000-4000-8000-000000000009',
    type: 'podcast',
    title: 'Your body language may shape who you are',
    creator: 'Amy Cuddy',
    year: 2012,
    category: 'Confidence & Presence',
    isbn: null,
    cover_url: 'https://i.ytimg.com/vi/Ks-_Mh1QhMc/hqdefault.jpg',
    source: 'TED Talks',
    description:
      'Social psychologist Amy Cuddy explores how posture and presence influence confidence, self-perception, and showing up authentically in high-stakes moments.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/watch?v=Ks-_Mh1QhMc' },
      { label: 'TED', url: 'https://www.ted.com/search?q=Your+body+language+may+shape+who+you+are' },
    ],
  },
  {
    id: '30000000-0000-4000-8000-000000000010',
    type: 'podcast',
    title: 'My philosophy for a happy life',
    creator: 'Sam Berns',
    year: 2013,
    category: 'Life Philosophy',
    isbn: null,
    cover_url: 'https://i.ytimg.com/vi/36m1o-tM05g/hqdefault.jpg',
    source: 'TED Talks',
    description:
      'In one of the most deeply moving TEDx talks ever recorded, Sam Berns shares three principles for living bravely, focusing on what you can do, and never missing a party.',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/watch?v=36m1o-tM05g' },
      { label: 'TED', url: 'https://www.ted.com/search?q=Sam+Berns+philosophy+happy+life' },
    ],
  },
];

export const STARTER_CATALOG = [
  ...STARTER_BOOKS,
  ...TOP_POPULAR_BOOKS,
  ...STARTER_PODCASTS,
  ...STARTER_TED_TALKS,
];

export const YOUTUBE_PODCAST_DIRECTORY = [
  {
    title: 'The Diary Of A CEO',
    creator: 'Steven Bartlett',
    year: 2017,
    category: 'Business & Mindset',
    description: 'Unfiltered conversations with world-class founders, scientists, and thinkers on resilience, health, and success.',
    channelUrl: 'https://www.youtube.com/@TheDiaryOfACEO',
  },
  {
    title: 'Modern Wisdom',
    creator: 'Chris Williamson',
    year: 2018,
    category: 'Psychology & Culture',
    description: 'Lessons from the greatest thinkers on the planet covering psychology, habits, relationships, and modern life.',
    channelUrl: 'https://www.youtube.com/@ChrisWillx',
  },
  {
    title: 'Darknet Diaries',
    creator: 'Jack Rhysider',
    year: 2017,
    category: 'Cybersecurity & True Crime',
    description: 'True stories from the dark side of the Internet — hackers, breaches, red teams, and digital espionage.',
    channelUrl: 'https://www.youtube.com/@JackRhysider',
  },
  {
    title: 'The Tim Ferriss Show',
    creator: 'Tim Ferriss',
    year: 2014,
    category: 'Performance & Craft',
    description: 'Deconstructing world-class performers across investing, sports, art, and science to uncover routines and tactics.',
    channelUrl: 'https://www.youtube.com/@timferriss',
  },
  {
    title: 'Trash Taste',
    creator: 'Gigguk, The Anime Man & CDawgVA',
    year: 2020,
    category: 'Anime & Pop Culture',
    description: 'Weekly unfiltered banter about anime, manga, Japanese culture, travel stories, and creator life in Tokyo.',
    channelUrl: 'https://www.youtube.com/@TrashTaste',
  },
  {
    title: 'All-In Podcast',
    creator: 'Chamath, Jason, Sacks & Friedberg',
    year: 2020,
    category: 'Tech & Markets',
    description: 'Silicon Valley investors debate technology, macroeconomics, startups, and global politics.',
    channelUrl: 'https://www.youtube.com/@allin',
  },
  {
    title: 'The Rest Is History',
    creator: 'Tom Holland & Dominic Sandbrook',
    year: 2020,
    category: 'History',
    description: 'Witty, deeply researched narrative series unpacking world history from ancient Rome to modern revolutions.',
    channelUrl: 'https://www.youtube.com/@TheRestIsHistoryPod',
  },
  {
    title: 'Founders',
    creator: 'David Senra',
    year: 2016,
    category: 'Biographies & Business',
    description: 'Notes and distilled lessons from hundreds of biographies of history’s greatest entrepreneurs and builders.',
    channelUrl: 'https://www.youtube.com/@FoundersPodcast',
  },
  {
    title: '99% Invisible',
    creator: 'Roman Mars',
    year: 2010,
    category: 'Design & Architecture',
    description: 'Stories about the unnoticed architecture, graphic design, and infrastructure that shape our everyday world.',
    channelUrl: 'https://www.youtube.com/results?search_query=99+percent+invisible+podcast',
  },
  {
    title: 'Syntax.fm',
    creator: 'Wes Bos & Scott Tolinski',
    year: 2017,
    category: 'Web Development',
    description: 'Tasty web development treats covering TypeScript, React, CSS, tooling, and full-stack engineering.',
    channelUrl: 'https://www.youtube.com/@syntaxfm',
  },
];

export const CURATED_STARTER_LISTS = [
  {
    id: 'curated-scifi-odysseys',
    isCurated: true,
    name: 'Essential Mind-Bending Fiction',
    description: 'Desert empires, lone astronauts, infinite labyrinths, and unforgettable worlds to get lost in.',
    item_ids: [
      '10000000-0000-4000-8000-000000000001',
      '10000000-0000-4000-8000-000000000002',
      '10000000-0000-4000-8000-000000000008',
      '10000000-0000-4000-8000-000000000011',
      '10000000-0000-4000-8000-000000000012',
    ],
  },
  {
    id: 'curated-deep-listen-queue',
    isCurated: true,
    name: 'Deep-Dive Podcasts for Long Walks',
    description: 'Long-form episodes across neuroscience, technology, company histories, and big ideas.',
    item_ids: [
      '20000000-0000-4000-8000-000000000001',
      '20000000-0000-4000-8000-000000000002',
      '20000000-0000-4000-8000-000000000003',
      '20000000-0000-4000-8000-000000000005',
    ],
  },
  {
    id: 'curated-lifechanging-tedtalks',
    isCurated: true,
    name: 'Impactful, Life-Changing TED Talks',
    description: 'Essential talks on creativity, vulnerability, purpose, grit, happiness, and living fully.',
    item_ids: [
      '30000000-0000-4000-8000-000000000001',
      '30000000-0000-4000-8000-000000000002',
      '30000000-0000-4000-8000-000000000003',
      '30000000-0000-4000-8000-000000000005',
      '30000000-0000-4000-8000-000000000010',
    ],
  },
];
