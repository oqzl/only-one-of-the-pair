// world.js — the room's cast list: items, the notebook's foreshadowing
// rows and the speakers. The hotspots themselves live in hotspots.js,
// generated from the composed illustration's layer manifest.

import { HOTSPOTS } from './hotspots.js';
export { HOTSPOTS };

export const ITEMS = {
  glove: { name: 'Right glove', note: 'One glove. Right-handed. Somewhere there is a left one, kept on purpose.' },
  stub:  { name: 'Ticket stub', note: 'A stub from ten years ago, folded twice, kept inside an umbrella sleeve.' },
};

export const NOTEBOOK_ROWS = [
  { id: 'F01', flag: 'CLOCK_FAST', text: 'The clock is 7 minutes fast. On purpose, someone once decided.' },
  { id: 'F02', flag: 'TAGS', text: 'The claim tags are dated tomorrow. And the handwriting…' },
  { id: 'F03', flag: 'TWO_GLOVES', text: 'Two gloves on the shelf. Both right-handed. Not a pair.' },
  { id: 'F04', flag: 'STUB', text: 'A ticket stub inside the umbrella sleeve. Its date matches a photograph.' },
  { id: 'F05', flag: 'FOUR_SEATS', text: 'Four seats on the bench, worn evenly. Four regulars, not three.' },
  { id: 'F06', flag: 'CHIME', text: 'The chime played with no train due. Someone pressed it, at station time.' },
  { id: 'F07', flag: 'PHONE', text: 'She dialled the payphone from memory. There is no phone card.' },
  { id: 'F08', flag: 'ONE_DEST', text: 'The machine sells tickets to one station only. All three bought one.' },
  { id: 'F09', flag: 'MEMOS', text: 'Three memos, one conversation across the years. Read by date: the return order.' },
  { id: 'F10', flag: 'KEY', text: 'The warehouse key is tagged "one of a pair". The other half is broken, freshly.' },
  { id: 'F11', flag: 'NOTEBOOK', text: 'My notebook. My handwriting. The same hand as every claim tag.' },
  { id: 'F12', flag: 'BOARD_SEEN', text: 'One train on the board has no time. It never arrived, ten years ago.' },
];

export const SPEAKERS = {
  man:   { name: 'The man at the desk', tone: '#b3543f', initial: 'M' },
  a:     { name: 'Visitor A', tone: '#3f6fb5', initial: 'A' },
  b:     { name: 'Visitor B', tone: '#3f8f5f', initial: 'B' },
  c:     { name: 'Visitor C', tone: '#7a4fa3', initial: 'C' },
  you:   { name: 'You (thinking)', tone: '#555049', initial: 'Y' },
};
