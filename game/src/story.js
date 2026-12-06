// story.js — every examination, conversation and use, as a state machine.
// Design rules (from the foreshadowing table):
//   1. No payoff ever fires on a single click: each needs two flags from
//      different hotspots, so the player must re-examine things they own.
//   2. The first reading of every hotspot is a joke or a plain observation,
//      so the plant never looks like a plant.
//   3. The art never changes. Only the text changes.
// The shortest route through this machine is 36 clicks.

import { hasFlag, setFlag, firePayoff, payoffDone, takeItem, hasItem, dropItem } from './state.js';

function line(speaker, text, extra = {}) { return { speaker, text, ...extra }; }

export function examineClock(S) {
  if (hasFlag(S, 'A_SAID') && hasFlag(S, 'CLOCK_EXACT') && !payoffDone(S, 'F01')) {
    firePayoff(S, 'F01');
    return line('you', 'Wait. She said she arrived on the 3:12. There is no 3:12 — not in real time. By this clock, 3:12 is 3:05, and the 3:05 was cancelled in 2019. Her alibi only works if she never looked at this clock. She walked here.');
  }
  if (hasFlag(S, 'CHIME') && hasFlag(S, 'CLOCK_EXACT') && !hasFlag(S, 'CHIME_TIME')) {
    setFlag(S, 'CHIME_TIME');
    return line('you', 'The chime played at 3:19 by this clock. 3:12 real time. Somebody pressed it by station time — somebody who still thinks in this clock.');
  }
  if (!hasFlag(S, 'CLOCK_FAST')) {
    setFlag(S, 'CLOCK_FAST');
    return line('man', 'Broken, that clock. Seven minutes fast, give or take. Has been for years. Mind it, if you are catching anything.');
  }
  if (hasFlag(S, 'TIMETABLE') && !hasFlag(S, 'CLOCK_EXACT')) {
    setFlag(S, 'CLOCK_EXACT');
    return line('you', 'Against the timetable it is exact: seven minutes fast, not six, not eight. That is not a broken clock. That is a decision. Seven minutes so nobody ever missed a train.');
  }
  return line('you', 'Seven minutes fast. A kind lie, told by a clock, for ten years.');
}

export function examineTimetable(S) {
  if (!hasFlag(S, 'TIMETABLE')) {
    setFlag(S, 'TIMETABLE');
    return line('you', 'Four trains a day. The 3:05 is crossed out in pencil — cancelled in 2019, the note says, in handwriting that looks… practised. Familiar, anyway.');
  }
  return line('you', 'Four trains. One crossed out. The pencil line is old and very straight.');
}

export function examineShelf(S) {
  if (hasFlag(S, 'NOTEBOOK') && hasFlag(S, 'TAGS') && !payoffDone(S, 'F11')) {
    if (!hasItem(S, 'glove')) return line('you', 'The last tag on the shelf describes an item I am not carrying yet. It is dated tomorrow. It can wait one more examination.');
    firePayoff(S, 'F11'); firePayoff(S, 'F02');
    return line('you', 'The handwriting on the tags is the handwriting in my notebook. My hand. And the last tag, dated tomorrow, describes a right glove — the one in my pocket. I did not cover this desk for one day. I kept it. I wrote every tag. I left every item where its pair would call someone back.', { payoff: true });
  }
  if (S.selectedItem === 'stub' && payoffDone(S, 'F09') && !hasFlag(S, 'PAIR1')) {
    setFlag(S, 'PAIR1'); dropItem(S, 'stub');
    return line('man', 'First, by the order on the board: the sleeve, with its stub back inside. Ten years it waited in the wrong half of itself. There. A pair again.', { payoff: true });
  }
  if (hasFlag(S, 'DOOR_LOCKED') && !hasFlag(S, 'KEY')) {
    setFlag(S, 'KEY');
    return line('you', 'Under the tags: a key. Its claim tag reads "one of a pair". Of course it does. Everything here is one of a pair.');
  }
  if (!hasFlag(S, 'TAGS')) {
    setFlag(S, 'TAGS');
    return line('you', 'Claim tags, filled in very neatly. Item, description, date. The dates are all… tomorrow. Careless, surely. A whole shelf, careless in exactly the same way.');
  }
  return line('you', 'Tags dated tomorrow, for things already here. Someone knew today was coming.');
}

export function examineGloves(S) {
  if (hasFlag(S, 'PAIR1') && payoffDone(S, 'F03') && !hasFlag(S, 'PAIR2')) {
    setFlag(S, 'PAIR2'); dropItem(S, 'glove');
    return line('man', 'Second: the gloves. Not the two from the shelf — those were never a pair. The pair is a right glove and the left one somebody kept for ten years. Returned together, at last.', { payoff: true });
  }
  if (hasFlag(S, 'C_WANTS') && !hasFlag(S, 'BOTH_RIGHT')) {
    setFlag(S, 'BOTH_RIGHT');
    return line('you', 'He is looking for "the other glove". So I look properly, for the first time: both gloves on this shelf are right-handed. These are not a pair. They never were.');
  }
  if (!hasFlag(S, 'TWO_GLOVES')) {
    setFlag(S, 'TWO_GLOVES'); takeItem(S, 'glove');
    return line('man', 'Two gloves, two owners, one shelf. Take the right one with you, if you like. It has been picked up and put down a hundred times. By me, mostly.');
  }
  return line('you', 'Two right gloves. Two people who each kept a left one, as a promise.');
}

export function examineSleeve(S) {
  if (!hasFlag(S, 'STUB')) {
    setFlag(S, 'STUB'); takeItem(S, 'stub');
    return line('you', 'An umbrella sleeve with no umbrella — the joke item of every lost-and-found. Except something crackles inside. A ticket stub, folded twice. Ten years old.');
  }
  if (S.selectedItem === 'stub') return line('you', 'The stub came out of this sleeve. Before I put it back, its date wants comparing with something. A photograph, say.');
  return line('you', 'Empty now. It held one stub for ten years and never complained.');
}

export function examineBoard(S) {
  if (S.selectedItem === 'stub' && hasFlag(S, 'MEMOS') && !payoffDone(S, 'F04')) {
    firePayoff(S, 'F04'); S.selectedItem = null;
    return line('you', 'The stub against the photograph on the board. Same date. The last day all three of them were here together — the day in this picture, smiling under this very board.', { payoff: true });
  }
  if (!hasFlag(S, 'MEMOS')) {
    setFlag(S, 'MEMOS');
    return line('you', 'Three memos, three handwritings, one message: "Don\'t be late." And a photograph, three young people under this board, dated ten years ago today.');
  }
  if (hasFlag(S, 'TAGS') && !payoffDone(S, 'F09')) {
    firePayoff(S, 'F09');
    return line('you', 'Read by date, the memos are not a coincidence. They are one conversation, answered across ten years — and they give an order: sleeve first, then gloves, then the key. The order the pairs must be returned in.', { payoff: true });
  }
  return line('you', '"Don\'t be late." Three times, ten years apart, in answer to each other.');
}

export function examineBench(S) {
  if (payoffDone(S, 'F11') && payoffDone(S, 'F03') && hasFlag(S, 'FOUR_SEATS') && !payoffDone(S, 'F05')) {
    firePayoff(S, 'F05');
    return line('you', 'Four seats, worn evenly. I counted three visitors all day. The fourth seat is the one by the desk. It is mine. It was always mine.', { payoff: true });
  }
  if (!hasFlag(S, 'FOUR_SEATS')) {
    setFlag(S, 'FOUR_SEATS');
    return line('you', 'A four-seat bench, every seat worn smooth and shiny. Evenly worn. For a station nobody visits, this bench has been sat on a great deal.');
  }
  return line('you', 'Four seats. Three visitors expected. Arithmetic the room refuses to explain.');
}

export function examinePayphone(S) {
  if (hasFlag(S, 'B_CALL') && !hasFlag(S, 'NO_CARD')) {
    setFlag(S, 'NO_CARD');
    return line('you', 'She read the number off her phone card, she said. There is no phone card. There is no slot for one any more. She dialled eleven digits from memory, without looking.');
  }
  if (!hasFlag(S, 'PHONE')) {
    setFlag(S, 'PHONE');
    return line('you', 'A payphone that still takes coins. Somebody has polished the receiver. Recently. In a station with no staff.');
  }
  return line('you', 'Polished. Used. Known by heart, by someone.');
}

export function examineMachine(S) {
  if (payoffDone(S, 'F04') && hasFlag(S, 'ONE_DEST') && !payoffDone(S, 'F08')) {
    firePayoff(S, 'F08');
    return line('you', 'The destination it sells to is the station in the photograph. And today it sold three tickets there — to three people who arrived from three different directions. They were always going to leave together.', { payoff: true });
  }
  if (!hasFlag(S, 'ONE_DEST')) {
    setFlag(S, 'ONE_DEST');
    return line('you', 'The ticket machine sells tickets to exactly one station. A rural limitation, surely. The button for everywhere else has never even been fitted.');
  }
  return line('you', 'One destination. As if there were only one place anyone from here would go.');
}

export function examineSpeaker(S) {
  if (!hasFlag(S, 'CHIME')) {
    setFlag(S, 'CHIME');
    return line('you', 'The announcement chime just played. Two notes, for a train that is not due, on a line with four trains a day — and none of them now.', { chime: true });
  }
  return line('you', 'Silent now. It played once, at no train at all.');
}

export function examineDoor(S) {
  if (hasFlag(S, 'PAIR2') && payoffDone(S, 'F10') && !hasFlag(S, 'PAIR3')) {
    setFlag(S, 'PAIR3');
    return line('man', 'Third, and last: the key. Both halves of it — the one from my shelf and the one broken in the lock. A pair, returned. That is everything. That is everyone.', { payoff: true });
  }
  if (hasFlag(S, 'KEY') && !payoffDone(S, 'F10')) {
    if (!hasFlag(S, 'CHIME_TIME')) return line('you', 'The key turns half-way and stops, like it is asking a question first. Something about that chime, and this clock, is part of the answer.');
    firePayoff(S, 'F10'); firePayoff(S, 'F06');
    return line('you', 'Inside the lock: the other half of the key, snapped off — freshly; the break is bright. Someone was inside this warehouse today, locked it from within, broke the key, and pressed the chime at station time. Someone who never left.', { payoff: true });
  }
  if (!hasFlag(S, 'DOOR_LOCKED')) {
    setFlag(S, 'DOOR_LOCKED');
    return line('you', 'The warehouse door is locked. It has the stillness of a door that was locked recently, which is a strange stillness to be able to name.');
  }
  return line('you', 'Locked. The key, if there is one, would be somewhere labelled. Everything here is labelled.');
}

export function examineDeparture(S) {
  if (hasFlag(S, 'PAIR1') && hasFlag(S, 'PAIR2') && hasFlag(S, 'PAIR3') && !hasFlag(S, 'LAST_TRAIN')) {
    setFlag(S, 'LAST_TRAIN'); setFlag(S, 'BOARD_SEEN');
    return line('you', 'Now I can read it. One train on this board has no time because it is not today\'s. It is the last train of ten years ago — the one that never arrived. The board was never updated. On purpose. By the man who updates boards.');
  }
  if (hasFlag(S, 'LAST_TRAIN') && payoffDone(S, 'F11') && !S.ended) {
    firePayoff(S, 'F12'); S.ended = true; S.boardBlank = true;
    return line('man', 'Then I will update it by hand, like I should have ten years ago. Not a train. Not a time. A blank board, and four people on a bench, and the day finally over.', { ending: true });
  }
  setFlag(S, 'BOARD_SEEN');
  return line('you', 'Departures: four trains, and a fifth line with no time at all. A display error, surely. It has been erroring, undisturbed, for years.');
}

export function examineDesk(S) {
  if (!hasFlag(S, 'NOTEBOOK')) {
    setFlag(S, 'NOTEBOOK');
    return line('you', 'My notebook: a list of everything I have examined today, in my own hand. A hint system, I told myself. Open it any time — the desk is where I think.', { notebook: true });
  }
  return line('you', 'My notebook. My handwriting. I keep coming back to that fact, the way you keep touching a sore tooth.', { notebook: true });
}

export function talkToA(S) {
  if (payoffDone(S, 'F01') && !hasFlag(S, 'A_TRUTH')) {
    setFlag(S, 'A_TRUTH');
    return line('a', '…Fine. There was no 3:12. I walked over the hill, like I always did. I told myself if I ever came back, it would be by train, like it didn\'t matter. It mattered.');
  }
  if (hasFlag(S, 'BOTH_RIGHT') && hasFlag(S, 'A_TRUTH') && !hasFlag(S, 'A_LEFT')) {
    setFlag(S, 'A_LEFT');
    return line('a', 'The other glove? You mean a left one. I have a left glove. I have had it in my coat for ten years. I told everyone it was just a glove.');
  }
  if (!hasFlag(S, 'A_SAID')) {
    setFlag(S, 'A_SAID');
    return line('a', 'I came to collect something. And before you ask — I arrived on the 3:12, so I can\'t have been here this morning. Ask the clock, it saw me.');
  }
  return line('a', 'The 3:12. Ask the clock.');
}

export function talkToB(S) {
  if (hasFlag(S, 'NO_CARD') && hasFlag(S, 'A_TRUTH') && !payoffDone(S, 'F07')) {
    firePayoff(S, 'F07');
    return line('b', 'You know, then. Yes. I was the last clerk here. I locked this station myself, ten years ago, and I have dialled that number every year since. Some habits are just grief with a routine.', { payoff: true });
  }
  if (!hasFlag(S, 'B_CALL')) {
    setFlag(S, 'B_CALL');
    return line('b', 'Excuse me one moment — I must make a call. The number? It is on my phone card. (She crosses to the payphone and dials, fluently, from the card she is holding at arm\'s length, upside down.)');
  }
  return line('b', 'It is good to hear a voice answer at that number. It is the station\'s own, of course. It rings in the warehouse.');
}

export function talkToC(S) {
  if (hasFlag(S, 'A_LEFT') && hasFlag(S, 'BOTH_RIGHT') && !payoffDone(S, 'F03')) {
    firePayoff(S, 'F03');
    return line('c', 'She kept hers too. (From his coat, without a word, a left glove.) Ten years, and we both carried the same half of an ending. Put them together, then. That is what the shelf was for.', { payoff: true });
  }
  if (!hasFlag(S, 'C_WANTS')) {
    setFlag(S, 'C_WANTS');
    return line('c', 'I came for a glove. The other one. I left one here on purpose, ten years ago — no. I mean. I lost one. People lose things. That is the story.');
  }
  return line('c', 'The other glove. That is all I came for. That is all any of us came for, I expect.');
}

export const ACTIONS = {
  clock: examineClock, timetable: examineTimetable, shelf: examineShelf,
  gloves: examineGloves, sleeve: examineSleeve, board: examineBoard,
  bench: examineBench, payphone: examinePayphone, machine: examineMachine,
  speaker: examineSpeaker, door: examineDoor, departure: examineDeparture,
  desk: examineDesk, visitorA: talkToA, visitorB: talkToB, visitorC: talkToC,
};

export const OPENING_LINE = line('man', 'Lost and found. I am just covering the desk for one day. Click anything that looks like it is waiting to be noticed — most things here are.');
