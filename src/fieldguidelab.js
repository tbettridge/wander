// Field guide lab: three physical-book takes on the First Post journey book.
//
// The game's book is CourierUI in courierui.js. This lab rebuilds the same
// page structure (header, ribbon tabs, content blocks, fields, drawing page,
// footer, talk view) from a mock courier round, so each look can be judged
// with the real interactions: tabs and number keys, ← →, Enter for the
// highlighted action, Esc and N, map stamping, drawing on a notebook page,
// comparing accounts, opening collected pages and talking with someone.
// Each look is a stylesheet over the same markup (fieldguidelab.css); the
// few extra `.deco` elements are decoration only and never take a click.
// The game itself is unchanged until a direction is picked.
import {
  COURIER_STAMPS, createCourierMap, revealCourierMap, addCourierMark, removeCourierMarkNear,
  paintCourierMap, paintCourierStamp, paintPostedVillageMap, courierMapSeen,
} from './couriermap.mjs';
import { addNotebookPage, notebookStroke, paintNotebookDrawing } from './notebook.mjs';

// ---- The looks ---------------------------------------------------------------
export const SKINS = Object.freeze([
  { id: 'today', name: 'Today', short: 'Today',
    about: 'The book as it is in the game now, for comparison.' },
  { id: 'a', name: 'A · Naturalist’s notebook', short: 'A · Notebook',
    about: 'A cloth-bound field notebook: graph paper, cloth tape tabs on the fore-edge, an elastic band, pasted index cards and your own notes in handwriting.' },
  { id: 'b', name: 'B · Printed field guide', short: 'B · Field guide',
    about: 'A leather-bound printed guide open at a spread: contents on the left page, the chapter on the right, a silk ribbon on the current page and a manicule on the thing to do.' },
  { id: 'c', name: 'C · Courier’s pocket ledger', short: 'C · Ledger',
    about: 'A kraft pocket ledger stitched at the top: manila folder tabs, ruled pages, a telegram for the next step, luggage-tag errands and rubber-stamp buttons.' },
]);

// ---- A mock round, in the game's own words --------------------------------------
const TABS = [['round', 'Round'], ['map', 'Map'], ['stories', 'Story'], ['people', 'People'], ['notes', 'Notebook']];
const ROLE_LABELS = { dispatcher: 'Post dispatcher', guide: 'Trail guide', gardener: 'Gardener', potter: 'Potter', poet: 'Poet', archivist: 'Station archivist' };
const RANKS = [[0, 'New on the round'], [1, 'Known at the post desk'], [3, 'Trusted courier'], [5, 'Courier of the three villages'], [7, 'The round complete']];
const PLACES = { A: 'Ravenkeld', H: 'Hollin Dale', B: 'Brackenmoor' };
// Sample names: the game draws its cast from the living world at the start of a round.
const CAST = {
  dispatcher: { name: 'Ada Dale', place: 'A', address: 'The post desk, 30 paces north-east of the well' },
  guide: { name: 'Tamsin Reed', place: 'A', address: '60 paces west of the well, the green door' },
  gardener: { name: 'Bram Holt', place: 'H', address: 'The glasshouse, 40 paces south of the well' },
  potter: { name: 'Ivy Marsh', place: 'H', address: 'Kiln yard, 25 paces east of the well' },
  poet: { name: 'Orin Dale', place: 'B', address: 'Above the inn, 50 paces north of the well' },
  archivist: { name: 'Elsie Ward', place: 'B', address: 'Station archive, beside the platform' },
};
const JOBS = [
  { id: 'village-note', title: 'A Note Across the Village', sender: 'dispatcher', recipient: 'guide', kind: 'letter', local: true, description: 'A short walk: carry a note from the post desk to the local trail guide.' },
  { id: 'first-letter', title: 'First Letter', sender: 'dispatcher', recipient: 'gardener', kind: 'letter', description: 'A sealed personal letter. Find the gardener at home or work.' },
  { id: 'platform-seeds', title: 'Seeds for the Platform', sender: 'gardener', recipient: 'dispatcher', kind: 'basket', description: 'A basket of flower seeds for the station’s pots.' },
  { id: 'platform-cup', title: 'A Cup for the Platform', sender: 'potter', recipient: 'archivist', kind: 'parcel', fragile: true, description: 'A glazed cup. Walking and the train are gentle; running, galloping and jumping can chip it.' },
  { id: 'trail-notes', title: 'Trail Notes', sender: 'guide', recipient: 'archivist', kind: 'letter', description: 'A rider’s written account of the trails, for the station archive.' },
  { id: 'return-manuscript', title: 'Return Manuscript', sender: 'poet', recipient: 'dispatcher', kind: 'parcel', description: 'A manuscript of local stories. The writer would like it to reach another village.' },
  { id: 'catalog-copy', title: 'Catalog Copy', sender: 'archivist', recipient: 'potter', kind: 'letter', description: 'A copy of an old pottery catalog, for the maker to examine.' },
];
const ICONS = { letter: '✉', basket: '🧺', parcel: '📦' };
const iconOf = job => job.fragile ? '☕' : ICONS[job.kind] || '📦';
const fill = text => text.replace(/\{(\w+)\}/g, (_, key) => CAST[key]?.name || PLACES[key] || key);
const ACCOUNTS = {
  'dispatch-now': { title: 'The current dispatch sheet', text: 'Opening dispatch sheet: FP-17, a personal letter from {dispatcher} for {gardener}. This serial was issued for the present courier round.' },
  'dispatch-old': { title: 'An older receipt', text: 'Archive receipt, filed twenty winters ago: FP-17, a personal letter from {dispatcher} for {gardener}. The envelope and consignment description match the current sheet.' },
  'guide-memory': { title: 'The rider’s recollection', text: 'A public recollection signed by {guide}: “I was seven. I hid a brass button in the willow’s hollow while the well bell rang three times. I told nobody.” The rider names their childhood village as {A}.' },
  'gardener-memory': { title: 'The gardener’s postcard', text: 'A public postcard signed by {gardener}: “I was seven. I hid a brass button in the willow’s hollow while the well bell rang three times. I told nobody.” The gardener names their childhood village as {H}.' },
  'maker-now': { title: 'The maker’s signed label', text: 'A signed label from {potter}: “Last spring I first drew my own mark: a cup beneath three small stars. That is when I began using it.”' },
  'maker-old': { title: 'The old catalog illustration', text: 'This catalog is dated twenty winters ago. Its illustration bears the mark of {potter}: a cup beneath three small stars, with the same initials as the new signed label.' },
};
const THREADS = [
  { id: 'post', title: 'The post and its records', accounts: ['dispatch-now', 'dispatch-old'], comparison: 'A serial issued for this courier round appears on a receipt filed twenty winters ago.' },
  { id: 'memories', title: 'Borrowed memories', accounts: ['guide-memory', 'gardener-memory'], comparison: 'Two people from different villages describe the same private incident, each claiming to have been the child.' },
  { id: 'craft', title: 'The maker’s mark', accounts: ['maker-now', 'maker-old'], comparison: 'A mark its maker says they invented last spring appears in a much older catalog.' },
];
const WELCOME_TEXT = 'Work is optional and deliveries have no deadlines. The Round page gives one clear thing you can do now. Read the Post & Errands boards or ask a neighbor for a local referral to find work.\n\nYou are given addresses, not routes: ask people the way, follow the road posts, read your compass, and stamp your own map as you go. Meet a sender in person to hear more; a lead never accepts the delivery for you.\n\nDesktop: T talks to a nearby person, E reads or interacts, and N opens this book. VR: right grip opens or closes the book; point and press the right trigger to choose buttons, stamp the map or draw on a notebook page.';
const DIRECTIONS = 'Leave Ravenkeld by the road past the station, heading east. At the fork with the white milestone keep left; the road dips to a beck and a stone bridge. Hollin Dale is the cluster of slate roofs beyond, about twenty-five minutes on foot.';
const REPLIES = [
  'The seeds? Put them on the desk, I’ll pot them before the evening train. Bram always sends too many.',
  'Hollin Dale is east, past the white milestone. Keep left at the fork and you’ll hear the beck before you see the bridge.',
  'Elsie at the station archive keeps every receipt the post ever wrote. If something doesn’t add up, she’s the one to ask.',
  'Mind that cup. Ivy will know if it arrives with so much as a hairline in the glaze.',
];

// ---- The mock world for the map pages ---------------------------------------------
function village(key, name, cx, cz, seed, count) {
  let s = seed; const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const buildings = Array.from({ length: count }, (_, i) => {
    const a = i / count * Math.PI * 2 + rand() * 0.5, r = 22 + rand() * 34;
    return { x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r, width: 8 + rand() * 5, depth: 6 + rand() * 3, yaw: a + Math.PI / 2 };
  });
  return { key, name, x: cx, z: cz, buildings, well: { x: cx, z: cz }, board: { x: cx + 7, z: cz - 5 }, boardFacing: 0.5 };
}
const WORLD = {
  places: [village('A', 'Ravenkeld', 0, 0, 7, 11), village('H', 'Hollin Dale', -430, 250, 13, 9), village('B', 'Brackenmoor', 360, 470, 29, 10)],
  roads: [
    [{ x: 7, z: -5 }, { x: -60, z: 10 }, { x: -140, z: 60 }, { x: -230, z: 120 }, { x: -320, z: 190 }, { x: -423, z: 245 }],
    [{ x: 7, z: -5 }, { x: 80, z: 90 }, { x: 170, z: 210 }, { x: 260, z: 330 }, { x: 367, z: 465 }],
  ],
  rail: [{ x: 120, z: -260 }, { x: 30, z: -30 }, { x: -10, z: 40 }, { x: -60, z: 380 }],
};
const POSTED_ROADS = [
  { name: 'Hollin Dale', walk: '25 min', points: WORLD.roads[0] },
  { name: 'Brackenmoor', walk: '35 min', points: WORLD.roads[1] },
];
function startingMap() {
  const map = createCourierMap();
  for (const place of WORLD.places.slice(0, 2)) {
    revealCourierMap(map, place.x, place.z, 90);
    for (const b of place.buildings) revealCourierMap(map, b.x, b.z, 40);
  }
  for (const point of WORLD.roads[0]) revealCourierMap(map, point.x, point.z, 60);
  map.place = 'A'; map.arrived = ['A', 'H'];
  addCourierMark(map, { kind: 'post', text: 'Hollin Dale road', x: -60, z: 10 });
  addCourierMark(map, { kind: 'milestone', text: 'white milestone', x: -230, z: 120 });
  addCourierMark(map, { kind: 'bridge', text: '', x: -320, z: 190 });
  addCourierMark(map, { kind: 'station', text: 'Ravenkeld halt', x: 20, z: -20 });
  addCourierMark(map, { kind: 'house', text: 'Bram', x: -440, z: 215 });
  return map;
}
// A little sketch already on the first notebook page.
function sketch() {
  const line = (pts, erase = false) => notebookStroke(pts, erase);
  const wobble = (x0, y0, x1, y1, n = 18) => Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n; return [x0 + (x1 - x0) * t + Math.sin(t * 9) * 0.008, y0 + (y1 - y0) * t + Math.cos(t * 7) * 0.012];
  });
  const circle = (cx, cy, r, n = 22) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * r * 0.6, cy + Math.sin(i / n * Math.PI * 2) * r]);
  return [line(wobble(0.12, 0.72, 0.48, 0.5)), line(wobble(0.48, 0.5, 0.86, 0.34)), line(wobble(0.48, 0.5, 0.62, 0.86)),
    line(circle(0.12, 0.72, 0.05)), line(circle(0.86, 0.34, 0.05)), line(wobble(0.66, 0.4, 0.7, 0.46, 4)), line(wobble(0.7, 0.4, 0.66, 0.46, 4))];
}
// A story card shows whole sentences up to about 190 characters, never a word cut in half.
function excerpt(text, max = 190) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max), end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.” '), cut.lastIndexOf('? '));
  if (end > 60) return cut.slice(0, end + (cut[end + 1] === '”' ? 2 : 1)) + ' …';
  return cut.slice(0, cut.lastIndexOf(' ')) + ' …';
}
// The left page's margin note: a few quiet lines about the open chapter, as a printed
// guide would carry beneath its contents. Looks that don't show it hide it.
function marginNote(screen) {
  const v = state.view, lines = [];
  let head = '';
  if (v === 'round') {
    const carrying = JOBS.filter(j => state.jobs[j.id] === 'active'), next = carrying[0];
    head = 'This round';
    lines.push(delivered() + ' of ' + JOBS.length + ' delivered', 'In your satchel: ' + carrying.length + ' of 3');
    if (next) lines.push('Next: ' + nameOf(next.recipient) + ', ' + placeOf(next.recipient));
  } else if (v === 'map') {
    const desk = screen.blocks.find(b => b.type === 'mapdesk');
    head = 'On this map';
    if (desk) lines.push(...desk.caption.split(' · '));
    if (desk?.intro) {
      // The first-visit explanation sits in the margin beside the map, never over it.
      const box = el('div', '', 'margin'), note = el('div', '', 'margin-intro'), ok = el('button', 'Got it');
      note.setAttribute('role', 'note'); ok.onclick = () => { state.mapIntro = false; render(); };
      box.append(el('h4', head)); for (const line of lines) box.append(el('p', line));
      note.append(el('h4', 'About this map'), el('p', desk.intro), ok); box.append(note);
      return box;
    }
  } else if (v === 'stories') {
    head = 'Accounts';
    lines.push(state.held.length + ' accounts in hand', Object.keys(state.compared).length + ' of 2 sets compared');
  } else if (v === 'people') {
    head = 'Index of names';
    for (const role of ['dispatcher', 'guide', 'gardener', 'potter', 'archivist']) lines.push(nameOf(role) + ' · ' + placeOf(role));
  } else if (v === 'notes') {
    head = 'Pages written';
    for (const page of state.pages) lines.push(page.id === state.pageId ? { text: page.title, current: true } : page.title);
    lines.push(state.collected.length + ' pages collected');
  }
  if (!lines.length) return null;
  const box = el('div', '', 'margin'); box.setAttribute('aria-hidden', 'true');
  box.append(el('h4', head));
  for (const line of lines) box.append(typeof line === 'string' ? el('p', line) : el('p', line.text, line.current ? 'current' : ''));
  return box;
}
function startingState() {
  const jobs = {
    'village-note': 'delivered', 'first-letter': 'delivered', 'platform-seeds': 'active', 'platform-cup': 'active',
    'trail-notes': 'offered', 'return-manuscript': 'offered', 'catalog-copy': 'unknown',
  };
  return {
    open: true, view: 'round', document: null, focusedJobId: 'trail-notes', near: 'dispatcher', talkMore: false,
    jobs, cupCondition: 'intact', held: ['dispatch-now', 'dispatch-old', 'guide-memory', 'gardener-memory', 'maker-now'],
    compared: { post: true }, hypothesis: false, hints: true,
    map: startingMap(), mapMode: 'near', mapTool: 'house', mapLabel: '', mapHit: new Map(), mapIntro: true,
    pages: [
      { id: 'p1', title: 'My travels', text: 'Ravenkeld: post desk by the well. Ada gave me a note for Tamsin.\nThe road east forks at a white milestone. Keep left for Hollin Dale.', strokes: sketch() },
      { id: 'p2', title: 'Bram’s glasshouse', text: 'South of the well in Hollin Dale. He kept the old receipt for FP-17 in a biscuit tin.', strokes: [] },
    ],
    pageId: 'p1', erase: false, stroke: null,
    collected: [
      { id: 'guide:first-post', title: 'Welcome to First Post', author: 'The courier desk', text: WELCOME_TEXT },
      { id: 'route:a:h', title: 'Directions to Hollin Dale', author: 'Tamsin Reed', text: DIRECTIONS },
      { id: 'brief:first-letter', title: 'First Letter', author: 'Ada Dale', text: 'A sealed personal letter, serial FP-17, for Bram Holt in Hollin Dale. Ask for the glasshouse south of the well.' },
      ...['dispatch-now', 'dispatch-old', 'guide-memory', 'gardener-memory', 'maker-now'].map(id => ({ id: 'evidence:' + id, title: ACCOUNTS[id].title, author: '', text: fill(ACCOUNTS[id].text) })),
    ],
    chat: [
      { role: 'npc', text: 'Morning, courier. Back from Hollin Dale already? Bram said he’d send something for the platform.' },
      { role: 'user', text: 'I’ve got his basket of seeds. Where do you want them?' },
      { role: 'npc', text: REPLIES[0] },
    ],
    chatDraft: '', chatBusy: false, reply: 1, message: 'You hear the post bell in Ravenkeld.',
  };
}
let state = startingState();
const delivered = () => Object.values(state.jobs).filter(s => s === 'delivered').length;
const standing = () => ({ delivered: delivered(), total: JOBS.length, rank: RANKS.filter(([n]) => delivered() >= n).at(-1)[1] });
const job = id => JOBS.find(j => j.id === id);
const nameOf = role => CAST[role].name;
const placeOf = role => PLACES[CAST[role].place];

// ---- The page as data, the same shape as CourierUI.screen() --------------------------
function screen() {
  const s = { title: 'First Post', subtitle: '', paragraphs: [], buttons: [], fields: [], drawing: null, blocks: [] };
  const p = (text, className = '') => s.blocks.push({ type: 'p', text, className });
  const h = text => s.blocks.push({ type: 'h', text });
  const btn = (label, run, { disabled = false, primary = false } = {}) => ({ label, run, disabled, primary });
  const act = (label, run, options) => { const made = btn(label, run, options); s.buttons.push(made); return made; };
  const inline = actions => { for (const a of actions) { a.inline = true; s.buttons.push(a); } return actions; };
  const card = ({ actions = [], ...rest }) => s.blocks.push({ type: 'card', lines: [], ...rest, actions: inline(actions) });
  const wayLine = role => CAST[role].place === 'A' ? 'Here in Ravenkeld. Find the well and use your compass, or ask someone to point.'
    : CAST[role].place === 'H' ? 'You have written directions to Hollin Dale (Map page).' : 'No directions to ' + placeOf(role) + ' yet: ask someone the way.';
  const v = state.view;
  if (v === 'welcome') {
    s.title = 'Welcome to First Post';
    p('You are the new courier. Your round begins in Ravenkeld, Hollin Dale and Brackenmoor, and goes wherever you go after that. People have letters and parcels to send — and some of their records do not quite agree with one another.');
    p('1. Collect — walk up to a sender, press T, choose Accept.\n2. Find the way — you are given an address, not a route. Ask people for directions, follow the road posts, read your compass, and keep your own map.\n3. Deliver — press T beside the recipient, choose Deliver. They may show you something worth keeping.');
    p('Work is optional and nothing has a deadline. Choosing an idea here never accepts a delivery.');
    act('Show me an easy delivery', () => setView('round'), { primary: true });
    act('Explain how this works', () => setView('menu'));
    act('I’ll explore first', () => close());
  } else if (v === 'round') {
    s.title = 'Your round';
    const active = JOBS.filter(j => state.jobs[j.id] === 'active');
    const next = active.find(j => j.recipient === state.near);
    const guide = next ? { title: 'Next step: deliver ' + next.title, text: nameOf(next.recipient) + ' is right here at the post desk. Hand over the ' + next.title.toLowerCase() + ' while you are beside them.' }
      : { title: 'Next errand: ' + job('trail-notes').title, text: 'Tamsin Reed has trail notes for the station archive in Brackenmoor. Meet them at the green door west of the well, press T, then choose Accept.' };
    s.blocks.push({ type: 'guide', ...guide, actions: inline([
      btn(next ? 'Talk with ' + nameOf(state.near) : 'Open Story', () => setView(next ? 'conversation' : 'stories'), { primary: true }),
      ...(next ? [btn('Open Story', () => setView('stories'))] : [])]) });
    if (active.length) {
      h('In your satchel (' + active.length + ' of 3 places)');
      for (const j of active) {
        const actions = [];
        if (j.recipient === state.near) actions.push(btn('Deliver ' + j.title, () => deliver(j.id), { primary: true }));
        card({ icon: iconOf(j), title: j.title, badge: j.fragile ? state.cupCondition : 'in your satchel', tone: 'active', actions,
          lines: ['Take to ' + nameOf(j.recipient) + ' · ' + placeOf(j.recipient), 'Address: ' + CAST[j.recipient].address, wayLine(j.recipient)] });
      }
    }
    h('Post & Errands board · Ravenkeld');
    p('Hollin Dale bakery: a loaf and a note for the miller. Ask at the bakery door.');
    act('Read board: Ravenkeld', () => notify('The board lists one new errand. It is now on your round.'), { primary: !next });
    const open = JOBS.filter(j => state.jobs[j.id] === 'offered');
    if (open.length) h('Errands to collect');
    for (const j of open) {
      const chosen = j.id === state.focusedJobId, actions = [btn('Meet ' + nameOf(j.sender), () => notify('You set out to meet ' + nameOf(j.sender) + '. Ask anyone the way.'), { primary: chosen })];
      if (!chosen) actions.push(btn('Details: ' + j.title, () => { state.focusedJobId = j.id; render(); }));
      card({ icon: iconOf(j), title: j.title, tone: chosen ? 'current' : '', actions,
        lines: ['Collect from ' + nameOf(j.sender) + ' · ' + placeOf(j.sender), 'For ' + nameOf(j.recipient) + ' · ' + placeOf(j.recipient),
          ...(chosen ? [j.description, 'Sender home address: ' + CAST[j.sender].address, 'Recipient home address: ' + CAST[j.recipient].address] : [])] });
    }
    const done = JOBS.filter(j => state.jobs[j.id] === 'delivered');
    if (done.length) { h('Delivered'); p(done.map(j => j.title + ' ✓').join('   ')); }
    h('Posted beside the board · Ravenkeld');
    p('The fingerpost reads: Hollin Dale, 25 min (its arm points ESE); Brackenmoor, 35 min (its arm points SW).');
    s.blocks.push({ type: 'posted', label: 'The village plan posted at the board in Ravenkeld. A star marks where you stand.',
      paint: (ctx, w, hgt) => paintPostedVillageMap(ctx, WORLD.places[0], POSTED_ROADS, 0.5, w, hgt) });
    act('Read the public accounts here', () => setView('stories'));
  } else if (v === 'map') {
    // The map fills the page. The stamp palette stands beside it, and the explanation shows
    // once (on a first visit) and afterwards behind the small info button on the map.
    s.title = 'Your map';
    const tools = COURIER_STAMPS.map(([kind, label]) => Object.assign(btn(label, () => { state.mapTool = kind; render(); }), { current: state.mapTool === kind, stamp: kind }));
    const rub = Object.assign(btn('Rub out', () => { state.mapTool = 'erase'; render(); }), { current: state.mapTool === 'erase' });
    const field = { id: 'mapLabel', label: 'Words beside the next stamp', value: state.mapLabel, inline: true };
    s.fields.push(field);
    const unfound = WORLD.places.filter(place => !state.map.arrived.includes(place.key) && !courierMapSeen(state.map, place.x, place.z));
    const marks = state.map.marks.length + (state.map.marks.length === 1 ? ' mark' : ' marks') + ' of your own';
    s.blocks.push({ type: 'mapdesk', tools: inline(tools), rub: inline([rub])[0], field,
      actions: inline([btn('Mark the landmark beside me', () => markHere(), { primary: true }),
        btn(state.mapMode === 'near' ? 'Show everywhere I have been' : 'Show only Ravenkeld', () => { state.mapMode = state.mapMode === 'near' ? 'round' : 'near'; render(); })]),
      links: inline([Object.assign(btn('Directions to Hollin Dale', () => openDoc('Directions to Hollin Dale', DIRECTIONS)), { note: 'from Tamsin Reed' })]),
      caption: marks + (unfound.length ? ' · Heard of, not yet found: ' + unfound.map(place => place.name).join(', ') : ''),
      intro: state.mapIntro ? 'This map starts blank and fills in only where you have been. It does not know where you are: find yourself by the road posts, boards and landmarks you have marked. Choose a stamp, then click the map to mark what you find.' : '',
      introClose: inline([btn('Got it', () => { state.mapIntro = false; render(); })])[0],
      info: inline([Object.assign(btn('About this map', () => { state.mapIntro = !state.mapIntro; render(); }), { info: true, current: state.mapIntro })])[0] });
  } else if (v === 'people') {
    s.title = 'People on the round';
    p('Everyone you have met or been told about, with the address they gave. Addresses are compass directions from the village well.');
    for (const role of ['dispatcher', 'guide', 'gardener', 'potter', 'archivist']) {
      const lines = [placeOf(role), 'Address: ' + CAST[role].address];
      for (const j of JOBS) {
        const st = state.jobs[j.id];
        if (j.recipient === role && st === 'active') lines.push('Waiting for ' + j.title + ' (in your satchel).');
        else if (j.sender === role && st === 'offered') lines.push('Has ' + j.title + ' to send.');
        else if (j.recipient === role && st === 'delivered') lines.push('Received ' + j.title + ' ✓');
      }
      lines.push(wayLine(role));
      card({ icon: nameOf(role).split(' ').map(w => w[0]).join(''), tone: 'person', title: nameOf(role), badge: ROLE_LABELS[role], lines });
    }
    card({ icon: 'WF', tone: 'person', title: 'Willa Firth', badge: 'Lighthouse keeper', lines: ['In Firth Lighthouse'] });
    p('1 more person is on the round whom you have not heard of yet. Boards and neighbours will name them.');
  } else if (v === 'menu') {
    s.title = 'Menu';
    p('You are given addresses, not routes. Ask people the way (T), follow the road posts between villages, keep your bearings with the compass at the top of the screen, and build your own map as you go. Work is optional and nothing has a deadline.');
    s.blocks.push({ type: 'keys', keys: [['T', 'Talk to the person in front of you'], ['E', 'Read a Post & Errands board or a public account'], ['N', 'Open or close this book'],
      ['1 – 5', 'Turn to a page of the book (or ← →)'], ['Enter', 'Do the highlighted action'], ['Esc', 'Close the book or end a conversation'], ['R', 'Mount or leave the loan horse']] });
    p('VR: right grip opens or closes the book. Point and press the right trigger to choose, stamp the map or draw.');
    act('Back to the round', () => setView('round'), { primary: true });
    act(state.hints ? 'Hide the next-step note on screen' : 'Show the next-step note on screen', () => { state.hints = !state.hints; render(); });
    act('Show the welcome again', () => setView('welcome'));
    act('Return to normal Wander', () => notify('In the game this leaves First Post for normal Wander.'));
    act('Restart First Post', () => { if (confirm('Restart the lab’s mock round? This only resets this page.')) { const skin = current.skin; state = startingState(); current.skin = skin; render(); } });
  } else if (v === 'conversation') {
    s.title = nameOf(state.near); s.subtitle = ROLE_LABELS[state.near];
    s.blocks.push({ type: 'chat', messages: state.chat.slice(-6), busy: state.chatBusy });
    s.fields.push({ id: 'chat', label: 'Say something', value: state.chatDraft });
    const send = btn('Send message', () => sendChat(state.chatDraft), { disabled: state.chatBusy || !state.chatDraft.trim() });
    send.send = true; inline([send]);
    for (const j of JOBS) if (j.recipient === state.near && state.jobs[j.id] === 'active') act('Deliver ' + j.title, () => deliver(j.id), { primary: true });
    act('Ask the way to Hollin Dale', () => sendChat('Which way is Hollin Dale?'), { disabled: state.chatBusy });
    act('Ask the way to Brackenmoor', () => sendChat('Which way is Brackenmoor?'), { disabled: state.chatBusy });
    const more = [btn('Show what I carry', () => sendChat('Could you look at these papers I carry?')), btn('Read: The current dispatch sheet', () => openDoc(ACCOUNTS['dispatch-now'].title, fill(ACCOUNTS['dispatch-now'].text)))];
    act(state.talkMore ? 'Fewer options' : 'More to ask (' + more.length + ')', () => { state.talkMore = !state.talkMore; render(); });
    if (state.talkMore) s.buttons.push(...more);
  } else if (v === 'stories') {
    s.title = 'Story: accounts and questions';
    const comparedCount = Object.keys(state.compared).length;
    for (const thread of THREADS) {
      const halves = thread.accounts.map(id => ({ id, held: state.held.includes(id) }));
      const ready = halves.every(x => x.held), compared = !!state.compared[thread.id];
      const hint = ready ? '' : 'There is a second account. Delivering “Catalog Copy” may turn it up; the reading stands in Ravenkeld and Brackenmoor hold a copy.';
      const accounts = halves.map(({ id, held }) => {
        if (!held) return { found: false, title: 'A second account', text: hint };
        const doc = ACCOUNTS[id], text = fill(doc.text);
        return { found: true, title: doc.title, text: excerpt(text),
          action: inline([btn('Open: ' + doc.title, () => openDoc(doc.title, text))])[0] };
      }).sort((a, b) => Number(b.found) - Number(a.found));
      const compare = compared ? null : inline([btn('Compare: ' + thread.title, () => { state.compared[thread.id] = true; notify('You lay the two accounts side by side. ' + thread.comparison); }, { disabled: !ready, primary: ready })])[0];
      s.blocks.push({ type: 'thread', title: thread.title, accounts, compared, comparison: thread.comparison, action: compare });
    }
    if (!state.hypothesis) {
      if (comparedCount < 2) p('Compare two different sets of accounts to see whether there is a pattern (' + comparedCount + ' of 2 so far).');
      act('Consider the larger pattern', () => { state.hypothesis = true; render(); }, { disabled: comparedCount < 2, primary: comparedCount >= 2 });
    } else {
      h('A first hypothesis');
      p('Perhaps the records and recollections are repeating parts of other lives.\nThe station archivist in Brackenmoor keeps the oldest papers. Ask Elsie Ward what else was filed twenty winters ago.');
    }
  } else if (v === 'document') {
    s.title = state.document?.title || 'Collected page'; p(state.document?.text || '');
    act('Back to accounts', () => setView('stories'), { primary: true });
    act('Collected pages', () => setView('library'));
  } else if (v === 'library') {
    s.title = 'Collected pages';
    for (const page of state.collected) act(page.title, () => openDoc(page.title, page.text));
    act('Back to my notebook', () => setView('notes'));
  } else {
    s.title = 'My notebook';
    const page = state.pages.find(x => x.id === state.pageId) || state.pages[0];
    // Grouped as a book would be: the pages of the notebook, the pen, then filing.
    for (const entry of state.pages) Object.assign(act(entry.title, () => { state.pageId = entry.id; render(); }), { current: entry.id === page.id, group: 'pages' });
    Object.assign(act('New page', () => { state.pageId = addNotebookPage({ pages: state.pages }).id; render(); }), { group: 'pages' });
    s.fields.push({ id: 'title', label: 'Page title', value: page.title }, { id: 'note', label: 'Write a note', value: page.text, multiline: true });
    s.drawing = page;
    Object.assign(act(state.erase ? 'Use pen' : 'Use eraser', () => { state.erase = !state.erase; render(); }), { group: 'pen' });
    Object.assign(act('Undo last stroke', () => { page.strokes.pop(); render(); }, { disabled: !page.strokes.length }), { group: 'pen' });
    Object.assign(act('Collected pages (' + state.collected.length + ')', () => setView('library')), { group: 'file' });
    Object.assign(act('Print / Save as PDF', () => notify('In the game this opens a printable journey book.')), { group: 'file' });
    Object.assign(act('Export notebook', () => notify('In the game this downloads your notebook as a file.')), { group: 'file' });
    Object.assign(act('Delete this page', () => {
      if (!confirm('Delete this notebook page?')) return;
      state.pages = state.pages.filter(x => x.id !== page.id);
      if (!state.pages.length) addNotebookPage({ pages: state.pages });
      state.pageId = state.pages[0].id; render();
    }), { group: 'danger' });
  }
  return s;
}

// ---- What the actions do in the lab ---------------------------------------------
function notify(text) { state.message = text; render(); }
function setView(view) { state.view = view; render(); }
function openDoc(title, text) { state.document = { title, text }; setView('document'); }
function close() { state.open = false; render(); }
function open(view = state.view === 'conversation' ? 'round' : state.view) { state.open = true; state.view = view; render(); }
function deliver(id) {
  state.jobs[id] = 'delivered';
  const j = job(id);
  state.message = nameOf(j.recipient) + ' takes the ' + j.title.toLowerCase() + '. “Thank you. These will fill the station’s flower pots.”';
  render(); stampOverlay(j);
}
function sendChat(text) {
  if (!text.trim() || state.chatBusy) return;
  state.chat.push({ role: 'user', text: text.trim() }); state.chatDraft = ''; state.chatBusy = true; render();
  setTimeout(() => {
    state.chat.push({ role: 'npc', text: REPLIES[state.reply++ % REPLIES.length] }); state.chatBusy = false; render();
  }, 800);
}
function markHere() {
  const tool = state.mapTool === 'erase' ? 'star' : state.mapTool;
  if (tool === 'label' && !state.mapLabel.trim()) return notify('Type a few words in the label box first.');
  addCourierMark(state.map, { kind: tool, text: state.mapLabel, x: 9, z: -2 });
  state.mapLabel = ''; notify('Marked beside the Post & Errands board in Ravenkeld.');
}
function mapClick(hit, u, v) {
  if (!hit) return;
  const at = hit.projection.unproject({ x: u * hit.width, y: v * hit.height });
  if (state.mapTool === 'erase') {
    if (!removeCourierMarkNear(state.map, at.x, at.z, 16 / hit.projection.scale)) return notify('Click on one of your own stamps or labels to rub it out.');
  } else {
    if (state.mapTool === 'label' && !state.mapLabel.trim()) return notify('Type a few words in the label box first, then click the map.');
    addCourierMark(state.map, { kind: state.mapTool, text: state.mapLabel, x: at.x, z: at.z }); state.mapLabel = '';
  }
  render();
}
function fieldChanged(id, value) {
  if (id === 'chat') state.chatDraft = value.slice(0, 320);
  else if (id === 'mapLabel') state.mapLabel = value.slice(0, 40);
  else { const page = state.pages.find(x => x.id === state.pageId); if (!page) return; if (id === 'title') page.title = value.slice(0, 100); else page.text = value; }
}
function primaryAction() { return lastScreen?.buttons.find(a => a.primary && !a.disabled) || null; }

// ---- Drawing the book: the same markup CourierUI.render() builds ---------------------
// A card's lines, sorted by what they say, so a look can set addresses, standing and
// wayfinding apart. (CourierUI would tag them where it builds them.)
const lineKind = text => /^(Address|Sender home address|Recipient home address):/.test(text) ? 'addr'
  : /^(Here in |You have written directions|No directions)/.test(text) ? 'way'
  : /✓|^(Waiting for|Has |Received )/.test(text) ? 'status' : '';
const el = (tag, text = '', className = '') => { const e = document.createElement(tag); e.textContent = text; e.className = className; return e; };
const DECO = ['cover', 'sheet', 'sheet-l', 'gutter', 'band', 'ribbon', 'stitch', 'folio-l', 'folio-r', 'corner'];
const FOLIO = { round: 1, map: 2, stories: 3, people: 4, notes: 5, menu: 6, document: 7, library: 8, welcome: 0, conversation: 9 };
let lastScreen = null;
function renderBook(host, skin) {
  const s = lastScreen, talk = state.view === 'conversation', primary = primaryAction();
  const before = host.querySelector('.content');
  const scroll = before && host.dataset.view === state.view ? before.scrollTop : 0;
  const active = document.activeElement, focus = host.contains(active) ? active.dataset?.field : null;
  const selection = focus ? active.selectionStart : null;
  const make = action => {
    const b = el('button', action.label, action.primary && !action.disabled ? 'primary' : action.current ? 'current' : '');
    b.disabled = !!action.disabled; b.onclick = action.run;
    if (action.stamp) { const sw = el('canvas', '', 'swatch'); sw.width = sw.height = 40; paintCourierStamp(sw.getContext('2d'), action.stamp, 40, 40); b.prepend(sw); }
    if (action === primary) { b.dataset.primary = 'true'; b.append(el('kbd', '↵')); }
    if (action.send) b.dataset.send = 'true';
    if (action.group) b.dataset.group = action.group;
    return b;
  };
  const row = (actions, className = 'actions') => { const r = el('div', '', className); for (const a of actions) r.append(make(a)); return r; };
  const panel = el('section', '', 'fg skin-' + skin + (talk ? ' talk' : ' book'));
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'First Post journey book');
  panel.dataset.view = state.view;
  for (const name of DECO) {
    const d = el('div', '', 'deco deco-' + name); d.setAttribute('aria-hidden', 'true');
    if (name === 'folio-l') d.textContent = String(FOLIO[state.view] * 2 + 6); if (name === 'folio-r') d.textContent = String(FOLIO[state.view] * 2 + 7);
    panel.append(d);
  }
  const header = el('header'), title = el('h2', s.title);
  if (s.subtitle) title.append(el('small', s.subtitle));
  header.append(title);
  if (!talk) {
    const st = standing(), pips = el('div', '', 'pips'); pips.setAttribute('aria-label', st.delivered + ' of ' + st.total + ' delivered');
    for (let i = 0; i < st.total; i++) pips.append(el('i', '', i < st.delivered ? 'pip on' : 'pip'));
    pips.append(el('span', st.rank)); header.append(pips);
    const menu = el('button', 'Menu', state.view === 'menu' ? 'current' : ''); menu.onclick = () => setView('menu'); header.append(menu);
  } else { const book = el('button', 'Open book'); book.onclick = () => setView('round'); header.append(book); }
  const closer = el('button', talk ? 'Leave · Esc' : 'Close · Esc'); closer.onclick = () => close(); header.append(closer);
  const content = el('div', '', 'content' + (host.dataset.view !== state.view ? ' turn' : ''));
  const loose = s.buttons.filter(a => !a.inline);
  const fieldInput = field => {
    const input = el(field.multiline ? 'textarea' : 'input');
    input.value = field.value; input.dataset.field = field.id;
    if (field.inline) { input.placeholder = field.label; input.setAttribute('aria-label', field.label); }
    input.oninput = () => {
      fieldChanged(field.id, input.value);
      if (field.id === 'chat') { for (const b of document.querySelectorAll('.fg [data-send]')) b.disabled = !state.chatDraft.trim() || state.chatBusy; }
      else if (field.id === 'title') renderAll({ except: host });
    };
    return input;
  };
  for (const block of s.blocks) {
    if (block.type === 'p') content.append(el('p', block.text, block.className || ''));
    else if (block.type === 'h') content.append(el('h3', block.text));
    else if (block.type === 'guide') {
      const g = el('div', '', 'guide'); g.append(el('strong', block.title), el('p', block.text));
      if (block.actions.length) g.append(row(block.actions)); content.append(g);
    } else if (block.type === 'card') {
      const c = el('div', '', 'card ' + (block.tone || '')), main = el('div', '', 'main'), head = el('div', block.title, 'title');
      if (block.badge) head.append(el('span', block.badge, 'badge'));
      main.append(head); for (const text of block.lines.filter(Boolean)) main.append(el('div', text, 'line ' + lineKind(text)));
      if (block.icon) c.append(el('div', block.icon, 'icon'));
      c.append(main); if (block.actions.length) c.append(row(block.actions, 'side')); content.append(c);
    } else if (block.type === 'thread') {
      const t = el('div', '', 'thread'), pair = el('div', '', 'pair');
      t.append(el('h3', block.title));
      block.accounts.forEach((account, i) => {
        if (i) pair.append(el('div', '', 'tie' + (block.compared ? ' tied' : '')));
        const paper = el('div', '', 'account' + (account.found ? '' : ' missing'));
        paper.append(el('b', account.title), el('p', account.text || 'Not found yet.'));
        if (account.action) { account.action.label = 'Read it'; paper.append(make(account.action)); }
        pair.append(paper);
      });
      t.append(pair);
      if (block.compared) t.append(el('div', 'What does not fit: ' + block.comparison, 'finding'));
      else if (block.action) t.append(row([block.action]));
      content.append(t);
    } else if (block.type === 'keys') {
      const grid = el('div', '', 'keys');
      for (const [key, what] of block.keys) grid.append(el('kbd', key), el('span', what));
      content.append(grid);
    } else if (block.type === 'tools') {
      const tools = row(block.actions, 'tools');
      if (block.field) tools.append(fieldInput(block.field));
      content.append(tools);
    } else if (block.type === 'posted') {
      const canvas = el('canvas', '', 'posted'); canvas.width = 900; canvas.height = 600; canvas.setAttribute('aria-label', block.label);
      block.paint(canvas.getContext('2d'), 900, 600); content.append(canvas);
    } else if (block.type === 'map') {
      const canvas = el('canvas', '', 'map'); canvas.width = 1000; canvas.height = 600; canvas.setAttribute('aria-label', 'Your map. Click to place the chosen stamp.');
      const projection = paintCourierMap(canvas.getContext('2d'), WORLD, state.map, state.mapMode, 1000, 600);
      const hit = { projection, width: 1000, height: 600 };
      canvas.onpointerdown = event => { const r = canvas.getBoundingClientRect(); mapClick(hit, (event.clientX - r.left) / r.width, (event.clientY - r.top) / r.height); };
      content.append(canvas);
    } else if (block.type === 'mapdesk') {
      const desk = el('div', '', 'mapdesk'), palette = el('div', '', 'palette'), sheet = el('div', '', 'mapsheet');
      palette.setAttribute('aria-label', 'Stamps and map actions');
      const stamps = row(block.tools, 'stamps'); stamps.setAttribute('role', 'group'); stamps.setAttribute('aria-label', 'Choose a stamp');
      const words = fieldInput(block.field);
      const rubRow = row([block.rub], 'erase');
      palette.append(el('h4', 'Stamps'), stamps, words, rubRow, el('h4', 'On the road'), row(block.actions, 'mapacts'));
      if (block.links.length) {
        palette.append(el('h4', 'Directions given'));
        const list = el('div', '', 'maplinks');
        for (const link of block.links) { const b = make(link); if (link.note) b.append(el('small', link.note)); list.append(b); }
        palette.append(list);
      }
      const canvas = el('canvas', '', 'map'); canvas.setAttribute('aria-label', 'Your map. Click to place the chosen stamp.');
      const hit = { projection: null, width: 1000, height: 600 };
      const paint = (w, h) => {
        const ratio = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
        const ctx = canvas.getContext('2d'); ctx.setTransform?.(ratio, 0, 0, ratio, 0, 0);
        hit.projection = paintCourierMap(ctx, WORLD, state.map, state.mapMode, w, h); hit.width = w; hit.height = h;
      };
      canvas.onpointerdown = event => { const r = canvas.getBoundingClientRect(); mapClick(hit, (event.clientX - r.left) / r.width, (event.clientY - r.top) / r.height); };
      const info = make(block.info); info.classList.add('info'); info.setAttribute('aria-label', 'About this map'); info.setAttribute('aria-expanded', String(!!block.intro)); info.textContent = 'i';
      sheet.append(canvas, info, el('p', block.caption, 'caption'));
      if (block.intro) {
        const slip = el('div', '', 'intro'); slip.setAttribute('role', 'note');
        slip.append(el('p', block.intro), make(block.introClose)); sheet.append(slip);
      }
      desk.append(sheet, palette); content.append(desk);
      host._mapObserver?.disconnect();
      if (typeof ResizeObserver === 'function') {
        let last = '';
        host._mapObserver = new ResizeObserver(() => {
          const w = Math.max(160, Math.floor(canvas.clientWidth)), h = Math.max(140, Math.floor(canvas.clientHeight));
          if (w + 'x' + h !== last) { last = w + 'x' + h; paint(w, h); }
        });
        host._mapObserver.observe(canvas);
      }
      paint(1000, 600);
    } else if (block.type === 'chat') {
      const chat = el('div', '', 'chat');
      for (const m of block.messages) chat.append(el('p', m.text, m.role === 'user' ? 'you' : ''));
      if (block.busy) chat.append(el('p', 'Thinking…', 'busy'));
      content.append(chat); queueMicrotask(() => { chat.scrollTop = chat.scrollHeight; });
      if (talk && loose.length) content.append(row(loose));
    }
  }
  let sayRow = null;
  for (const field of s.fields.filter(f => !f.inline)) {
    const input = fieldInput(field);
    if (field.id === 'chat') {
      input.placeholder = 'Say something… ask the way, ask about work'; input.setAttribute('aria-label', field.label);
      input.onkeydown = event => { if (event.key !== 'Enter') return; event.preventDefault(); if (state.chatDraft.trim()) sendChat(state.chatDraft); else primaryAction()?.run(); };
      sayRow = el('div', '', 'say'); sayRow.append(input, make(s.buttons.find(a => a.send)));
    } else { const label = el('label', field.label); label.append(input); content.append(label); }
  }
  if (s.drawing) {
    const page = s.drawing, canvas = el('canvas', '', 'draw'); canvas.width = 800; canvas.height = 480; canvas.setAttribute('aria-label', 'Draw a map or notes');
    const ctx = canvas.getContext('2d'); paintNotebookDrawing(ctx, page, 800, 480);
    const point = event => { const r = canvas.getBoundingClientRect(); return [Math.max(0, Math.min(1, (event.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (event.clientY - r.top) / r.height))]; };
    canvas.onpointerdown = event => { canvas.setPointerCapture(event.pointerId); state.stroke = notebookStroke([point(event)], state.erase); page.strokes.push(state.stroke); paintNotebookDrawing(ctx, page, 800, 480); };
    canvas.onpointermove = event => {
      if (!state.stroke) return; const [x, y] = point(event), last = state.stroke.points.at(-1);
      if (Math.hypot(last[0] - x, last[1] - y) < 0.002) return; state.stroke.points.push([x, y]); paintNotebookDrawing(ctx, page, 800, 480);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { if (state.stroke) { state.stroke = null; render(); } };
    content.append(canvas);
  }
  if (!talk && loose.length) {
    // The notebook's links come in kinds (page tabs, pen tools, file links): one row each,
    // so a look can place them around the drawing.
    if (state.view === 'notes' && loose.some(a => a.group)) {
      for (const kind of ['pages', 'pen', 'file']) {
        const part = loose.filter(a => (a.group === 'danger' ? 'file' : a.group) === kind);
        if (part.length) { const r = row(part); r.dataset.row = kind; content.append(r); }
      }
    } else content.append(row(loose));
  }
  const footer = el('footer', state.message);
  if (talk) panel.append(header, content, ...(sayRow ? [sayRow] : []));
  else {
    const body = el('div', '', 'body'), nav = el('nav');
    nav.setAttribute('aria-label', 'Pages of the book');
    TABS.forEach(([id, label], i) => {
      const b = el('button', '', id === state.view ? 'current' : ''); b.append(el('kbd', String(i + 1)), el('span', label));
      b.onclick = () => setView(id); nav.append(b);
    });
    const margin = marginNote(s); if (margin) nav.append(margin);
    body.append(nav, content); panel.append(header, body, footer);
  }
  host.replaceChildren(panel); host.dataset.view = state.view;
  content.scrollTop = scroll;
  // A catchword under the page says when the chapter carries on below the fold.
  const more = () => { panel.toggleAttribute('data-more', content.scrollHeight - content.clientHeight - content.scrollTop > 8); };
  content.addEventListener('scroll', more, { passive: true }); requestAnimationFrame(more);
  const target = focus ? panel.querySelector('[data-field="' + focus + '"]') : null;
  if (target) { target.focus({ preventScroll: true }); if (selection != null) target.setSelectionRange?.(selection, selection); }
}
function renderCover(host, skin) {
  const cover = el('button', '', 'fg-cover skin-' + skin);
  cover.setAttribute('aria-label', 'Open the book (N)');
  cover.append(el('span', 'First Post', 'fg-cover-title'), el('span', 'A courier’s field guide', 'fg-cover-sub'), el('span', 'Press N to open', 'fg-cover-hint'));
  for (const name of ['band', 'ribbon', 'stitch', 'label']) { const d = el('i', '', 'deco deco-' + name); d.setAttribute('aria-hidden', 'true'); cover.append(d); }
  cover.onclick = () => open();
  host.replaceChildren(cover); host.dataset.view = 'closed';
}
function stampOverlay(j) {
  const stamp = document.getElementById('fg-stamp');
  stamp.replaceChildren(el('span', placeOf(j.recipient)), el('strong', 'Delivered'), el('span', standing().delivered + ' of ' + standing().total));
  stamp.classList.remove('show'); void stamp.offsetWidth; stamp.classList.add('show');
}

// ---- The lab around the book ------------------------------------------------------
const current = { skin: 'a', compare: false };
const stage = document.getElementById('stage');
function hosts() {
  const skins = current.compare ? SKINS.map(x => x.id) : [current.skin];
  if (stage.dataset.layout !== skins.join(',')) {
    stage.replaceChildren(...skins.map(id => {
      const frame = el('div', '', 'fg-frame'), label = el('div', SKINS.find(x => x.id === id).name, 'fg-frame-label'), host = el('div', '', 'fg-host');
      host.dataset.skin = id; frame.append(label, host); return frame;
    }));
    stage.dataset.layout = skins.join(',');
  }
  stage.classList.toggle('compare', current.compare);
  return [...stage.querySelectorAll('.fg-host')];
}
function renderAll({ except = null } = {}) {
  lastScreen = state.open ? screen() : null;
  for (const host of hosts()) {
    if (host === except) continue;
    if (state.open) renderBook(host, host.dataset.skin); else renderCover(host, host.dataset.skin);
  }
  fitCompare();
}
function render() { renderAll(); syncControls(); fitCompare(); }
// The lab bar's height changes when its description wraps; keep the stage below it.
if (typeof ResizeObserver === 'function') { const bar = document.querySelector('.lab-bar'); if (bar) new ResizeObserver(() => fitCompare()).observe(bar); }
function fitCompare() {
  const bar = document.querySelector('.lab-bar');
  if (bar) document.documentElement.style.setProperty('--bar', bar.offsetHeight + 'px');
  for (const host of stage.querySelectorAll('.fg-host')) {
    const frame = host.parentElement;
    if (!current.compare) { host.style.removeProperty('--fit'); frame.style.removeProperty('height'); continue; }
    const fit = Math.min(1, frame.clientWidth / 1080), label = frame.querySelector('.fg-frame-label');
    host.style.setProperty('--fit', String(fit));
    frame.style.height = Math.ceil(720 * fit + (label?.offsetHeight || 0)) + 'px';
  }
}
function syncControls() {
  for (const b of document.querySelectorAll('[data-skin-pick]')) b.setAttribute('aria-pressed', String(!current.compare && b.dataset.skinPick === current.skin));
  const compare = document.getElementById('compare'); compare.setAttribute('aria-pressed', String(current.compare));
  document.getElementById('about').textContent = current.compare ? 'All four side by side, sharing one round: a click or key in any of them turns every book.' : SKINS.find(x => x.id === current.skin).about;
  const jump = document.getElementById('jump'); jump.value = state.open ? state.view : 'closed';
  document.body.dataset.skin = current.compare ? 'compare' : current.skin;
  try { localStorage.setItem('fg-lab', JSON.stringify(current)); } catch { /* per-viewer convenience only */ }
}

// The game's keys, as CourierUI.onKey handles them.
window.addEventListener('keydown', event => {
  const t = event.target, typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(t?.tagName) || t?.isContentEditable;
  const swallow = () => { event.preventDefault(); event.stopImmediatePropagation(); };
  if (t?.closest?.('.lab-bar')) return;
  if (!state.open) { if (event.code === 'KeyN' && !event.repeat && !typing) { open(); swallow(); } return; }
  if (event.code === 'Escape') { close(); return swallow(); }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const onButton = t?.tagName === 'BUTTON';
  if (state.view === 'conversation') {
    if (typing) return;
    if (event.key === 'Enter') { if (!onButton && primaryAction()) { primaryAction().run(); swallow(); } return; }
    if (event.key?.length === 1) document.querySelector('.fg [data-field="chat"]')?.focus({ preventScroll: true });
    return;
  }
  if (typing) return;
  if (event.code === 'KeyN' && !event.repeat) { close(); return swallow(); }
  const digit = /^Digit([1-9])$/.exec(event.code);
  if (digit && TABS[digit[1] - 1]) { setView(TABS[digit[1] - 1][0]); return swallow(); }
  if (event.code === 'ArrowRight' || event.code === 'ArrowLeft') {
    const i = TABS.findIndex(([id]) => id === state.view), step = event.code === 'ArrowRight' ? 1 : -1;
    setView(TABS[(Math.max(0, i) + (i < 0 ? 0 : step) + TABS.length) % TABS.length][0]); return swallow();
  }
  if (event.key === 'Enter' && !onButton && primaryAction()) { primaryAction().run(); swallow(); }
}, true);

function initControls() {
  try { Object.assign(current, JSON.parse(localStorage.getItem('fg-lab') || '{}')); } catch { /* ignore */ }
  const params = new URLSearchParams(location.search);
  if (params.get('skin') && SKINS.some(x => x.id === params.get('skin'))) { current.skin = params.get('skin'); current.compare = false; }
  if (params.has('compare')) current.compare = true;
  if (params.get('view')) state.view = params.get('view');
  const picks = document.getElementById('skins');
  for (const skin of SKINS) {
    const b = el('button', skin.short); b.dataset.skinPick = skin.id; b.title = skin.about;
    b.onclick = () => { current.skin = skin.id; current.compare = false; render(); };
    picks.append(b);
  }
  document.getElementById('compare').onclick = () => { current.compare = !current.compare; render(); };
  const jump = document.getElementById('jump');
  for (const [value, label] of [['round', 'Round'], ['map', 'Map'], ['stories', 'Story'], ['people', 'People'], ['notes', 'Notebook'], ['menu', 'Menu'],
    ['library', 'Collected pages'], ['document', 'A collected page'], ['conversation', 'Talking with Ada Dale'], ['welcome', 'Welcome'], ['closed', 'Book closed']]) {
    const o = el('option', label); o.value = value; jump.append(o);
  }
  jump.onchange = () => {
    if (jump.value === 'closed') return close();
    if (jump.value === 'document' && !state.document) state.document = { title: state.collected[1].title, text: state.collected[1].text };
    open(jump.value);
  };
  document.getElementById('reset').onclick = () => { state = startingState(); render(); };
  window.addEventListener('resize', fitCompare);
}
initControls();
render();
