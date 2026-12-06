// state.js — the whole game state: flags, inventory, click count, selection.
// Nothing in the scene's art ever changes. What changes is what the player
// understands, and that lives here, as flags set by examining things twice.

export const PAYOFF_IDS = ['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12'];

export function createState() {
  return {
    flags: new Set(),
    payoffs: new Set(),
    inventory: [],        // item ids: 'glove' | 'stub' — exactly two objects, ever
    selectedItem: null,   // inventory item the player is holding up
    clicks: 0,
    ended: false,
    boardBlank: false,
  };
}

export function hasFlag(state, flag) { return state.flags.has(flag); }
export function setFlag(state, flag) { state.flags.add(flag); }

export function firePayoff(state, id) { state.payoffs.add(id); }
export function payoffDone(state, id) { return state.payoffs.has(id); }

export function takeItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}
export function hasItem(state, item) { return state.inventory.includes(item); }
export function dropItem(state, item) {
  state.inventory = state.inventory.filter((held) => held !== item);
  if (state.selectedItem === item) state.selectedItem = null;
}
