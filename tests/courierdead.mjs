import test from 'node:test';
import assert from 'node:assert/strict';
import { DEAD_LETTERS, DEAD_SITES, chooseDeadSite, deadLetterClues, deadRumour } from '../src/courierdead.mjs';

async function world() {
  const { createLivingWorldState } = await import('../src/livingworldstate.mjs');
  const { CourierController, initializeCourier } = await import('../src/courier.mjs');
  const { COURIER_ROLES } = await import('../src/couriercontent.mjs');
  const state = createLivingWorldState({ worldSeed: 20260612, playerId: 'player:local' });
  const cast = Object.fromEntries(Object.keys(COURIER_ROLES).map(role => { state.entities['npc:' + role] = { id: 'npc:' + role, kind: 'npc', name: role }; return [role, { id: 'npc:' + role, name: role, place: COURIER_ROLES[role] }]; }));
  initializeCourier(state, { places: { A: { id: 'a', name: 'Ash', x: 0, z: 0 }, B: { id: 'b', name: 'Bell', x: 1000, z: 0 }, H: { id: 'h', name: 'Hazel', x: 500, z: 300 } }, cast, routes: {} }, { storySeed: 21 });
  const sites = { 'settlement:1:1': { id: 'settlement:1:1', name: 'Thornby', x: 9000, z: 0 }, 'settlement:2:2': { id: 'settlement:2:2', name: 'Wickham', x: 12000, z: 0 } };
  const person = (id, name, site) => { state.entities[id] = { id, kind: 'npc', name }; return { id, name, role: 'farmer', home: { id: 'home:' + id, name: name + '’s home', x: sites[site].x, z: 0 } }; };
  const thornby = [person('npc:t1', 'Wren Mallory', 'settlement:1:1'), person('npc:t2', 'Tom Reed', 'settlement:1:1')];
  const wickham = [person('npc:w1', 'Ida Fenn', 'settlement:2:2'), person('npc:w2', 'Bram Oakes', 'settlement:2:2')];
  const player = { ...sites['settlement:1:1'] };
  const positions = Object.fromEntries([...thornby.map(p => [p.id, sites['settlement:1:1']]), ...wickham.map(p => [p.id, sites['settlement:2:2']])]);
  const c = new CourierController({ getState: () => state, getPlayer: () => player, getNpcPosition: id => positions[id],
    getSourcePosition: () => null, getPlace: id => sites[id] || null, getNpcPlace: id => positions[id]?.id || null });
  c.pendingOffers = new Map();
  return { state, c, sites, thornby, wickham, player, S: () => state.courier };
}
const rumourFor = () => deadRumour({ teller: 'Tom Reed', site: 'cave', placeName: 'Thornby', compass: 'north', walk: 'half an hour' });
const lay = (c, thornby, wickham, extra = {}) => c.placeDeadLetter({ x: 9000, z: 1400, site: 'cave', sender: thornby[0], recipient: wickham[0],
  senderKey: 'settlement:1:1', recipientKey: 'settlement:2:2', homeCompass: 'east', heardAt: 'settlement:1:1', rumour: rumourFor(), day: 5, ...extra });

test('a dead letter keeps the end of a family name, an initial, its signer and what it was about, never the whole name', () => {
  for (const letter of DEAD_LETTERS) {
    const clues = deadLetterClues({ sender: 'Wren Mallory', recipient: 'Ida Fenn', placeName: 'Wickham', homeCompass: 'east', years: 12, topic: letter.id }).join(' ');
    assert.match(clues, /“…enn”/); assert.match(clues, /Dear I…/); assert.match(clues, /signed “Wren”/); assert.match(clues, /12 years ago/);
    assert.match(clues, /Wickham/); assert.match(clues, /east/);
    assert.doesNotMatch(clues, /Ida|Fenn|Mallory/, letter.id + ' gives nothing whole away');
    assert.match(letter.reaction, /\{to\}/); assert.match(letter.reaction, /\{from\}/);
  }
  assert.match(deadLetterClues({ sender: 'Wren', recipient: 'Bo', placeName: 'X', homeCompass: 'north', years: 7, topic: 'rider' })[0], /“…o”/, 'a short name still keeps a letter back');
  assert.equal(rumourFor(), 'Tom Reed says a shepherd saw an old post satchel at the cave mouth, half an hour north of Thornby. Nobody has wanted to touch it.');
});

test('it lies at an old site, not too near the place and not too far, the same one for the same day', () => {
  const from = { x: 0, z: 0 };
  const sites = [{ kind: 'cave', x: 100, z: 0 }, { kind: 'tower', x: 600, z: 0 }, { kind: 'ring', x: 0, z: 1200 }, { kind: 'giant', x: 500, z: 500 }, { kind: 'cairn', x: 5000, z: 0 }];
  const picks = new Set(Array.from({ length: 30 }, (_, day) => chooseDeadSite({ seed: 9, day, key: 'k', from, sites }).kind));
  assert.deepEqual([...picks].sort(), ['ring', 'tower'], 'the cave is on the doorstep, the cairn a day off, and a great tree is no ruin');
  assert.deepEqual(chooseDeadSite({ seed: 9, day: 4, key: 'k', from, sites }), chooseDeadSite({ seed: 9, day: 4, key: 'k', from, sites }));
  assert.equal(chooseDeadSite({ seed: 9, day: 4, key: 'k', from, sites: [] }), null);
  assert.deepEqual(Object.keys(DEAD_SITES).sort(), ['cairn', 'cave', 'ring', 'tower']);
});

test('heard of in one place, found at the cave, and worked out in another: the right person is handed it by talking', async () => {
  const { handleCourierUtterance } = await import('../src/courierdialogue.mjs');
  const { c, S, sites, thornby, wickham, player } = await world();
  const dead = lay(c, thornby, wickham);
  assert.ok(dead); assert.equal(dead.heardAt, 'settlement:1:1');
  assert.equal(lay(c, thornby, wickham), null, 'one at a time');
  assert.equal(c.guidance().title, 'An old satchel');
  assert.match(c.guidance().text, /cave mouth, half an hour north of Thornby/);
  // In Thornby, "anything strange?" is the satchel; in Wickham it is not their news.
  assert.match(c.ask('npc:t2', 'Anything strange around here?').reply.text, /^Only the old post satchel\. Tom Reed says/);
  Object.assign(player, sites['settlement:2:2']);
  assert.doesNotMatch(c.ask('npc:w2', 'Anything strange around here?').reply.text, /satchel/);
  assert.equal(c.pickUpDead().ok, false, 'from where it lies, not from afar');
  Object.assign(player, { x: 9001, z: 1400 });
  const picked = c.pickUpDead();
  assert.equal(picked.ok, true);
  assert.match(picked.message, /^Lying just inside the mouth of the cave is a letter that never arrived\./);
  assert.match(picked.message, /Dear I…/);
  assert.equal(S().plot.dead, undefined);
  const def = Object.values(S().plot.jobs).find(item => item.dead);
  assert.equal(def.title, 'A Dead Letter'); assert.equal(def.unaddressed, true);
  assert.equal(S().jobs[def.id].state, 'active');
  assert.equal(c.guidance().title, 'Whose letter is this?');
  assert.doesNotMatch(c.guidance().text, /Ida|Fenn/, 'the book does not say whose it is');
  // The wrong person in the right place says so; the right one is handed it.
  Object.assign(player, sites['settlement:2:2']);
  const wrong = handleCourierUtterance(c, wickham[1].id, 'I found this letter, is it yours?');
  assert.match(wrong.reply.text, /fall apart/); assert.match(wrong.reply.text, /Someone here/);
  const right = handleCourierUtterance(c, wickham[0].id, 'I found this old letter in a cave, is it yours?');
  assert.equal(right.delivered, def.id);
  assert.match(right.reply.text, /Wren/);
  assert.equal(S().jobs[def.id].state, 'delivered');
  assert.equal(lay(c, thornby, wickham, { day: 6 }), null, 'and not again for a few days');
  assert.ok(lay(c, thornby, wickham, { day: 8 }), 'but in time there is another');
});

test('with a road letter and a dead letter both carried, each place is shown the one meant for it', async () => {
  const { handleCourierUtterance } = await import('../src/courierdialogue.mjs');
  const { c, S, sites, thornby, wickham, player } = await world();
  lay(c, thornby, wickham);
  Object.assign(player, { x: 9001, z: 1400 }); c.pickUpDead();
  assert.ok(c.dropLetter({ x: 9000, z: 5, sender: wickham[1], recipient: thornby[1], senderKey: 'settlement:2:2', recipientKey: 'settlement:1:1', homeCompass: 'south', day: 5 }));
  Object.assign(player, { x: 9000, z: 5 }); assert.equal(c.pickUpDropped().ok, true);
  Object.assign(player, sites['settlement:1:1']);
  assert.match(handleCourierUtterance(c, thornby[0].id, 'I found a letter, is it yours?').reply.text, /My dear T…/, 'Thornby is shown the road letter');
  Object.assign(player, sites['settlement:2:2']);
  assert.match(handleCourierUtterance(c, wickham[1].id, 'I found a letter, is it yours?').reply.text, /fall apart/, 'Wickham the dead one');
  assert.equal(Object.values(S().plot.jobs).filter(def => def.unaddressed && S().jobs[def.id].state === 'active').length, 2);
});
