// main.js — wiring: clicks and keys in, story out. Also the one chime the
// game owns (the announcement speaker, played through WebAudio, no files),
// and the ?stage= presets used only to take the entry's screenshots.

import { createState } from './state.js';
import { ACTIONS, OPENING_LINE } from './story.js';
import { buildHotspots, showDialogue, renderInventory, renderNotebook, renderStatus, bounceHotspot } from './render.js';
import { getLang, setLang, tr } from './lang.js';

const state = createState();
let audioContext = null;

function playChime() {
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    const now = audioContext.currentTime;
    [659.25, 523.25].forEach((frequency, i) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.12, now + i * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.35 + 0.5);
      osc.connect(gain).connect(audioContext.destination);
      osc.start(now + i * 0.35); osc.stop(now + i * 0.35 + 0.55);
    });
  } catch { /* sound is a garnish; the story is the meal */ }
}

let currentLine = OPENING_LINE;
function refresh(line) {
  if (line) { currentLine = line; showDialogue(line); }
  renderInventory(state, selectItem);
  renderNotebook(state);
  renderStatus(state);
}

function perform(id) {
  const action = ACTIONS[id];
  if (!action || state.ended) return null;
  state.clicks += 1;
  bounceHotspot(id);
  const line = action(state);
  if (line.chime) playChime();
  if (line.notebook) document.getElementById('notebook').hidden = false;
  refresh(line);
  return line;
}

function selectItem(item) {
  state.selectedItem = state.selectedItem === item ? null : item;
  renderInventory(state, selectItem);
}

buildHotspots(document.getElementById('spots'), perform);

const ENDING_TEXT_EN = document.getElementById('ending-text').innerHTML;
function applyLang() {
  const ja = getLang() === 'ja';
  document.documentElement.lang = ja ? 'ja' : 'en';
  document.getElementById('tagline').textContent = tr('An unmanned station, on its last day. Nothing here changes — except what it means.');
  document.getElementById('spots-toggle').textContent = tr(document.body.classList.contains('show-spots') ? 'Hide hotspots' : 'Show hotspots');
  document.getElementById('notebook-toggle').textContent = tr('Notebook (N)');
  document.getElementById('restart').textContent = tr('Restart');
  document.getElementById('lang-toggle').textContent = ja ? 'EN' : '日本語';
  document.getElementById('inventory-label').textContent = tr('INVENTORY');
  document.getElementById('notebook-title').textContent = tr('Your notebook — things that do not add up, yet');
  document.getElementById('blank-board').textContent = tr('— the board is blank —');
  document.getElementById('ending-text').innerHTML = ja
    ? '3つの対がすべて返された。4人掛けのベンチに、4人。<br>最終列車はもともと来なかったし、誰もそれを必要としなかった。'
    : ENDING_TEXT_EN;
  document.getElementById('play-again').textContent = tr('Play again');
  for (const button of document.querySelectorAll('.spot')) {
    button.querySelector('.spot-label').textContent = tr(button.dataset.label);
  }
  showDialogue(currentLine);
  renderInventory(state, selectItem);
  renderNotebook(state);
  renderStatus(state);
}
document.getElementById('lang-toggle').addEventListener('click', () => {
  setLang(getLang() === 'ja' ? 'en' : 'ja');
  applyLang();
});
refresh(OPENING_LINE);
applyLang();

document.getElementById('notebook-toggle').addEventListener('click', () => {
  const panel = document.getElementById('notebook');
  panel.hidden = !panel.hidden;
});
document.getElementById('spots-toggle').addEventListener('click', (event) => {
  document.body.classList.toggle('show-spots');
  event.target.textContent = tr(document.body.classList.contains('show-spots') ? 'Hide hotspots' : 'Show hotspots');
});
document.getElementById('restart').addEventListener('click', () => location.reload());
document.getElementById('play-again').addEventListener('click', () => location.reload());
document.addEventListener('keydown', (event) => {
  if (event.key === 'n' || event.key === 'N') document.getElementById('notebook-toggle').click();
  if (event.key === 'h' || event.key === 'H') document.getElementById('spots-toggle').click();
});

// Screenshot staging: ?stage=cover | mid | end runs real actions through the
// same machine a player uses, so the screenshots are honest renders.
const stage = new URLSearchParams(location.search).get('stage');
const CANONICAL_ROUTE = [
  'shelf', 'gloves', 'sleeve', 'clock', 'timetable', 'clock', 'board', 'board',
  'visitorA', 'clock', 'visitorA', 'bench', 'payphone', 'visitorB', 'payphone', 'visitorB',
  'machine', 'board', 'machine', 'speaker', 'clock', 'door', 'shelf', 'door',
  'visitorC', 'gloves', 'visitorA', 'visitorC', 'desk', 'shelf', 'bench',
  'shelf', 'gloves', 'door', 'departure', 'departure',
];
function runRoute(upto) {
  CANONICAL_ROUTE.forEach((id, index) => {
    if (index >= upto) return;
    if (index === 17) state.selectedItem = 'stub';  // click 18: use the stub on the board photo
    if (index === 31) state.selectedItem = 'stub';  // click 32: return pair 1, sleeve + stub
    perform(id);
  });
}
if (new URLSearchParams(location.search).get('nb')) document.getElementById('notebook').hidden = false;
if (stage === 'cover') {
  perform('gloves'); perform('sleeve');
  document.body.classList.add('show-spots');
  showDialogue(OPENING_LINE);
} else if (stage === 'mid') {
  runRoute(10);
} else if (stage === 'end') {
  runRoute(35);
  document.getElementById('notebook').hidden = true;
}
