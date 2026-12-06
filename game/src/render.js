// render.js — everything that paints state onto the page: hotspot buttons,
// the dialogue box with its speaker portrait, the inventory strip, the
// notebook list, and the departure board going blank at the ending.

import { HOTSPOTS, ITEMS, NOTEBOOK_ROWS, SPEAKERS } from './world.js';
import { payoffDone, hasFlag } from './state.js';
import { tr, getLang } from './lang.js';

const ITEM_ART = { glove: 'assets/glove.png', stub: 'assets/stub.png' };

export function buildHotspots(container, onExamine) {
  for (const spot of HOTSPOTS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'spot';
    button.dataset.id = spot.id;
    button.setAttribute('aria-label', spot.label);
    button.dataset.label = spot.label;
    Object.assign(button.style, { left: spot.x + '%', top: spot.y + '%', width: spot.w + '%', height: spot.h + '%' });
    // Every sprite layer of this hotspot, at its exact place from the
    // composed illustration (positions are % of the hotspot's union rect).
    for (const layer of spot.layers) {
      const art = document.createElement('img');
      art.className = 'spot-art layer';
      art.src = `assets/layers/${layer.file}`;
      art.alt = '';
      art.draggable = false;
      Object.assign(art.style, {
        left: ((layer.x - spot.x) / spot.w * 100) + '%',
        top: ((layer.y - spot.y) / spot.h * 100) + '%',
        width: (layer.w / spot.w * 100) + '%',
        height: (layer.h / spot.h * 100) + '%',
      });
      button.appendChild(art);
    }
    const label = document.createElement('span');
    label.className = 'spot-label';
    label.textContent = tr(spot.label);
    button.appendChild(label);
    if (spot.id === 'departure') {
      // The board's rows are painted into the illustration; at the ending
      // the player wipes them by hand, so a slate panel the colour of the
      // board's face covers the rows (CSS: #scene.blank .departure-wipe).
      const wipe = document.createElement('span');
      wipe.className = 'departure-wipe';
      button.appendChild(wipe);
    }
    button.addEventListener('click', () => onExamine(spot.id));
    container.appendChild(button);
  }
}

export function showDialogue(line) {
  const speaker = SPEAKERS[line.speaker] || SPEAKERS.you;
  document.getElementById('speaker-name').textContent = tr(speaker.name);
  document.getElementById('dialogue-line').textContent = tr(line.text);
  const portrait = document.getElementById('portrait');
  portrait.style.background = speaker.tone;
  // The portrait letter is the speaker's initial in English (M, A, B, C, Y
  // for You). In Japanese the two word-based ones become a single kanji:
  // 男 for the man at the desk, 心 for the inner voice.
  const JA_INITIALS = { man: '男', you: '心' };
  portrait.textContent = getLang() === 'ja' ? (JA_INITIALS[line.speaker] ?? speaker.initial) : speaker.initial;
}

export function renderInventory(state, onSelect) {
  const wrap = document.getElementById('inventory-slots');
  wrap.innerHTML = '';
  for (let slotIndex = 0; slotIndex < 2; slotIndex++) {
    const item = state.inventory[slotIndex];
    const cell = document.createElement('button');
    cell.type = 'button';
    if (!item) {
      cell.className = 'slot empty';
      cell.textContent = tr('empty');
      cell.disabled = true;
    } else {
      cell.className = 'slot filled' + (state.selectedItem === item ? ' selected' : '');
      cell.title = tr(ITEMS[item].note);
      const icon = document.createElement('img');
      icon.className = 'slot-icon-img';
      icon.src = ITEM_ART[item];
      icon.alt = '';
      const name = document.createElement('span');
      name.textContent = tr(ITEMS[item].name);
      cell.append(icon, name);
      cell.addEventListener('click', () => onSelect(item));
    }
    wrap.appendChild(cell);
  }
}

export function renderNotebook(state) {
  const list = document.getElementById('notebook-rows');
  list.innerHTML = '';
  let shown = 0;
  for (const row of NOTEBOOK_ROWS) {
    if (!hasFlag(state, row.flag)) continue; // the notebook fills itself as you examine the room
    shown += 1;
    const li = document.createElement('li');
    li.textContent = tr(row.text);
    if (payoffDone(state, row.id)) li.className = 'done';
    list.appendChild(li);
  }
  if (!shown) {
    const li = document.createElement('li');
    li.textContent = tr('Nothing written yet. Examine the room — the notebook fills itself.');
    list.appendChild(li);
  }
  const order = document.getElementById('return-order');
  const done = ['PAIR1', 'PAIR2', 'PAIR3'].filter((flag) => hasFlag(state, flag)).length;
  order.textContent = payoffDone(state, 'F09')
    ? (getLang() === 'ja'
      ? `返す順序（メモより）: 1 袋＋半券 · 2 左手の手袋 · 3 鍵の半分ずつ — これまでに返した数: 3つ中 ${done}つ。`
      : `Return order (from the memos): 1 sleeve + stub · 2 the left gloves · 3 the key halves — returned so far: ${done} of 3.`)
    : tr('The return order is still hidden in the room. The memos on the board know it.');
}

export function bounceHotspot(id) {
  const button = document.querySelector(`.spot[data-id="${id}"]`);
  if (!button) return;
  button.classList.remove('bounce');
  void button.offsetWidth; // restart the hop even on a rapid second click
  button.classList.add('bounce');
}

export function renderStatus(state) {
  document.getElementById('click-counter').textContent = getLang() === 'ja' ? `${state.clicks} クリック` : `${state.clicks} click${state.clicks === 1 ? '' : 's'}`;
  document.getElementById('scene').classList.toggle('blank', state.boardBlank);
  if (state.ended) {
    document.getElementById('ending-stats').textContent = getLang() === 'ja' ? `${state.clicks} クリックで終了。最短ルートは36クリック。` : `Finished in ${state.clicks} clicks. The shortest possible route is 36.`;
    document.getElementById('ending').hidden = false;
  }
}
