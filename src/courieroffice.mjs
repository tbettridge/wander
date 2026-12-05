// Your own post office: the old sorting room by the post town's board, given
// to the courier once they have shown they can be trusted with the round. It
// keeps what the round leaves behind: a pigeonhole for every place post has
// gone to, a shelf of keepsakes people pressed on the courier, and a wall map
// with every road the post has travelled drawn on it. Pure state and content
// here; the room itself is built in courierruntime.js.

/** Deliveries before the dispatcher hands over the room. */
export const OFFICE_AFTER = 3;
export const OFFICE_HOLES = 12;

/**
 * The keepsakes, and what earns each. `kind` is the little thing on the
 * shelf; `line` is what the courier remembers of it.
 */
export const KEEPSAKES = Object.freeze([
  { id: 'first', kind: 'receipt', name: 'Your first receipt', line: 'The slip from your very first delivery, signed in a hand you can barely read.' },
  { id: 'ten', kind: 'ribbon', name: 'A ribbon of red tape', line: 'Ada tied it round your tenth bundle. “For the courier who keeps coming back.”' },
  { id: 'chain', kind: 'bundle', name: 'A bundle of letters, tied with string', line: 'The last of a run of letters between two people who would not have spoken without you.' },
  { id: 'reply', kind: 'note', name: 'A folded answer', line: 'The first time someone wrote straight back and asked you to carry it.' },
  { id: 'found', kind: 'envelope', name: 'An envelope with no address', line: 'From the letter you found on the road and got home anyway.' },
  { id: 'dead', kind: 'leaf', name: 'A brown, pressed leaf', line: 'It fell out of a letter that waited years in the wild to arrive.' },
  { id: 'fragile', kind: 'cup', name: 'A small cup', line: 'Given for carrying something breakable all the way without a chip.' },
  { id: 'lighthouse', kind: 'shell', name: 'A shell from below the lighthouse', line: 'The keeper’s family keep a bowl of them by the door for whoever brings the post.' },
  { id: 'lamp', kind: 'match', name: 'A spent match', line: 'The one that lit the lamp on the night it nearly stayed dark.' },
  { id: 'ending', kind: 'key', name: 'A little brass key', line: 'From the end of the story the papers were telling. It opens nothing; it was the point.' },
]);
export const keepsakeById = id => KEEPSAKES.find(item => item.id === id) || null;

export function createOffice() { return { granted: false, routes: {}, holes: {}, keepsakes: {} }; }

/** Older saves have no office yet. */
export function officeOf(story) { return story.office ||= createOffice(); }

/**
 * Note one delivery in the office's records: the road it went along, the
 * pigeonhole of the place it went to, and any keepsake it earns. Returns the
 * ids of keepsakes newly earned. `delivered` is the count including this one.
 */
export function recordOfficeDelivery(story, { from, to, toName, delivered, def, condition, atHour = 0 }) {
  const office = officeOf(story), earned = [];
  if (from && to && from !== to) { const key = [from, to].sort().join('>'); office.routes[key] = (office.routes[key] || 0) + 1; }
  if (to) { const hole = office.holes[to] ||= { name: toName || to, count: 0 }; hole.count++; if (toName) hole.name = toName; }
  const earn = id => { if (!office.keepsakes[id] && keepsakeById(id)) { office.keepsakes[id] = { atHour }; earned.push(id); } };
  if (delivered >= 1) earn('first');
  if (delivered >= 10) earn('ten');
  if (def?.chain) earn('chain');
  if (def?.replyTo) earn('reply');
  if (def?.dropped) earn('found');
  if (def?.dead) earn('dead');
  if (def?.fragile && condition !== 'chipped') earn('fragile');
  if (def?.lighthouse) earn('lighthouse');
  return earned;
}
/** A keepsake earned by something other than a delivery: the lamp lit, the story's end. */
export function recordKeepsake(story, id, atHour = 0) {
  const office = officeOf(story);
  if (office.keepsakes[id] || !keepsakeById(id)) return false;
  office.keepsakes[id] = { atHour };
  return true;
}

/** The pigeonholes, busiest first, as many as the rack holds: each with how many letters to draw in it. */
export function officeHoles(story, limit = OFFICE_HOLES) {
  return Object.entries(officeOf(story).holes).map(([id, hole]) => ({ id, name: hole.name, count: hole.count, letters: Math.min(4, hole.count) }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, limit);
}
/** The keepsakes on the shelf, in the order they were earned. */
export function officeKeepsakes(story) {
  return Object.entries(officeOf(story).keepsakes).sort((a, b) => a[1].atHour - b[1].atHour || a[0].localeCompare(b[0]))
    .map(([id]) => keepsakeById(id)).filter(Boolean);
}
/** The roads the post has gone along, as pairs of place ids with how often. */
export function officeRoutes(story) {
  return Object.entries(officeOf(story).routes).map(([key, count]) => { const [a, b] = key.split('>'); return { a, b, count }; });
}

/** What the courier reads at each part of the room. */
export function officeText(story, part) {
  if (part === 'holes') {
    const holes = officeHoles(story, 99);
    if (!holes.length) return 'The pigeonholes are empty, waiting for your first round.';
    return 'A pigeonhole for every place your post has gone, with a copy of each receipt: '
      + holes.map(hole => hole.name + ' ' + hole.count).join(', ') + '.';
  }
  if (part === 'shelf') {
    const kept = officeKeepsakes(story);
    if (!kept.length) return 'The shelf is bare. People give couriers things, in time.';
    return kept.map(item => item.name + '. ' + item.line).join('\n');
  }
  if (part === 'map') {
    const routes = officeRoutes(story), roads = routes.length, trips = routes.reduce((sum, item) => sum + item.count, 0);
    return roads ? 'Your map of the round, with every road your post has gone along inked in: ' + roads + ' road' + (roads === 1 ? '' : 's')
      + ', ' + trips + ' deliver' + (trips === 1 ? 'y' : 'ies') + ' between places.' : 'The map on the wall has nothing inked on it yet.';
  }
  return '';
}
export const OFFICE_GIVEN = '{ada} catches you at the board. “You have earned a room of your own. The old sorting room here is yours now: your post office. It will fill up, you will see.”';

/** The room's size in metres: across, front to back, and to the eaves. */
export const OFFICE_SIZE = Object.freeze({ width: 4.2, depth: 3.4, height: 2.6 });
/** A point in the room (x across, z toward the open front) in the world, for a room at `spot` turned by `yaw` as three.js turns it. */
export function officePoint(spot, yaw, x, z) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return { x: spot.x + x * c + z * s, z: spot.z - x * s + z * c };
}
/** Where the room might stand: in a ring round the board, nearest first. Each faces the board, so you walk in from it. */
export function officeCandidates(desk, { rings = [9, 11, 13.5], steps = 12 } = {}) {
  const out = [];
  for (const radius of rings) for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2 + radius;
    const spot = { x: desk.x + Math.cos(angle) * radius, z: desk.z + Math.sin(angle) * radius };
    out.push({ ...spot, yaw: Math.atan2(desk.x - spot.x, desk.z - spot.z) });
  }
  return out;
}
/** The ground the room needs clear: its corners, the middle of each wall, the middle, and the doorstep. */
export function officeFootprint(spot, yaw, { width, depth } = OFFICE_SIZE) {
  const w = width / 2 + 0.3, d = depth / 2 + 0.3;
  return [[-w, -d], [w, -d], [-w, d], [w, d], [0, -d], [-w, 0], [w, 0], [0, 0], [0, d + 1.2]].map(([x, z]) => officePoint(spot, yaw, x, z));
}
/** Walls to bump into: back and both sides, leaving the front open. */
export function officeWalls(spot, yaw, floorY, { width, depth, height } = OFFICE_SIZE) {
  const w = width / 2, d = depth / 2, wall = (id, ax, az, bx, bz) => {
    const a = officePoint(spot, yaw, ax, az), b = officePoint(spot, yaw, bx, bz);
    return { id: 'courier-office:' + id, ax: a.x, az: a.z, bx: b.x, bz: b.z, minY: floorY - 0.5, maxY: floorY + height, thickness: 0.14 };
  };
  return [wall('back', -w, -d, w, -d), wall('left', -w, -d, -w, d), wall('right', w, -d, w, d)];
}
