import test from 'node:test';
import assert from 'node:assert/strict';
import { KEEPSAKES, OFFICE_AFTER, OFFICE_SIZE, createOffice, officeCandidates, officeFootprint, officeHoles, officeKeepsakes, officePoint, officeRoutes,
  officeText, officeWalls, recordKeepsake, recordOfficeDelivery } from '../src/courieroffice.mjs';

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

test('the office keeps each road the post went along, a pigeonhole for each place, and what was given for it', () => {
  const story = {};
  assert.deepEqual(recordOfficeDelivery(story, { from: 'a', to: 'b', toName: 'Bell', delivered: 1, def: {} }), ['first']);
  recordOfficeDelivery(story, { from: 'b', to: 'a', toName: 'Ash', delivered: 2, def: { chain: 'c1' } });
  recordOfficeDelivery(story, { from: 'a', to: 'b', toName: 'Bell', delivered: 3, def: { fragile: true }, condition: 'chipped' });
  assert.deepEqual(officeRoutes(story), [{ a: 'a', b: 'b', count: 3 }], 'there and back is one road');
  assert.deepEqual(officeHoles(story).map(hole => [hole.name, hole.count, hole.letters]), [['Bell', 2, 2], ['Ash', 1, 1]]);
  assert.deepEqual(officeKeepsakes(story).map(item => item.id).sort(), ['chain', 'first'], 'a chipped cup earns no cup');
  assert.deepEqual(recordOfficeDelivery(story, { from: 'a', to: 'b', delivered: 10, def: { dead: true, fragile: true } }).sort(), ['dead', 'fragile', 'ten']);
  assert.equal(recordKeepsake(story, 'lamp', 5), true); assert.equal(recordKeepsake(story, 'lamp', 6), false, 'once');
  assert.equal(recordKeepsake(story, 'nonsense'), false);
  assert.match(officeText(story, 'holes'), /Bell 3, Ash 1/);
  assert.match(officeText(story, 'shelf'), /A spent match\. The one that lit the lamp/);
  assert.match(officeText(story, 'map'), /1 road, 4 deliveries/);
  assert.match(officeText({}, 'shelf'), /bare/);
  assert.equal(new Set(KEEPSAKES.map(item => item.kind)).size, KEEPSAKES.length, 'each looks different on the shelf');
  assert.deepEqual(createOffice(), { granted: false, routes: {}, holes: {}, keepsakes: {} });
});

test('the room stands round the board, faces it, and has walls only at the back and sides', () => {
  const desk = { x: 100, z: 50 }, candidates = officeCandidates(desk);
  assert.equal(candidates.length, 36);
  for (const spot of candidates.slice(0, 5)) {
    const front = officePoint(spot, spot.yaw, 0, 5);
    assert.ok(Math.hypot(front.x - desk.x, front.z - desk.z) < Math.hypot(spot.x - desk.x, spot.z - desk.z), 'the open front is toward the board');
  }
  const spot = { x: 0, z: 0, yaw: 0 };
  assert.deepEqual(officePoint(spot, 0, 1, 2), { x: 1, z: 2 });
  const turned = officePoint(spot, Math.PI / 2, 0, 1);
  assert.ok(Math.abs(turned.x - 1) < 1e-9 && Math.abs(turned.z) < 1e-9, 'turned as three.js turns a group');
  assert.equal(officeFootprint(spot, 0).length, 9);
  const walls = officeWalls(spot, 0, 3);
  assert.deepEqual(walls.map(wall => wall.id), ['courier-office:back', 'courier-office:left', 'courier-office:right']);
  assert.ok(walls.every(wall => wall.az <= OFFICE_SIZE.depth / 2 + 1e-9 && wall.minY < 3 && wall.maxY === 3 + OFFICE_SIZE.height));
});

test('after enough deliveries the dispatcher gives the courier the room, and deliveries fill it', async () => {
  const { c, S, sites, thornby, wickham, player } = await world();
  assert.equal(c.grantOffice(), null, 'not before the round has been shown');
  // Deliver a dead letter by hand, so its keepsake and road are both kept.
  c.placeDeadLetter({ x: 9000, z: 1400, site: 'cave', sender: thornby[0], recipient: wickham[0], senderKey: 'settlement:1:1', recipientKey: 'settlement:2:2',
    homeCompass: 'east', heardAt: 'settlement:1:1', rumour: 'Tom says so.', day: 1 });
  Object.assign(player, { x: 9001, z: 1400 }); c.pickUpDead();
  Object.assign(player, sites['settlement:2:2']);
  const def = Object.values(S().plot.jobs).find(item => item.dead);
  const done = c.handoff(def.id, wickham[0].id);
  assert.equal(done.ok, true);
  assert.deepEqual(done.keepsakes.sort(), ['dead', 'first']);
  assert.match(done.message, /Something to keep for your post office: your first receipt, a brown, pressed leaf\./);
  assert.deepEqual(officeRoutes(S()), [{ a: 'settlement:1:1', b: 'settlement:2:2', count: 1 }]);
  assert.equal(officeHoles(S())[0].name, 'Wickham');
  S().plot.delivered = OFFICE_AFTER;
  const given = c.grantOffice();
  assert.equal(given.ok, true); assert.match(given.message, /your post office/);
  assert.equal(c.officeGranted(), true);
  assert.equal(c.grantOffice(), null, 'once');
});
