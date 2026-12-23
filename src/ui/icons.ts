/** Small painted emblems, drawn as inline SVG in the colours of the album. */
const svg = (body: string, box = '0 0 32 32'): string => `<svg viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`;
const O = 'stroke="#2d2320" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"';

export const GOOD_ICONS: readonly string[] = [
  // silk: a bolt with a loose end
  `<g ${O}><path d="M5 10q11-5 20 0l0 12q-9-5-20 0z" fill="#d98c8c"/><ellipse cx="25" cy="16" rx="3.5" ry="6" fill="#f3c9c0"/><path d="M5 10v12q0 6 9 6l-3-4q-4-1-3-6" fill="#d98c8c"/><path d="M10 12v7M16 11v7" stroke="#c79a3b"/></g>`,
  // spice: an open sack
  `<g ${O}><path d="M8 13q-6 8-3 14q11 4 22 0q3-6-3-14z" fill="#d9b886"/><ellipse cx="16" cy="13" rx="9" ry="3.6" fill="#c4452d"/><path d="M11 12q5-9 10 0q-5 2-10 0z" fill="#e0a02c"/></g>`,
  // tea: pressed bricks and a leaf
  `<g ${O}><path d="M4 18l12-5l12 5v7l-12 5l-12-5z" fill="#8a5a37"/><path d="M4 18l12 5l12-5M16 23v7" fill="none"/><path d="M15 13q-7-2-6-10q8 0 6 10zq2-7 9-8q0 7-9 8z" fill="#6f8f4e"/></g>`,
  // porcelain: a blue and white jar
  `<g ${O}><path d="M12 4h8l-1 5q8 4 7 11q-1 7-5 9h-10q-4-2-5-9q-1-7 7-11z" fill="#fbf5e4"/><path d="M7 18q4-4 9 0t9 0M9 24q4-3 7 0t7 0" fill="none" stroke="#22478c" stroke-width="1.8"/><path d="M11 4h10" stroke-width="2.4"/></g>`,
  // glass: a slender ewer
  `<g ${O}><path d="M14 3h5l-2 4v5q7 3 6 10q-1 6-7 7q-6-1-7-7q-1-7 6-10V7z" fill="#8fd0cc"/><path d="M23 17q6-6-3-9" fill="none"/><path d="M12 19q1-4 4-5" stroke="#fbf5e4" stroke-width="2" fill="none"/><path d="M11 29h10" stroke-width="2.4"/></g>`,
  // carpet
  `<g ${O}><path d="M6 5h20v22H6z" fill="#c4452d"/><path d="M9 8h14v16H9z" fill="#22478c"/><path d="M16 10l5 6l-5 6l-5-6z" fill="#e0a02c"/><circle cx="16" cy="16" r="1.6" fill="#f7ecd0"/><path d="M8 2v3M12 2v3M16 2v3M20 2v3M24 2v3M8 27v3M12 27v3M16 27v3M20 27v3M24 27v3"/></g>`,
  // tack: a saddle
  `<g ${O}><path d="M4 12q3-7 8-4q4 5 8 2q3-6 8-2q-1 8-6 10H10q-5-1-6-6z" fill="#8a5a37"/><path d="M9 17h14l-2 7H11z" fill="#2f9c95"/><path d="M13 24v3a3 3 0 0 0 6 0v-3" fill="none" stroke="#c79a3b" stroke-width="2"/></g>`,
  // lapis
  `<g ${O}><path d="M7 14l6-9l10 2l4 11l-7 10l-10-2z" fill="#22478c"/><path d="M13 5l2 10l12 3M15 15l-5 11M15 15L7 14" fill="none" stroke="#6f8fd0"/><path d="M11 12l1 1M20 12l1 1M18 22l1 1" stroke="#efd27a" stroke-width="2"/></g>`,
].map((b) => svg(b));

export const ICON = {
  gold: svg(`<g ${O}><circle cx="16" cy="16" r="11" fill="#e8c35a"/><circle cx="16" cy="16" r="7" fill="none"/><path d="M16 11l1.5 3.5l3.5 1.5l-3.500 1.500L16 21l-1.500-3.500L11 16l3.500-1.500z" fill="#c79a3b"/></g>`),
  day: svg(`<g ${O}><circle cx="16" cy="16" r="6.500" fill="#e0a02c"/><path d="M16 3v4M16 25v4M3 16h4M25 16h4M7 7l3 3M22 22l3 3M7 25l3-3M22 10l3-3" fill="none"/></g>`),
  food: svg(`<g ${O}><path d="M11 9q-9 10-5 17q10 5 20 0q4-7-5-17z" fill="#c9a06a"/><path d="M11 9l-2-5q7 3 14 0l-2 5z" fill="#d9b886"/><path d="M16 15q-4 6 0 8q4-2 0-8z" fill="#2f9c95"/></g>`),
  camel: svg(`<path ${O} fill="#b98a55" d="M3 18q0-5 3-5q2-7 5-2q3 4 5 0q3-6 5 0q1 3 3 0q0-6 4-6l4 3l-3 2q-1 8-6 10l1 9h-2l-3-8h-9l-3 8H4l2-9q-3-1-3-2z"/>`),
  morale: svg(`<g ${O}><path d="M16 3q9 9 7 17q-2 8-7 8t-7-8q-2-8 7-17z" fill="#c4452d"/><path d="M16 14q5 5 3 9q-3 4-6 0q-2-4 3-9z" fill="#efd27a"/></g>`),
  guard: svg(`<g ${O}><circle cx="16" cy="16" r="12" fill="#22478c"/><circle cx="16" cy="16" r="7.500" fill="#c79a3b"/><circle cx="16" cy="16" r="3" fill="#f7ecd0"/></g>`),
  pause: svg(`<path d="M11 8v16M21 8v16" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`),
  snow: svg(`<path d="M16 4v24M6 10l20 12M26 10L6 22" fill="none" stroke="#22478c" stroke-width="2.400" stroke-linecap="round"/>`),
  desert: svg(`<g ${O}><path d="M2 27q8-13 15-6q6-10 13 6z" fill="#e8c47e"/><circle cx="23" cy="8" r="4.500" fill="#e0a02c"/></g>`),
  valley: svg(`<g ${O}><path d="M2 27l7-13l6 9l6-12l9 16z" fill="#8fae7a"/><path d="M9 29q5-4 9 0t9-2" fill="none" stroke="#2f7f9a" stroke-width="2.200"/></g>`),
  pass: svg(`<g ${O}><path d="M2 27L12 7l5 9l4-7l9 18z" fill="#a9a3c4"/><path d="M8 15l4-8l4 7l-4-1zM18 14l3-5l3 6l-3-1z" fill="#fbf5e4"/></g>`),
};

const face = (hat: string, coat: string, extra = ''): string => svg(`<g ${O}><circle cx="16" cy="16" r="15" fill="#f7ecd0"/><path d="M6 28q2-10 10-10t10 10q-10 5-20 0z" fill="${coat}"/><circle cx="16" cy="14" r="6" fill="#e6b890"/><path d="M14 14h.1M19 14h.1" stroke-width="2"/>${hat}${extra}</g>`);
export const COMPANION_ICONS: readonly string[] = [
  face('<path d="M8 10q8-11 16 0q-8-3-16 0z" fill="#fbf5e4"/><circle cx="16" cy="4.500" r="2" fill="#c4452d"/>', '#22478c'),
  face('<path d="M9 11q7-10 14 0z" fill="#6f8f4e"/>', '#8a5a37', '<path d="M23 20q5-4 6 1q-1 5-5 4z" fill="#8a5a37"/>'),
  face('<path d="M8 17q-2-14 8-14t8 14q-2-7-8-7t-8 7z" fill="#2f9c95"/>', '#fbf5e4', '<path d="M14 24h4M16 22v4" stroke="#c4452d" stroke-width="2"/>'),
  face('<path d="M9 10q7-8 14 0z" fill="#c4452d"/>', '#8a3f6a', '<path d="M12 17q4 8 8 0q-4 2-8 0z" fill="#d9d0c0"/>'),
  face('<path d="M5 11l11-8l11 8z" fill="#d9b56a"/>', '#6f8f4e'),
];
