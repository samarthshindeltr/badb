/**
 * Central configuration for BAD BARAATIS.
 *
 * All unverified / poster-absent details (event year, ticket pricing, availability,
 * map destination URL, District link, social links, contact info) are isolated here
 * so they can be updated in a single place without touching UI components.
 */

export const eventConfig = {
  brand: {
    name: 'BAD BARAATIS',
    subtitle: 'THE ART OF BARAATI MADNESS',
    tagline: "NOT A WEDDING, IT'S A VIBE.",
    shortMonogram: 'BB',
  },

  poster: {
    // Exact unmodified uploaded BAD BARAATIS poster (720x1280 original JPEG)
    src: '/assets/bad-baraatis-poster.jpg',
    alt: "BAD BARAATIS — The Art of Baraati Madness official event poster. Not a wedding, it's a vibe. 23rd January, 4 PM onwards at Bombay House Club, Hinjewadi. Dance floor, photobooth, fun games. Get tickets on District (www.district.in).",
  },

  schedule: {
    // Display strings matching the original poster exactly
    dateDisplay: '23RD JANUARY',
    timeDisplay: '4 PM ONWARDS',
    // Configurable event year (poster does not specify a year; set to upcoming January)
    eventYear: 2027,
    // 1-indexed month (1 = January), day of month, 24h hour/minute (local IST +05:30)
    month: 1,
    day: 23,
    hour: 16,
    minute: 0,
    timezoneOffset: '+05:30',
    yearNote: 'Year configurable in src/config/eventConfig.js',
  },

  venue: {
    name: 'BOMBAY HOUSE CLUB',
    area: 'HINJEWADI',
    fullDisplay: 'BOMBAY HOUSE CLUB, HINJEWADI',
    // Optional genuine venue image path (leave empty when no verified venue asset exists)
    imageSrc: '',
    // Optional street address (do not invent an unverified address)
    address: '',
    // Google Maps link opening Bombay House Club, Hinjewadi (replace with exact pinned maps.app.goo.gl link if desired)
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bombay+House+Club,+Hinjewadi',
    description:
      'Set the stage for baraati madness at Bombay House Club, Hinjewadi. Confirmed venue details and directions link can be configured in eventConfig.js.',
  },

  experiences: [
    {
      id: 'dance-floor',
      title: 'DANCE FLOOR',
      icon: 'music',
      badge: 'Highlight 01',
      shortDescription:
        'High-energy baraati madness on the dance floor — bring your crew and own the floor from 4 PM onwards.',
      details: [
        'Dedicated dance floor experience featured on the official BAD BARAATIS poster.',
        'Starts from 4 PM onwards on 23rd January at Bombay House Club, Hinjewadi.',
        'Setlist, DJ lineup, and floor timings can be updated here once officially announced.',
      ],
      note: 'Only confirmed poster details are listed above.',
    },
    {
      id: 'photobooth',
      title: 'PHOTOBOOTH',
      icon: 'camera',
      badge: 'Highlight 02',
      shortDescription:
        'Strike your best baraati pose — capture the vibe with friends and take home frames worth remembering.',
      details: [
        'Interactive photobooth experience featured on the official BAD BARAATIS poster.',
        'Click the card button to trigger a live camera-flash preview right on the page.',
        'Props, booth timings, and print options can be updated here once officially announced.',
      ],
      note: 'Only confirmed poster details are listed above.',
    },
    {
      id: 'fun-games',
      title: 'FUN GAMES',
      icon: 'dices',
      badge: 'Highlight 03',
      shortDescription:
        'Friendly chaos, playful challenges, and unforgettable baraat moments designed to keep the energy high.',
      details: [
        'Fun games experience featured on the official BAD BARAATIS poster.',
        'Built for groups, friends, and everyone stepping into the baraati vibe.',
        'Specific game rules and schedules can be updated here once officially announced.',
      ],
      note: 'Only confirmed poster details are listed above.',
    },
  ],

  tickets: {
    currencySymbol: '₹',
    currencyCode: 'INR',
    isDemoPricing: true,
    maxPerOrder: 10,
    demoBanner:
      'Frontend demonstration only — displayed prices and availability are editable placeholders. No real booking or payment is processed.',
    categories: [
      {
        id: 'male-entry',
        name: 'Male Entry',
        price: 799,
        enabled: true,
        availability: 'Placeholder — Check District',
        availableFlag: true,
        description:
          'Configurable placeholder entry tier for male guests. Replace price, inclusions, and status once finalized.',
        tag: 'Entry Pass',
      },
      {
        id: 'female-entry',
        name: 'Female Entry',
        price: 599,
        enabled: true,
        availability: 'Placeholder — Check District',
        availableFlag: true,
        description:
          'Configurable placeholder entry tier for female guests. Replace price, inclusions, and status once finalized.',
        tag: 'Entry Pass',
      },
      {
        id: 'general-entry',
        name: 'General Entry',
        price: 699,
        enabled: true,
        availability: 'Placeholder — Editable Tier',
        availableFlag: true,
        description:
          'Optional general entry category (toggle via enabled flag in eventConfig.js). Replace price and details once finalized.',
        tag: 'Flexible Pass',
      },
    ],
  },

  links: {
    // District URL printed directly on the uploaded poster (www.district.in)
    districtUrl: 'https://www.district.in',
    districtLabel: 'GET TICKETS ON DISTRICT',
    districtDisplay: 'www.district.in',
    // Instagram placeholder
    instagramUrl: '',
    instagramHandle: '@badbaraatis (placeholder)',
    // Contact placeholder
    contactEmail: '',
    contactPhone: '',
    contactNote: 'Official contact details will be added here.',
  },

  faqs: [
    {
      id: 'what-is',
      question: 'What is BAD BARAATIS?',
      answer:
        'BAD BARAATIS — "The Art of Baraati Madness" — is an event with the tagline "NOT A WEDDING, IT\'S A VIBE." It celebrates the energy, madness, and spirit of an Indian baraat without actually being a wedding.',
    },
    {
      id: 'when',
      question: 'When is the event?',
      answer:
        'The event takes place on 23rd January, 4 PM onwards. Because the poster does not specify a year, the countdown year is configurable in src/config/eventConfig.js.',
    },
    {
      id: 'where',
      question: 'Where is the event?',
      answer:
        'BAD BARAATIS is hosted at Bombay House Club, Hinjewadi. A verified Google Maps destination link and exact street address can be added in src/config/eventConfig.js.',
    },
    {
      id: 'how-to-book',
      question: 'How can I book tickets?',
      answer:
        'The official poster directs guests to "GET TICKETS ON DISTRICT." This website also includes an interactive frontend ticket-booking demonstration for previewing categories, quantities, and booking summary before backend or District integration.',
    },
    {
      id: 'ticket-categories',
      question: 'Which ticket categories are available?',
      answer:
        'The booking interface supports configurable categories including Male Entry, Female Entry, and General Entry (which can be toggled on or off). Prices and availability shown right now are editable placeholders pending official release.',
    },
    {
      id: 'activities',
      question: 'What activities are included?',
      answer:
        'Confirmed experiences from the official poster are Dance Floor, Photobooth, and Fun Games.',
    },
  ],
};

/**
 * Computes the target Date object for the configured event schedule.
 */
export function getEventTargetDate() {
  const { eventYear, month, day, hour, minute, timezoneOffset } = eventConfig.schedule;
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  const min = String(minute).padStart(2, '0');
  return new Date(`${eventYear}-${mm}-${dd}T${hh}:${min}:00${timezoneOffset}`);
}

export function formatCurrency(amount) {
  return `${eventConfig.tickets.currencySymbol}${Number(amount || 0).toLocaleString('en-IN')}`;
}
