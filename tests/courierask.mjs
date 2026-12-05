import test from 'node:test';
import assert from 'node:assert/strict';
import { ASK_LINES, askIntent } from '../src/courierask.mjs';

async function world() {
  const { createLivingWorldState } = await import('../src/livingworldstate.mjs');
  const { CourierController, initializeCourier } = await import('../src/courier.mjs');
  const { COURIER_ROLES } = await import('../src/couriercontent.mjs');
  const state = createLivingWorldState({ worldSeed: 20260612, playerId: 'player:local' });
  const cast = Object.fromEntries(Object.keys(COURIER_ROLES).map(role => { state.entities['npc:' + role] = { id: 'npc:' + role, kind: 'npc', name: role }; return [role, { id: 'npc:' + role, name: role, place: COURIER_ROLES[role] }]; }));
  initializeCourier(state, { places: { A: { id: 'a', name: 'Ash', x: 0, z: 0 }, B: { id: 'b', name: 'Bell', x: 1000, z: 0 }, H: { id: 'h', name: 'Hazel', x: 500, z: 300 } }, cast, routes: {} }, { storySeed: 12 });
  const sites = { 'settlement:1:1': { id: 'settlement:1:1', name: 'Thornby', x: 9000, z: 0 }, 'settlement:2:2': { id: 'settlement:2:2', name: 'Wickham', x: 12000, z: 0 } };
  const home = { 'npc:wren': 'settlement:1:1', 'npc:tom': 'settlement:1:1', 'npc:ida': 'settlement:2:2', 'npc:bram': 'settlement:2:2' };
  const names = { 'npc:wren': 'Wren Mallory', 'npc:tom': 'Tom Reed', 'npc:ida': 'Ida Fenn', 'npc:bram': 'Bram Oakes' };
  for (const [id, site] of Object.entries(home)) state.entities[id] = { id, kind: 'npc', name: names[id], residence: { settlementId: site } };
  const player = { ...sites['settlement:1:1'] };
  const c = new CourierController({ getState: () => state, getPlayer: () => player, getNpcPosition: id => sites[home[id]],
    getSourcePosition: () => null, getPlace: id => sites[id] || null, getNpcPlace: id => home[id] || null });
  const S = () => state.courier;
  const goTo = site => Object.assign(player, sites[site]);
  // The cradle song: one half pinned up by Wren in Thornby, the other waiting to be handed over by Ida in Wickham.
  const place = (account, by, site, ch, stance) => {
    S().plot.accounts[account] = { by, name: names[by], site, siteName: sites[site].name, stance };
    (S().plot.sites[site] ||= { name: sites[site].name, offers: [] }).offers.push({ a: account, ch, at: 1 });
    S().plot.stances[by] = stance;
  };
  return { state, c, S, goTo, place };
}

test('a question about something the courier carries is told from a remark that only mentions it', () => {
  assert.deepEqual(askIntent('Do you know anything about FP-17?').tells, ['post', 'post-book']);
  assert.deepEqual(askIntent('Have you heard a cradle song, “sleep now, the road will keep”?').tells, ['lullaby']);
  assert.deepEqual(askIntent('who made the hay knife').tells, ['tool']);
  assert.deepEqual(askIntent('tell me about the well rope').tells, ['rope']);
  assert.deepEqual(askIntent('Anything strange happen around here?'), { tells: [], general: true });
  assert.equal(askIntent('Here is your parcel, the receipt is inside.'), null, 'a statement is not a question');
  assert.equal(askIntent('I found a brass button'), null);
  assert.equal(askIntent('Is there any work?'), null, 'asking for work is the work desk’s, not the story’s');
});

test('asked out loud, a neighbour points to whoever wrote it, and the writer tells it: it goes in the book as heard', async () => {
  const { c, S, goTo, place } = await world();
  c.grantEvidence(S(), 'dispatch-now');
  place('lullaby-a', 'npc:wren', 'settlement:1:1', 'stand', 'curious');
  place('lullaby-b', 'npc:ida', 'settlement:2:2', 'handed', 'relieved');
  goTo('settlement:1:1');
  const pointed = c.ask('npc:tom', 'Do you know anything about a cradle song?');
  assert.equal(pointed.handled, true);
  assert.equal(pointed.reply.text, 'Wren Mallory pinned something about that up by the well here. Read it for yourself.');
  assert.equal(S().asked.length, 1, 'kept for the Asked around page');
  assert.equal(S().asked[0].name, 'Tom Reed');
  c.ask('npc:tom', 'Do you know anything about a cradle song?');
  assert.equal(S().asked.length, 1, 'the same pointer is not written twice');
  const told = c.ask('npc:wren', 'Have you heard of a lullaby?');
  assert.ok(told.reply.text.startsWith(ASK_LINES.tell.curious));
  assert.match(told.reply.text, /Sleep now, the road will keep/);
  assert.equal(told.evidenceId, 'lullaby-a');
  assert.deepEqual(S().evidence['lullaby-a'].heard, { by: 'npc:wren', name: 'Wren Mallory' });
  // Tom, asked again, knows the courier has it now, and points on to the other half, in Wickham, by place alone.
  const away = c.ask('npc:tom', 'Do you know anything about a cradle song?');
  assert.equal(away.reply.text, 'I have heard talk of something like that over in Wickham. Ask there.');
  c.shareEvidence('npc:tom', ['lullaby-a']);
  assert.equal(c.ask('npc:tom', 'what about the cradle song?').reply.text, 'Ida Fenn in Wickham would know. I have heard them speak of it.',
    'someone shown the paper has heard who else sings it');
  // The writer of a paper waiting to be handed over hands it over when asked.
  goTo('settlement:2:2');
  const handed = c.ask('npc:ida', 'Do you know a song that goes sleep now, the road will keep?');
  assert.equal(handed.evidenceId, 'lullaby-b');
  assert.match(handed.reply.text, /New in your book/);
  assert.equal(S().evidence['lullaby-b'].heard, undefined, 'a paper handed over is the paper itself');
  assert.equal(c.ask('npc:bram', 'Have you heard a lullaby?').reply.text, ASK_LINES.known, 'nothing left to find');
});

test('temperament decides how a writer answers: the denying want a paper first, the frightened say it once', async () => {
  const { c, S, goTo, place } = await world();
  c.grantEvidence(S(), 'dispatch-now');
  place('tool-new', 'npc:wren', 'settlement:1:1', 'stand', 'denying');
  place('rope', 'npc:tom', 'settlement:1:1', 'stand', 'afraid');
  goTo('settlement:1:1');
  assert.equal(c.ask('npc:wren', 'Who made this hay knife?').reply.text, ASK_LINES.wantsPaper);
  assert.equal(S().evidence['tool-new'], undefined);
  c.shareEvidence('npc:wren', ['dispatch-now']);
  const told = c.ask('npc:wren', 'Who made this hay knife?');
  assert.ok(told.reply.text.startsWith(ASK_LINES.tell.denying));
  assert.match(told.reply.text, /notch cut in the handle/);
  const once = c.ask('npc:tom', 'Do you know anything about the well rope?');
  assert.ok(once.reply.text.startsWith(ASK_LINES.tell.afraid));
  assert.equal(S().knowledge['npc:tom'].hushed, true);
  assert.match(c.contextForNpc('npc:tom').belief, /will not speak of it again/);
  S().knowledge['npc:tom'].avoids = true;
  assert.equal(c.ask('npc:tom', 'Do you know anything about the well rope?').reply.text, ASK_LINES.avoids);
});

test('anything strange? is answered about this place only, and nothing is told before the story has begun', async () => {
  const { c, S, goTo, place } = await world();
  place('tally', 'npc:ida', 'settlement:2:2', 'stand', 'curious');
  goTo('settlement:2:2');
  assert.equal(c.ask('npc:bram', 'Anything strange around here?').reply.text, ASK_LINES.nothing[c.contextForNpc('npc:bram').stance], 'not before the dispatch sheet');
  c.grantEvidence(S(), 'dispatch-now');
  assert.equal(c.ask('npc:bram', 'Anything strange around here?').reply.text, 'Ida Fenn pinned something about that up by the well here. Read it for yourself.');
  goTo('settlement:1:1');
  const stance = c.contextForNpc('npc:tom').stance;
  assert.equal(c.ask('npc:tom', 'Has anything odd happened here?').reply.text, ASK_LINES.nothing[stance], 'Wickham’s news is not Thornby’s');
  assert.equal(c.ask('npc:tom', 'Ever seen a ship?').reply.text, ASK_LINES.unknown[stance], 'a clue nobody here holds');
  assert.equal(c.ask('npc:tom', 'Do you know anything about the brass button?').reply.text, 'It is kept at the reading stand in Ash. Go and read it.',
    'a tutorial paper is at its own stand');
});

test('the courier’s words reach the question by voice or typing, and the answer is the game’s, not a model’s', async () => {
  const { handleCourierUtterance } = await import('../src/courierdialogue.mjs');
  const { c, S, goTo, place } = await world();
  c.grantEvidence(S(), 'dispatch-now');
  place('lullaby-a', 'npc:wren', 'settlement:1:1', 'stand', 'relieved');
  goTo('settlement:1:1');
  const said = handleCourierUtterance(c, 'npc:tom', 'Have you heard a cradle song?');
  assert.equal(said.handled, true); assert.equal(said.asked, true);
  assert.match(said.reply.text, /Wren Mallory/);
  assert.equal(handleCourierUtterance(c, 'npc:tom', 'Lovely weather for a walk.'), null, 'ordinary talk is left to the conversation');
});

test('anything strange? to someone keeping a letter for the courier gets the letter, though it is no tell', async () => {
  const { c, S, goTo, place } = await world();
  place('own-letter', 'npc:ida', 'settlement:2:2', 'handed', 'curious');
  c.grantEvidence(S(), 'dispatch-now');
  goTo('settlement:2:2');
  const stance = c.contextForNpc('npc:bram').stance;
  assert.equal(c.ask('npc:bram', 'Do you know anything about the papers that do not agree?').reply.text, ASK_LINES.nothing[stance], 'not theirs to give');
  const answer = c.ask('npc:ida', 'Do you know anything about the papers that do not agree?');
  assert.equal(answer.evidenceId, 'own-letter');
  assert.ok(S().evidence['own-letter'], 'handed over');
  assert.match(answer.reply.text, /New in your book/);
});
