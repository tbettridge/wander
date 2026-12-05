import * as THREE from 'three';
import { CourierController, initializeCourier } from './courier.mjs';
import { COURIER_JOBS, COURIER_PENNANTS, COURIER_PREFIX, COURIER_ROLES, courierCompass, courierWalkTime } from './couriercontent.mjs';
import { courierAnswerOffer, courierDeliver, finishWelcome, handleCourierUtterance } from './courierdialogue.mjs';
import { WELCOME_PARTING, welcomeLines } from './courierwelcome.mjs';
import { NotebookStore, collectNotebookPage } from './notebook.mjs';
import { CourierUI } from './courierui.js';
import { paintCourierMap, paintPostedVillageMap, revealCourierPlace } from './couriermap.mjs';
import { OFFICE_SIZE, officeCandidates, officeFootprint, officeHoles, officeKeepsakes, officePoint, officeRoutes, officeText, officeWalls } from './courieroffice.mjs';
import { CourierXRPanel } from './courierxr.js';
import { settlementsAround } from './settlementplacement.mjs';
import { cachedSettlementPlan } from './settlementspatial.mjs';
import { activateSettlementResidents } from './npcresidenceregistry.mjs';
import { createSettlementResidentIdentity } from './npcresidentidentity.mjs';
import { settlementOrigin } from './settlementorigin.mjs';
import { applyArrival, planArrival } from './courierdirector.mjs';
import { addRoadArm, placeRoadPosts, routePolyline } from './courierroads.mjs';
import { STORY_FIRST, storyHash } from './courierstory.mjs';
import { POST_OPENS_HOUR, postOpen, sightedFrom, sightedText, waysideFor, whereaboutsLine } from './courierpost.mjs';
import { interiorInterest } from './interiorvisibility.mjs';
import { buildingPlaceLabel } from './settlementnames.mjs';
import { findRoute } from './npcnavgraph.mjs';
import { trailFrameAtArc } from './trails.js';
import { worldGenerationScope } from './worldgeneration.mjs';
import { STATION_LAYOUT } from './railstation.mjs';
import { landmarksAround, majorLandmarksAround } from './landmarks.js';
import { lighthouseLocalPoint, lighthouseOnGallery, lighthousePlanInWorld, lighthouseStairRoute, lighthouseTrailhead, lighthouseWorldPoint } from './lighthouseplan.mjs';
import { lighthouseHousehold, lighthouseResidentPlan } from './lighthouseresidents.mjs';
import { buildingWorldPoint } from './buildingplan.mjs';
import { revealCourierMap } from './couriermap.mjs';
import { caveAnchorsAround } from './cavegen.mjs';
import { DEAD_SITES, chooseDeadSite, deadRumour } from './courierdead.mjs';
import { WALK_SPEED } from './pace.mjs';
import { mountPrompt } from './horseriding.mjs';
import { BEAM_SIGHT_RANGE, KEEPER_CLIMB_HOUR, KEEPER_DOWN_HOUR, LAMP_HOLD_SECONDS, LAMP_OUT_REACH, LIGHTHOUSE_ROUND_REACH, SPOUSE_HOME_HOUR, addBeamArms, beamDirections, beamVisibleFrom, galleryView, galleryViewText,
  keeperDoorNote, keeperFeverLine, keeperLine, keeperLog, keeperSchedule, lampLit, lampNight, lampOutDoorNote, lampOutDue, lampOutLit, LAMP_OUT_FROM_HOUR, LAMP_UNSEEN_HOUR, lightShortName } from './courierlighthouse.mjs';

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const OFFICE_PROMPTS = Object.freeze({ holes: 'look through the pigeonholes', shelf: 'look at the keepsakes', map: 'look at the map of your round' });

export class CourierRuntime {
  constructor(options) {
    Object.assign(this, options); this.prepared = false; this.preparing = null;
    this.roots = []; this.sourcePositions = new Map(); this.jumpAirborne = false;
    this.noticeBoards = new Map(); this.deliveryProps = new Map(); this.flowerPots = [];
    this.welcomeOpened = false; this.firstWelcomePending = false;
    this.fingerposts = []; this.nameSignSpots = []; this.stationSpots = []; this.promptText = null;
    this.controller = new CourierController({
      getState: () => this.population.worldState, getPlayer: () => this.controls.rig.position,
      getNpcPosition: id => this.population.actorById(id)?.avatar?.root?.position || null,
      // A paper pinned to a board is wherever that board stands.
      getSourcePosition: id => this.sourcePositions.get(id) || this.sourcePositions.get('board:' + String(id).split(':').slice(1).join(':')) || null,
      getPlace: id => this.placeFor(id),
      // Roads signed from a place beyond the tutorial villages, as residents describe them.
      getRoutes: key => [...(this.signedPlaces?.get(key) || []), ...(this.inboundRoutes?.get(key) || [])],
      getNpcPlace: id => this.npcPlace(id),
      getKnownPlace: () => this.notebook?.book?.map?.place || null,
      save: () => this.population.saveLivingWorldState(true), director: this.director,
      // After dark the lighthouse keeper is up at the lamp, and post for them is handed over on the gallery.
      onWatch: id => this.keeperUpTower(id), atGallery: () => this.onGallery(),
      lampTurning: () => this.lamp?.lit === true,
      // After dark, near enough to see the beam, people give directions by its flash.
      nightWords: id => this.nightWords(id),
    });
    this.unsubscribePhysical = this.controller.subscribe(() => this.syncPhysicalState());
    this.onKey = event => {
      // Y or N answers the prompt on screen. In the chat box they count only on an empty line,
      // so a typed answer is read by what it says instead.
      if (this.choice && (event.code === 'KeyY' || event.code === 'KeyN') && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const field = ['INPUT', 'TEXTAREA'].includes(event.target?.tagName) ? event.target : null;
        if (!field || !field.value.trim()) { this.answerChoice(event.code === 'KeyY'); event.preventDefault(); event.stopImmediatePropagation(); return; }
      }
      if (event.code !== 'KeyE' || event.repeat || !this.isPlaying() || this.ui?.isOpen
        || this.rail.riding || ['INPUT', 'TEXTAREA'].includes(event.target?.tagName)) return;
      // On the dark night, E held at the lamp lights it.
      if (this.canLightLamp()) { this.lampHold = { held: 0 }; event.preventDefault(); event.stopImmediatePropagation(); return; }
      const boxed = this.boxableJob();
      if (boxed) {
        const result = this.controller.leaveInBox(boxed.id, this.lighthouse.key);
        this.ui.notify(result.message || result.reason || 'You keep it for now.');
        event.preventDefault(); event.stopImmediatePropagation(); return;
      }
      if (this.atKeeperLog()) { this.readKeeperLog(); event.preventDefault(); event.stopImmediatePropagation(); return; }
      if (this.atGalleryRail()) { this.readGallery(); event.preventDefault(); event.stopImmediatePropagation(); return; }
      if (this.atKeeperDoor()) { this.readDoorNote(); event.preventDefault(); event.stopImmediatePropagation(); return; }
      const board = this.nearbyBoards()[0];
      if (board) {
        // Pressing E at the board is reading it: no second "read" step.
        this.ui.open('leads'); this.ui.readBoard(board.place, { quiet: true });
        event.preventDefault(); event.stopImmediatePropagation(); return;
      }
      if (this.nearbySources().length) { this.ui.open('stories'); event.preventDefault(); event.stopImmediatePropagation(); return; }
      if (this.nearDropped()) {
        const result = this.controller.pickUpDropped();
        this.ui.notify(result.message || result.reason || 'You leave it where it lies.');
        this.syncDropped(); event.preventDefault(); event.stopImmediatePropagation(); return;
      }
      const office = this.nearOfficePart();
      if (office) { this.ui.notify(officeText(this.controller.story, office)); event.preventDefault(); event.stopImmediatePropagation(); return; }
      if (this.nearDead()) {
        const result = this.controller.pickUpDead();
        this.ui.notify(result.message || result.reason || 'You leave it where it lies.');
        this.syncDead(); event.preventDefault(); event.stopImmediatePropagation(); return;
      }
      const wayside = this.nearbyWayside();
      if (wayside) { this.readWayside(wayside); event.preventDefault(); event.stopImmediatePropagation(); return; }
      const post = this.nearbyFingerpost();
      if (post) { this.ui.readFingerpost(post); event.preventDefault(); event.stopImmediatePropagation(); }
    };
    window.addEventListener('keydown', this.onKey, true);
    this.onKeyUp = event => { if (event.code === 'KeyE' && this.lampHold) this.lampHold = null; };
    window.addEventListener('keyup', this.onKeyUp, true);
  }
  /** The round's people, and anyone the story is waiting on to hand something over: they stay at home. */
  isCast(id) { return !!this.controller.roleFor(id) || this.castIds().includes(id); }
  castIds() {
    const story = this.controller.story;
    if (!story) return [];
    const waiting = Object.values(story.plot?.sites || {}).flatMap(site => site.offers)
      .filter(offer => offer.ch === 'handed' && !story.evidence[offer.a]).map(offer => story.plot.accounts[offer.a]?.by);
    // People a live commission sends the courier to: its sender and recipient.
    const commissioned = Object.values(story.plot?.jobs || {}).flatMap(def => [def.sender, def.recipient]);
    // The lighthouse keeper keeps the light: they are not sent off travelling.
    return [...new Set([...Object.values(story.bindings.cast || {}).map(c => c.id), ...waiting, ...commissioned,
      story.plot?.closer?.id, this.lighthouseKeeper()?.id].filter(Boolean))];
  }
  async prepare(plan) {
    if (this.prepared || this.preparing || !plan?.stations?.length) return this.preparing;
    this.preparing = (async () => {
      this.setStatus('Preparing the courier communities and their roads…');
      this.railPlan = plan;
      const bindings = this.selectBindings(plan);
      this.prepareLighthouse();
      const state = this.population.worldState;
      // `?storySeed=` pins a new courier's story, to reproduce a run; saves keep their own.
      const pinned = Number.parseInt(new URLSearchParams(globalThis.location?.search || '').get('storySeed'), 10);
      initializeCourier(state, bindings, { storySeed: Number.isFinite(pinned) ? pinned : null });
      // Revalidate persisted bindings against the current generation and plans.
      for (const place of Object.values(this.controller.story.bindings.places)) {
        if (!bindings.places[place.key] || bindings.places[place.key].id !== place.id) throw new Error('The world has changed since this round was saved. Restart First Post from the book’s menu to begin a new round.');
      }
      for (const [role, person] of Object.entries(bindings.cast)) {
        const saved = this.controller.story.bindings.cast[role];
        // An older save keeps its own cast; refresh the address only for the same person.
        if (saved?.id === person.id) saved.home.address = person.home.address;
        else if (saved?.home) {
          const plan = this.plans[saved.place], well = plan?.props.find(p => p.kind === 'well') || plan?.site;
          if (well) saved.home.address = saved.name + '’s household, ' + courierCompass(saved.home.x - well.x, saved.home.z - well.z)
            + ' of the central well in ' + this.controller.story.bindings.places[saved.place].name;
        }
      }
      // Directions are derived from the land, so an older save hears the current wording.
      if (this.controller.story.bindings) this.controller.story.bindings.routes = structuredClone(bindings.routes);
      this.createReadingStands(); this.createTrailSigns(); this.createNameSigns();
      this.createFlowerPots(); this.syncPhysicalState();
      const key = COURIER_PREFIX + 'book.' + state.worldSeed + worldGenerationScope(state.worldGeneration) + '.' + state.playerId;
      this.notebook = new NotebookStore({ key }); await this.notebook.load();
      this.ui = new CourierUI({ controller: this.controller, notebook: this.notebook,
        population: this.population, controls: this.controls, renderer: this.renderer,
        onOpen: this.onPanelOpen, onClose: this.onPanelClose,
        onRestart: () => this.restart(), onReturn: this.returnToNormal, canOpen: this.isPlaying,
        getNearbySources: () => this.nearbySources(),
        getNearbyBoards: () => this.nearbyBoards(),
        getMapData: () => this.mapData(),
        getLandmarkNear: () => this.landmarkNear(),
        onVisitContact: contact => this.visitContact(contact),
      });
      this.xrPanel = new CourierXRPanel({ ui: this.ui, renderer: this.renderer, scene: this.scene,
        camera: this.camera, controls: this.controls, canOpen: this.isPlaying });
      this.rail.mapEl.classList.add('courier-route-hidden');
      // One prompt in the middle of the screen: people, boards, road posts and
      // the train all speak through it instead of stacking their own.
      this.population.promptEl?.classList.add('courier-route-hidden');
      this.rail.promptEl?.classList.add('courier-route-hidden');
      this.promptEl = document.createElement('div'); this.promptEl.id = 'courier-prompt';
      this.promptEl.setAttribute('role', 'status'); this.promptEl.style.display = 'none'; document.body.append(this.promptEl);
      const map = this.ui.courierMap();
      if (!map.place && !map.seen.length) {
        // A new courier knows their home village and nothing beyond it.
        const home = this.mapData()?.places.find(place => place.key === 'A');
        map.place = 'A'; map.arrived = ['A']; revealCourierPlace(map, home); this.notebook.save();
      }
      const horsePoint = this.safePoint(state.courier.mount) ? state.courier.mount : this.horsePoint;
      if (!this.safePoint(horsePoint)) throw new Error('The courier horse needs a safe place to stand.');
      this.loanHorse = this.animals.stagePreview('horse', horsePoint.x, horsePoint.z, horsePoint.x, horsePoint.z + 1, Infinity);
      this.loanHorse.state = 'idle'; this.loanHorse.stateTimer = Infinity;
      this.loanHorse.previewTimer = Infinity; this.loanHorse.sharedId = 'courier:loan-horse';
      this.loanHorse.heading = Number(horsePoint.heading) || 0;
      state.courier.mount = { x: horsePoint.x, z: horsePoint.z, heading: this.loanHorse.heading };
      const resume = state.courier.resume;
      const start = resume && this.safePoint(resume) ? resume : this.startPoint;
      this.firstWelcomePending = state.courier.onboarding?.seen === false;
      // The lighthouse's board and the signed road to it stand from the start: it is on the round.
      if (this.lighthouse) { this.ensureBoard(this.lighthouse.key); this.createKeeperDoorNote(); this.createKeeperLog(); this.signBeam(); }
      this.prepared = true; this.population.saveLivingWorldState(true);
      // Papers placed before this load and not yet read start being written again.
      for (const site of Object.values(state.courier.plot.sites)) for (const offer of site.offers) {
        if (!state.courier.evidence[offer.a]) this.controller.prepareWork(offer.a);
      }
      this.onPrepared(start);
      if (!this.firstWelcomePending) this.ui.notify('T talks to a nearby person · E reads the board · N opens your book');
      console.info('[courier-ready]', JSON.stringify({ places: state.courier.bindings.places, cast: state.courier.bindings.cast }));
    })().catch(error => { this.error = error; this.setStatus('Courier start unavailable: ' + error.message); console.error('[courier preparation]', error); });
    return this.preparing;
  }
  safePoint(point) {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.z)) return false;
    const terrain = this.world.biomeAt(point.x, point.z), river = this.world.riverAt(point.x, point.z);
    return terrain.h > 0.55 && terrain.slope < 0.44 && (!river.wet || river.depth < 0.04)
      && !this.structureCollision?.animalBlocked(point.x, point.z, 0.7);
  }
  openPoint(plan, offset = 0) {
    // A lighthouse's board stands at the foot of the ramp, where its trail ends.
    if (plan.boardPoint && offset === 0 && (this.safePoint(plan.boardPoint) || this.dryPoint(plan.boardPoint))) return { x: plan.boardPoint.x, z: plan.boardPoint.z };
    const well = plan.props.find(p => p.kind === 'well') || plan.boardPoint || plan.site;
    for (const radius of [5 + offset, 9 + offset, 15 + offset, 22 + offset]) {
      for (let i = 0; i < 16; i++) {
        const point = { x: well.x + Math.sin(i * Math.PI / 8) * radius, z: well.z + Math.cos(i * Math.PI / 8) * radius };
        if (this.safePoint(point)) return point;
      }
    }
    throw new Error('No safe open ground at ' + plan.site.id);
  }
  selectBindings(railPlan) {
    const graph = this.getNavGraph(), catalog = this.getSettlementCatalog();
    const routeKey = record => graph.nodes.has(record.key) ? record.key : record.stationNodeKey;
    const stations = [...catalog.values()].filter(r => r.stationId && r.kind === 'station-village' && r.residentIds.length >= 2)
      .sort((a, b) => a.plan.site.stationIndex - b.plan.site.stationIndex);
    const center = railPlan.center || railPlan.requestedCenter || railPlan.stations[0];
    const rural = settlementsAround(this.world, center.x, center.z, this.world.seed, 6500, [])
      .filter(s => !s.isStationSettlement).sort((a, b) => a.id.localeCompare(b.id));
    const choices = [];
    for (const a of stations) {
      const index = a.plan.site.stationIndex;
      const b = stations.find(r => r.plan.site.stationIndex === (index + 1) % railPlan.stations.length);
      if (!b) continue;
      for (const h of rural) {
        const ah = findRoute(graph, routeKey(a), h.regionalEntrance.key), bh = findRoute(graph, routeKey(b), h.regionalEntrance.key);
        const ab = findRoute(graph, routeKey(a), routeKey(b));
        if (ah?.legs.length && bh?.legs.length && ab?.legs.length)
          choices.push({ a, b, h, cost: ah.distance + bh.distance + ab.distance });
      }
    }
    choices.sort((a, b) => a.cost - b.cost || a.a.id.localeCompare(b.a.id) || a.h.id.localeCompare(b.h.id));
    const eligible = (record, state) => record.residentIds.map(id => state.entities[id]).filter(e => e && !e.tombstone && !e.inTransit)
      .map(entity => createSettlementResidentIdentity({ entity, state, worldSeed: this.world.seed }))
      .filter(identity => identity.interactive !== false && ['adult', 'elder'].includes(identity.age))
      .sort((a, b) => a.id.localeCompare(b.id));
    const previews = new Map();
    const selected = choices.find(choice => {
      if (!previews.has(choice.h.id)) {
        const scratch = structuredClone(this.population.worldState), plan = cachedSettlementPlan(this.world, choice.h);
        const population = activateSettlementResidents(plan, scratch);
        previews.set(choice.h.id, eligible({ residentIds: population.residentIds }, scratch).length >= 2);
      }
      return previews.get(choice.h.id) && eligible(choice.a, this.population.worldState).length >= 2
        && eligible(choice.b, this.population.worldState).length >= 2;
    });
    if (!selected) throw new Error('Three connected courier communities could not be found.');
    const hPlan = cachedSettlementPlan(this.world, selected.h);
    const hPopulation = activateSettlementResidents(hPlan, this.population.worldState);
    this.recordSettlement(hPlan, hPopulation);
    const records = { A: selected.a, B: selected.b, H: catalog.get(selected.h.id) };
    this.plans = Object.fromEntries(Object.entries(records).map(([key, r]) => [key, r.plan]));
    const places = Object.fromEntries(Object.entries(records).map(([key, r]) => [key, {
      key, id: r.id, name: r.stationId ? railPlan.stations.find(s => s.id === r.stationId).name
        : settlementOrigin(this.world, r.plan.site).name,
      x: r.x, z: r.z, nodeKey: routeKey(r), stationId: r.stationId,
    }]));
    const state = this.population.worldState, cast = {};
    for (const [key, record] of Object.entries(records)) {
      const everyone = eligible(record, state);
      const roles = Object.keys(COURIER_ROLES).filter(role => COURIER_ROLES[role] === key);
      if (everyone.length < roles.length) throw new Error('Not enough adult residents in ' + places[key].name);
      // A sender and a recipient should not share a front door: take one
      // adult per home first, and fall back to housemates only if we must.
      const homeOf = identity => state.entities[identity.id]?.residence?.homeBuildingId;
      const seenHomes = new Set(), spread = [], housemates = [];
      for (const identity of everyone) {
        if (seenHomes.has(homeOf(identity))) housemates.push(identity);
        else { seenHomes.add(homeOf(identity)); spread.push(identity); }
      }
      const identities = [...spread, ...housemates];
      roles.forEach((role, i) => {
        const identity = identities[i], entity = state.entities[identity.id];
        const home = record.plan.buildings.find(b => b.id === entity.residence.homeBuildingId);
        const well = record.plan.props.find(p => p.kind === 'well') || record.plan.site;
        const dx = home.x - well.x, dz = home.z - well.z;
        const compass = courierCompass(dx, dz);
        cast[role] = { id: identity.id, name: identity.name, place: key,
          home: { id: home.id, name: identity.name + '’s home', x: home.x, z: home.z,
            address: identity.name + '’s household, ' + compass + ' of the central well in ' + places[key].name } };
      });
    }
    this.stationA = railPlan.stations.find(station => station.id === places.A.stationId) || null;
    this.stationSpots = Object.entries(places).flatMap(([key, place]) => {
      const station = place.stationId && railPlan.stations.find(item => item.id === place.stationId);
      return station && Number.isFinite(station.x) ? [{ place: key, x: station.x, z: station.z, name: place.name + ' station' }] : [];
    });
    this.nameSignSpots = [];
    this.routePaths = []; const routes = {};
    for (const [key, from] of Object.entries(places)) {
      routes[key] = [];
      for (const [destination, to] of Object.entries(places)) {
        if (destination === key) continue;
        const road = this.planRoute(graph, key, from, destination, to, records[key].plan);
        if (!road) continue;
        routes[key].push(road.entry);
        if (!road.path) continue;
        this.routePaths.push(road.path);
        if (!this.nameSignSpots.some(spot => spot.place === key && distance(spot, road.sign) < 25)) this.nameSignSpots.push(road.sign);
      }
    }
    this.startPoint = this.openPoint(records.A.plan, 3); this.horsePoint = this.openPoint(records.A.plan, 11);
    return { places, cast, routes };
  }
  /**
   * The lighthouse nearest the post town joins the round: its household is
   * made resident now and kept in the settlement catalogue, so the keeper
   * can be written to from anywhere, not only once the courier is within
   * sight of the tower. Its board stands at the foot of the ramp, where the
   * trail from the network ends (trails.js).
   */
  prepareLighthouse() {
    const town = this.plans?.A?.site;
    if (!town || this.lighthouse) return this.lighthouse || null;
    try {
      const landmark = majorLandmarksAround(this.world, town.x, town.z, this.world.seed, LIGHTHOUSE_ROUND_REACH, [])
        .filter(item => item.type === 'lighthouse' && distance(item, town) <= LIGHTHOUSE_ROUND_REACH)
        .sort((a, b) => distance(a, town) - distance(b, town))[0];
      if (!landmark) return null;
      const tower = lighthousePlanInWorld(this.world, landmark);
      const plan = lighthouseResidentPlan(tower), trailhead = lighthouseTrailhead(tower);
      plan.boardPoint = { x: trailhead.x, z: trailhead.z };
      const population = activateSettlementResidents(plan, this.population.worldState);
      this.recordSettlement(plan, population);
      (this.plans ||= {})[plan.site.id] = plan;
      this.lighthouse = { key: plan.site.id, id: plan.site.id, name: plan.site.name, surname: lighthouseHousehold(tower.seed).surname,
        plan, tower, landmark, trailhead, house: plan.buildings[0] };
      return this.lighthouse;
    } catch (error) { console.warn('[courier lighthouse]', error.message); return null; }
  }
  /** The keeper, as the round writes to them: the lighthouse household's keeper, with their address. */
  lighthouseKeeper() {
    if (!this.lighthouse) return null;
    const adults = this.adultsOf(this.lighthouse.key);
    return adults.find(person => person.role === 'lighthouse keeper') || adults[0] || null;
  }
  /** The keeper's spouse, when the keeper does not live alone. */
  lighthouseSpouse() {
    if (!this.lighthouse) return null;
    return this.adultsOf(this.lighthouse.key).find(person => person.role === 'keeper’s spouse') || null;
  }
  /** The dark night, while it lasts (lamp-time until sunrise): the keeper laid up, the spouse in town. */
  lampOutTonight(clock = this.getClock?.()) {
    const out = this.controller.story?.plot?.lampOut;
    if (!out || !this.lighthouse) return null;
    const hour = this.lampHour(clock);
    return lampNight(Number(clock?.day) || 0, hour) === out.night && (hour >= LAMP_OUT_FROM_HOUR || hour < KEEPER_DOWN_HOUR) ? out : null;
  }
  /** The keeper's spouse, gone to the post town for the shopping on the dark night, until they come home. */
  spouseAway(id, settlementId = null) {
    const light = this.lighthouse, out = this.lampOutTonight();
    if (!light || !out || (settlementId && settlementId !== light.id) || !out.spouse || id !== out.spouse) return null;
    const hour = this.lampHour();
    if (hour < LAMP_OUT_FROM_HOUR || hour >= out.homeHour) return null;
    const house = light.house, desk = buildingWorldPoint(house, 0, 0);
    return { id: 'away:' + light.id, away: true, position: { x: desk.x, y: light.tower.y + light.tower.floorY, z: desk.z }, heading: house.yaw,
      activity: 'away in town', role: 'resident', pose: null, placeId: light.id, buildingId: house.id, indoor: true };
  }
  /** Tonight the lamp stays dark: the keeper has a fever, and fever powders go up on the post town's board. */
  beginLampOut(night) {
    const light = this.lighthouse, keeper = this.lighthouseKeeper();
    if (!light || !keeper) return null;
    const out = this.controller.beginLampOut({ night, light: { id: light.id, key: light.key, name: light.name }, keeper,
      spouse: this.lighthouseSpouse(), townKey: 'A', senders: this.adultsOf('A') });
    if (out?.powders) { try { this.syncBoardNotices?.(); } catch { /* the board draws on its next pass */ } }
    return out;
  }
  /** On the gallery, close enough to the lamp to reach it with a match. */
  atLamp(player = this.controls.rig.position) {
    const tower = this.lighthouse?.tower;
    if (!tower || !this.onGallery(player)) return false;
    const local = lighthouseLocalPoint(tower, player);
    return Math.hypot(local.x, local.z) < (tower.lampRadius || 1) + 1.6;
  }
  /** The dark night, at the lamp, with the lamp still out: E held lights it. */
  canLightLamp(player = this.controls.rig.position) {
    const out = this.lampOutTonight();
    return !!out && !out.litBy && this.lamp?.lit === false && this.atLamp(player);
  }
  /** E held at the lamp: the match is struck, and once the wick has taken the lamp is lit. */
  updateLampHold(dt) {
    const hold = this.lampHold;
    if (!hold) return;
    if (!this.canLightLamp()) { this.lampHold = null; return; }
    hold.held += dt;
    if (hold.held < LAMP_HOLD_SECONDS) return;
    this.lampHold = null;
    const result = this.controller.lightLamp({ hour: this.lampHour() });
    if (result?.ok === false) { this.ui?.notify(result.reason || 'The lamp is already lit.'); return; }
    if (this.lamp) this.lamp.lit = true;
    const first = String(this.lighthouseKeeper()?.name || 'the keeper').split(' ')[0];
    this.ui?.notify((result?.message || 'The lamp is lit.') + ' Down in the house, ' + first + ' will see it go round.');
  }
  /**
   * What the keeper says on the dark night and the day after: the fever, the
   * matches on the shelf, and who in the post town could help. Null on any
   * other night, or from anyone else in the house.
   */
  feverLine(npcId) {
    const plot = this.controller.story?.plot, out = plot?.lampOut, keeper = this.lighthouseKeeper();
    if (!out || npcId !== keeper?.id) return null;
    const spouse = out.spouse ? this.controller.npc(out.spouse) || this.lighthouseSpouse() : null;
    const town = this.controller.placeName('A'), sender = this.controller.feverPowders?.()?.sender;
    // As keeperLine gives it: the conversation opens on `line`.
    const words = stage => ({ phase: 'fever', line: keeperFeverLine({ stage, keeper: keeper.name, spouse: spouse?.name || null, town, sender: sender?.name || null }) });
    const tonight = this.lampOutTonight();
    if (tonight) {
      if (tonight.litBy === 'courier') return words('lit');
      if (this.lamp?.lit) return words(tonight.fetched !== null ? 'fetched' : 'late');
      return words('dark');
    }
    // The next day: up again, pale.
    const hour = this.lampHour(), day = Number(this.getClock?.()?.day) || 0;
    return day === out.night + 1 && hour >= KEEPER_DOWN_HOUR && hour < LAMP_OUT_FROM_HOUR ? words('better') : null;
  }
  /** Is this resident one of the lighthouse household? */
  isLighthouseResident(id) {
    const entity = this.population.worldState?.entities?.[id];
    return !!this.lighthouse && entity?.residence?.residenceSettlementId === this.lighthouse.id;
  }
  /** Post in the satchel for the lighthouse, while standing at its box with the keeper not to hand. */
  boxableJob(player = this.controls.rig.position) {
    if (!this.lighthouse || !this.controller.story) return null;
    const box = this.sourcePositions.get('board:' + this.lighthouse.key);
    if (!box || distance(player, box) > 4.5) return null;
    const job = this.controller.jobs().find(def => def.recipientPlace === this.lighthouse.id && this.controller.story.jobs[def.id]?.state === 'active');
    if (!job || job.night) return null;
    // With the recipient right there, hand it over: they will write back. Up at the lamp, they sign for it there.
    const recipient = this.controller.npc(job.recipient)?.id, at = recipient && this.controller.getNpcPosition(recipient);
    if (this.keeperUpTower(recipient) || (at && distance(player, at) < 12)) return null;
    return job;
  }
  /** Post for the keeper that the box will not take now: after dark, or the watch's supper. Said at the box. */
  boxHint(player = this.controls.rig.position) {
    if (!this.lighthouse || !this.controller.story) return '';
    const box = this.sourcePositions.get('board:' + this.lighthouse.key);
    if (!box || distance(player, box) > 4.5) return '';
    const job = this.controller.jobs().find(def => def.recipientPlace === this.lighthouse.id && this.controller.story.jobs[def.id]?.state === 'active');
    if (!job) return '';
    const keeper = this.controller.npc(job.recipient), first = String(keeper?.name || 'The keeper').split(' ')[0];
    if (this.keeperUpTower(keeper?.id)) return first + ' is up at the lamp: take ' + job.title + ' up the stair to the gallery';
    return job.night ? job.title + ' is wanted up at the lamp after dark' : '';
  }
  /** Where the note hangs: on the keeper's front door. */
  keeperDoorPoint() {
    const house = this.lighthouse?.house;
    if (!house) return null;
    const point = buildingWorldPoint(house, 0.62, house.depth / 2 + 0.05);
    return { ...point, y: this.lighthouse.tower.y + this.lighthouse.tower.floorY + 1.55, yaw: house.yaw };
  }
  atKeeperDoor(player = this.controls.rig.position) {
    const door = this.keeperDoorPoint();
    return !!door && distance(player, door) < 2.2;
  }
  readDoorNote() {
    const hour = this.getClock?.()?.hour ?? 12;
    const note = this.lampOutTonight() ? lampOutDoorNote({ surname: this.lighthouse.surname }) : keeperDoorNote({ hour, surname: this.lighthouse.surname });
    this.ui?.notify('A note pinned to the door: “' + note + '”');
  }
  /** A paper note on the keeper's door, readable with E. */
  createKeeperDoorNote() {
    const door = this.keeperDoorPoint();
    if (!door || this.doorNoteRoot) return;
    const root = new THREE.Group(); root.position.set(door.x, door.y, door.z); root.rotation.y = door.yaw;
    root.userData.viewDistance = 60; root.name = 'Note on the door, ' + this.lighthouse.name;
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), this.label('NOTE', 128, 160, 34));
    paper.position.z = 0.03; root.add(paper);
    this.scene.add(root); this.roots.push(root); this.doorNoteRoot = root;
  }
  /** On the lighthouse gallery, by the rail. */
  atGalleryRail(player = this.controls.rig.position) {
    const tower = this.lighthouse?.tower;
    if (!tower || !Number.isFinite(player?.y)) return false;
    const gallery = lighthouseWorldPoint(tower, 0, tower.galleryY, 0);
    const out = Math.hypot(player.x - gallery.x, player.z - gallery.z);
    return Math.abs(player.y - gallery.y) < 2.6 && out > tower.topRadius - 0.2 && out < tower.galleryRadius + 0.9;
  }
  /**
   * What the gallery overlooks: the settlements, caves and great trees in
   * sight, which way each lies and how long it is on foot. Reading it puts a
   * wide circle of country on the courier's map.
   */
  readGallery() {
    const tower = this.lighthouse.tower, at = lighthouseWorldPoint(tower, 0, tower.galleryY, 0);
    const places = [];
    try {
      for (const site of settlementsAround(this.world, at.x, at.z, this.world.seed, 7000, [])) {
        let name = this.controller.place(site.id)?.name;
        try { name ||= site.isStationSettlement ? null : settlementOrigin(this.world, site)?.name; } catch { /* unnamed */ }
        if (name) places.push({ name, x: site.x, z: site.z, kind: 'settlement' });
      }
      for (const lm of landmarksAround(this.world, at.x, at.z, this.world.seed, 4500, [])) {
        if (lm.type === 'giant') places.push({ name: 'the great tree', x: lm.x, z: lm.z, kind: 'tree' });
      }
      for (const cave of caveAnchorsAround(this.world, at.x, at.z, this.world.seed, 4500, [])) {
        if (Number.isFinite(cave.x) && Number.isFinite(cave.z)) places.push({ name: 'a cave mouth', x: cave.x, z: cave.z, kind: 'cave' });
      }
    } catch (error) { console.warn('[courier gallery]', error.message); }
    for (const place of Object.values(this.controller.story.bindings.places)) {
      if (!places.some(item => item.name === place.name)) places.push({ name: place.name, x: place.x, z: place.z, kind: 'settlement' });
    }
    const view = galleryView({ from: at, places, walkTime: courierWalkTime, compass: courierCompass });
    const map = this.ui?.courierMap();
    if (map) {
      let added = revealCourierMap(map, at.x, at.z, 650);
      for (const place of view) added += revealCourierMap(map, place.x, place.z, 70);
      if (added) { this.ui.dirty = true; this.notebook?.save(); }
    }
    this.galleryRead = true;
    this.ui?.notify(galleryViewText(view, this.lighthouse.name) + '\nThe country around the lighthouse is now on your map.');
    return view;
  }
  /** The keeper's way up the stair, and their place on the gallery. */
  keeperRoute() {
    return this.lighthouse ? (this.lighthouse.route ||= lighthouseStairRoute(this.lighthouse.tower)) : null;
  }
  /**
   * Where the keeper's body goes: up the stair to the lamp at lamp-time,
   * keeping the watch on the gallery through the night, and down at sunrise
   * to the house to write up the log. The rest of the day is their own.
   */
  keeperAppointment(id, settlementId = null) {
    const light = this.lighthouse;
    if (!light || (settlementId && settlementId !== light.id) || id !== this.lighthouseKeeper()?.id) return null;
    // The dark night: laid up with a fever in the chair by the stove until morning.
    if (this.lampOutTonight()) {
      const way = this.keeperRoute(), house = light.house, back = house.portals.find(portal => portal.kind === 'back-door');
      const chair = buildingWorldPoint(house, back?.x || 0, -house.depth / 2 + 1.7);
      return { id: 'keeper-fever:' + light.id, position: { x: chair.x, y: light.tower.y + light.tower.floorY, z: chair.z }, heading: house.yaw,
        activity: 'laid up with a fever', role: 'keeper', pose: null, placeId: light.id, walk: true, buildingId: house.id, indoor: true,
        ...(this.keeperUpTower(id) ? { route: { points: [...way.points].reverse(), to: house.id } } : {}) };
    }
    // Up the tower outside the watch (a load, a long night): down the stair first, never across the air to the house.
    const when = keeperSchedule(this.lampHour()) || (this.keeperUpTower(id) ? 'down' : null);
    if (!when) return null;
    const way = this.keeperRoute(), house = light.house;
    if (when === 'up') return { id: 'keeper-lamp:' + light.id, position: { ...way.watch }, heading: way.watch.yaw, activity: 'keeping the light',
      role: 'keeper', pose: null, placeId: light.id, walk: true, route: { points: way.points, from: house.id } };
    const back = house.portals.find(portal => portal.kind === 'back-door');
    const desk = buildingWorldPoint(house, back?.x || 0, -house.depth / 2 + 1.7);
    return { id: 'keeper-log:' + light.id, position: { x: desk.x, y: light.tower.y + light.tower.floorY, z: desk.z }, heading: house.yaw,
      activity: 'writing up the log', role: 'keeper', pose: null, placeId: light.id, walk: true, buildingId: house.id, indoor: true,
      route: { points: [...way.points].reverse(), to: house.id } };
  }
  /** The hour of the day, 0 to 24, by the sky. */
  lampHour(clock = this.getClock?.()) {
    const hour = Number(clock?.hour);
    return Number.isFinite(hour) ? ((hour % 24) + 24) % 24 : 12;
  }
  /** Is this the keeper, and up the tower (on the stair or at the lamp)? */
  keeperUpTower(id) {
    const light = this.lighthouse;
    if (!light || id !== this.lighthouseKeeper()?.id) return false;
    const at = this.controller.getNpcPosition(id), tower = light.tower;
    if (!Number.isFinite(at?.y) || !Number.isFinite(at?.x)) return false;
    // Inside the tower's round (the house's upper floor is as high as the first turns of the stair).
    const local = lighthouseLocalPoint(tower, at);
    return Math.hypot(local.x, local.z) < tower.galleryRadius + 0.3 && local.y > tower.floorY + 3;
  }
  /** On the lighthouse gallery, anywhere round it. */
  onGallery(player = this.controls.rig.position) {
    return !!this.lighthouse && lighthouseOnGallery(this.lighthouse.tower, player);
  }
  /**
   * The lamp: lit when the keeper gets up to it at lamp-time (or once the
   * climb would be done, with nobody near to see it), out at sunrise. The
   * courier nearby is told when it catches and when it goes out.
   */
  updateLamp(player = this.controls.rig.position) {
    const light = this.lighthouse;
    if (!light) return null;
    // The sky's clock: the one residents keep their days by, and the one the dark comes on by.
    const clock = this.getClock?.() || {}, hour = this.lampHour(clock);
    const keeper = this.lighthouseKeeper(), at = keeper && this.controller.getNpcPosition(keeper.id);
    const lamp = this.lamp ||= { id: light.id, night: null, keeperUp: false, lit: null, climbTold: null, darkTold: null };
    const night = lampNight(clock.day, hour);
    if (lamp.night !== night) { lamp.night = night; lamp.keeperUp = false; }
    // Seen at the lamp tonight: from lamp-time on, not still up from the night before.
    if (at && keeperSchedule(hour) === 'up' && lighthouseOnGallery(light.tower, at)) lamp.keeperUp = true;
    // Once in the game, on an evening after the courier has watched the lamp come on: tonight it stays dark.
    const plot = this.controller.story?.plot, inSight = distance(player, light.tower) < LAMP_OUT_REACH;
    // Not while the keeper has asked the courier up for the last letter: that evening the lamp is lit.
    const called = plot?.closer?.lamp && !plot.beats?.ending;
    if (plot && keeper && !called && lampOutDue({ lampOut: plot.lampOut, seenLit: plot.lighthouse?.seenLit, night, hour, near: inSight,
      keeperUp: hour >= KEEPER_CLIMB_HOUR && (lamp.keeperUp || this.keeperUpTower(keeper.id)) })) this.beginLampOut(night);
    const out = this.lampOutTonight(clock);
    const lit = out ? lampOutLit({ hour, litHour: out.litHour, homeHour: out.homeHour }) : lampLit({ hour, keeperUp: lamp.keeperUp, watched: !!at });
    // A light you have watched come on is a light you notice failing.
    if (lit && inSight && plot && !out) this.controller.noteLampSeen(night);
    const near = distance(player, light.tower) < 140, first = String(keeper?.name || 'The keeper').split(' ')[0];
    const telling = this.ui && !this.renderer.xr.isPresenting && this.isPlaying?.();
    if (out && !lit && hour >= LAMP_UNSEEN_HOUR && lamp.darkTold !== night && inSight && telling) {
      lamp.darkTold = night;
      this.ui.notify('Dusk has come, and the lamp of ' + light.name + ' is still dark. Something is wrong at the keeper’s house.');
    }
    if (!out && keeperSchedule(hour) === 'up' && !lit && at && lamp.climbTold !== night && distance(player, at) < 40 && telling) {
      lamp.climbTold = night;
      this.ui.notify(first + ' sets off up the stair to light the lamp. You could follow them up.');
    }
    if (lamp.lit !== null && lit !== lamp.lit && near && telling) {
      if (lit && out) this.ui.notify('High on ' + light.name + ', the lamp is lit at last, and its light begins to turn.');
      else if (lit) this.ui.notify(this.onGallery(player) && lamp.keeperUp
        ? first + ' strikes a match and the wick catches. The lamp of ' + light.name + ' begins to turn, close enough to feel its warmth.'
        : 'High on ' + light.name + ', the lamp is lit, and its light begins to turn.');
      else this.ui.notify('The sun is up and the lamp of ' + light.name + ' goes out. ' + first + ' will be down the stair to write up the log.');
    }
    lamp.lit = lit;
    return lamp;
  }
  /** How bright a lighthouse's lamp is, 0 or 1; null for a lighthouse with no keeper on the round. */
  lampLevel(id) { return this.lamp && this.lamp.id === id && this.lamp.lit !== null ? (this.lamp.lit ? 1 : 0) : null; }
  /** Where the log is kept: on a stand inside the foot of the tower, by the door from the house. */
  keeperLogPoint() {
    const tower = this.lighthouse?.tower;
    if (!tower) return null;
    const a = Math.PI - 0.62, r = tower.baseRadius - 0.62;
    return { ...lighthouseWorldPoint(tower, Math.cos(a) * r, tower.floorY, Math.sin(a) * r), facing: a };
  }
  atKeeperLog(player = this.controls.rig.position) {
    const at = this.keeperLogPoint();
    return !!at && distance(player, at) < 1.8 && Math.abs((player.y ?? at.y) - at.y) < 2;
  }
  createKeeperLog() {
    const at = this.keeperLogPoint();
    if (!at || this.keeperLogRoot) return;
    const root = new THREE.Group(); root.position.set(at.x, at.y, at.z);
    root.rotation.y = (this.lighthouse.tower.yaw || 0) + Math.PI / 2 - at.facing;
    root.userData.viewDistance = 40; root.name = 'The keeper’s log, ' + this.lighthouse.name;
    const wood = new THREE.MeshStandardMaterial({ color: 0x5a3b26, roughness: 0.85 });
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.1), wood); stand.position.y = 0.475; root.add(stand);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.36), wood); desk.position.y = 0.97; desk.rotation.x = -0.25; root.add(desk);
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.3), new THREE.MeshStandardMaterial({ color: 0x6f1f1a, roughness: 0.7 }));
    book.position.y = 1.01; book.rotation.x = -0.25; root.add(book);
    const page = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.26), new THREE.MeshStandardMaterial({ color: 0xece2c6, roughness: 0.95 }));
    page.position.y = 1.04; page.rotation.x = -Math.PI / 2 - 0.25; root.add(page);
    this.scene.add(root); this.roots.push(root); this.keeperLogRoot = root;
  }
  /** Read the keeper's log: the open page, and the oldest log on the shelf beside it. */
  readKeeperLog() {
    const light = this.lighthouse, keeper = this.lighthouseKeeper(), story = this.controller.story;
    if (!light || !keeper || !story) return null;
    const spouse = this.lighthouseSpouse();
    const log = keeperLog({ seed: story.plot.seed, day: story.plot.postDay || 0, keeper: keeper.name, light: light.name, spouse: spouse?.name || null });
    const result = this.controller.readKeeperLog({ keeper: { id: keeper.id, name: keeper.name, role: keeper.role, home: keeper.home },
      spouse: spouse ? { id: spouse.id, name: spouse.name } : null, light: { id: light.id, key: light.key, name: light.name }, log });
    this.logRead = true;
    if (this.ui && result?.message) { this.ui.document = { title: 'The keeper’s log', text: result.message }; this.ui.open('document'); }
    else this.ui?.notify(result?.reason || 'The log is open on its stand.');
    return result;
  }
  /**
   * Any settlement the world has streamed in, as a place the story can use.
   * The tutorial villages answer from their bindings; everywhere else is
   * named the way its own residents and name boards name it.
   */
  placeFor(id) {
    if (!id || typeof id !== 'string') return null;
    if (this.extraPlaces?.has(id)) return this.extraPlaces.get(id);
    const record = this.getSettlementCatalog?.()?.get(id);
    if (!record?.plan?.site) return null;
    const station = record.stationId && this.railPlan?.stations?.find(item => item.id === record.stationId);
    let name = station?.name || (record.kind === 'lighthouse' ? record.plan.site.name : null);
    try { name ||= settlementOrigin(this.world, record.plan.site).name; } catch { name ||= null; }
    const place = Object.freeze({ key: id, id, name: name || 'the settlement', x: record.x, z: record.z,
      kind: record.kind || record.plan.site.kind, stationId: record.stationId || null, radius: record.plan.site.radius || 120 });
    (this.extraPlaces ||= new Map()).set(id, place);
    (this.plans ||= {})[id] ||= record.plan;
    return place;
  }
  /** The settlement the courier is standing in, by key, from the streamed catalogue. */
  settlementAt(player) {
    const tutorial = this.controller.story?.bindings.places || {};
    let best = null;
    for (const record of this.getSettlementCatalog?.()?.values() || []) {
      const radius = (record.plan?.site?.radius || 120) + 25, d = distance(player, record);
      if (d <= radius && (!best || d < best.d)) best = { record, d };
    }
    if (!best) return null;
    return Object.keys(tutorial).find(key => tutorial[key].id === best.record.id) || best.record.id;
  }
  /** The adults who live in a settlement, as the director casts them. */
  adultsOf(key, { atHome = false } = {}) {
    const state = this.population.worldState, place = this.controller.place(key);
    const record = place && this.getSettlementCatalog?.()?.get(place.id);
    if (!record) return [];
    return record.residentIds.map(id => state.entities[id]).filter(entity => entity && !entity.tombstone)
      // Someone out on a trip has no body in the village until they are back.
      .filter(entity => !atHome || (!entity.itineraryId && !entity.inTransit))
      .flatMap(entity => {
        try {
          const identity = createSettlementResidentIdentity({ entity, state, worldSeed: this.world.seed });
          if (identity.interactive === false || !['adult', 'elder'].includes(identity.age)) return [];
          return [{ id: identity.id, name: identity.name, role: entity.role || 'resident',
            familiarity: state.relationships?.[identity.id + '|' + state.playerId]?.familiarity || 0,
            home: this.homeOf(entity, key, identity.name) }];
        } catch { return []; }
      });
  }
  /** A resident's address, as the courier is given it: their house, by the compass from the well. */
  homeOf(entity, key, name) {
    const plan = this.plans?.[key] || this.plans?.[this.controller.place(key)?.id], place = this.controller.place(key);
    const home = plan?.buildings.find(building => building.id === entity?.residence?.homeBuildingId);
    if (!home || !place) return null;
    if (plan.site?.kind === 'lighthouse') return { id: home.id, name: name + '’s home', x: home.x, z: home.z,
      address: name + '’s household, the keeper’s house at the foot of ' + place.name };
    const well = plan.props?.find(prop => prop.kind === 'well');
    const from = well || plan.site;
    return { id: home.id, name: name + '’s home', x: home.x, z: home.z,
      address: name + '’s household, ' + courierCompass(home.x - from.x, home.z - from.z) + ' of the ' + (well ? 'central well' : 'middle of ' + place.name) + (well ? ' in ' + place.name : '') };
  }
  /**
   * The keeper, as the director may cast them to ask for the courier: only
   * where word from the lighthouse would reach, within its round of the coast
   * (a courier far off by train is asked for by someone nearer, as before).
   */
  keeperWithinWord(place) {
    const light = this.lighthouse, keeper = light && this.lighthouseKeeper();
    if (!keeper || !place || !Number.isFinite(place.x) || distance(place, light.landmark) > LIGHTHOUSE_ROUND_REACH) return null;
    return { id: keeper.id, name: keeper.name, site: light.id, siteName: light.name };
  }
  /** Places the courier has been, with the people who live there: where a new commission may be addressed. */
  visitedPlaces(except) {
    const story = this.controller.story, keys = new Set([...Object.keys(story.bindings.places), ...story.plot.pacing.seen.map(entry => this.controller.placeKey(entry[0])).filter(Boolean)]);
    keys.delete(except);
    return [...keys].map(key => ({ key, name: this.controller.placeName(key), people: this.adultsOf(key) })).filter(place => place.people.length);
  }
  /**
   * The courier is in a settlement: let the director decide what it offers,
   * and make sure it has a board to pin that to. Pacing is plain story state,
   * so this writes no event and leaves no receipt behind.
   */
  visitSettlement(key) {
    const story = this.controller.story, place = this.controller.place(key);
    if (!story || !place) return;
    if (key === 'A') this.lampOutInTown();
    const nowHour = this.population.worldState.clock?.worldHours || 0;
    // Whoever is given a paper to hand over, or a parcel to send, is someone at home now.
    const present = this.adultsOf(key, { atHome: true });
    const plan = planArrival(story, { id: place.id, name: place.name, kind: place.kind || (place.stationId ? 'station-village' : 'hamlet') },
      present, { nowHour, channels: this.storyChannels || ['stand', 'handed'], keeper: this.keeperWithinWord(place) });
    if (!this.noticeBoards.has(key) && (plan?.offer || plan?.closer?.lamp || story.plot.sites[place.id] || this.boardWanted(key))) this.ensureBoard(key);
    if (plan) {
      applyArrival(story, plan);
      if (plan.arrival && !story.bindings.places[key]) this.controller.noteArrival(key, this.rail.riding ? 'train' : this.horseRiding.riding ? 'horse' : 'foot');
    }
    // A place the courier has come to may have post of its own, for somewhere they have been.
    const clock = this.postClock(false);
    let commission = this.controller.offerCommission(key, present, this.visitedPlaces(key), clock);
    // The post town keeps the lighthouse supplied: its standing order goes up on the board here.
    const keeper = key === 'A' && this.lighthouseKeeper();
    const order = keeper && this.controller.offerLighthouseOrder(key, this.adultsOf(key),
      { id: this.lighthouse.id, key: this.lighthouse.key, name: this.lighthouse.name, keeper }, clock);
    if (order) commission = [...(commission || []), order];
    const telling = this.ui && !this.renderer.xr.isPresenting;
    if (commission) {
      this.ensureBoard(key); this.syncBoardNotices();
      if (telling) this.ui.notify((clock.hour < 9.5 ? 'The morning bell has rung, and the post is up. ' : '')
        + commission.length + ' new notices on the Post & Errands board in ' + place.name + ' today. Your satchel holds three.');
    } else if (!clock.open && clock.hour >= 12 && this.closedNoticeDay !== clock.day && this.noticeBoards.has(key) && telling) {
      this.closedNoticeDay = clock.day;
      this.ui.notify('The post is closed for the day. New notices go up at the morning bell.');
    }
    if (!plan && !commission) return;
    this.population.saveLivingWorldState(true);
    // Start writing while the courier walks over to read it.
    if (plan?.offer?.author) this.controller.prepareWork(plan.offer.account);
    if (plan?.offer || plan?.closer) this.controller.changed({ ok: true, story: plan });
    // The keeper's word reaches the courier on this board: they are wanted up at the lamp.
    if (plan?.closer?.lamp && this.ui && !this.renderer.xr.isPresenting) {
      this.ui.notify('A note is pinned to the Post & Errands board here, from ' + plan.closer.name + ' of ' + plan.closer.siteName + ': the keeper wants the courier at lamp-time.');
    }
    if (plan?.offer?.channel === 'stand' && this.ui && !this.renderer.xr.isPresenting) {
      this.ui.notify('Something new is pinned to the Post & Errands board here.');
    }
  }
  /**
   * The dark night reaches the post town: the courier finds the keeper's
   * spouse at the market and sends them home. And the next post day, the
   * letters about the dark night are waiting here for the courier.
   */
  lampOutInTown() {
    const out = this.controller.story?.plot?.lampOut, light = this.lighthouse;
    if (!out || !light) return;
    const telling = this.ui && !this.renderer.xr.isPresenting;
    const tonight = this.lampOutTonight(), hour = this.lampHour();
    if (tonight && tonight.spouse && tonight.fetched === null && hour >= LAMP_OUT_FROM_HOUR && hour < tonight.homeHour) {
      const spouse = this.controller.npc(tonight.spouse) || this.lighthouseSpouse(), keeper = this.lighthouseKeeper();
      if (this.controller.fetchSpouse({ hour }) && telling) {
        const first = String(spouse?.name || 'The keeper’s spouse').split(' ')[0], keeperFirst = String(keeper?.name || 'the keeper').split(' ')[0];
        this.ui.notify('At the market you find ' + first + ', with a basket on their arm, and tell them about ' + keeperFirst + ' and the dark lamp. '
          + first + ' puts the basket down and sets off for ' + light.name + ' at a run.');
      }
    }
    const keeper = this.lighthouseKeeper();
    if (!keeper || out.letters || (this.controller.story.plot.postDay || 0) <= out.day) return;
    const spouse = out.spouse ? this.controller.npc(out.spouse) || this.lighthouseSpouse() : null;
    const letters = this.controller.takeLampOutLetters({ watchers: this.beamWatchers(), light: light.name, keeper: keeper.name, spouse: spouse?.name || null });
    if (!letters?.length) return;
    const book = this.notebook?.book;
    if (book) { for (const letter of letters) collectNotebookPage(book, letter); this.notebook.save(); }
    if (telling) {
      this.ui.notify('There are ' + letters.length + ' letters for you at the post, about the night ' + light.name + ' went dark. They are in your notebook.');
      this.ui.document = { title: letters[letters.length - 1].title, text: letters.map(letter => letter.title + '\n\n' + letter.text).join('\n\n———\n\n') };
      this.ui.open('document');
    }
  }
  /**
   * The people who could have seen the light go dark: one adult from each
   * settlement near the coast with the lamp in sight, nearest first.
   */
  beamWatchers() {
    const light = this.lighthouse, lamp = this.lampPoint();
    if (!light || !lamp) return [];
    const watchers = [];
    try {
      const sites = settlementsAround(this.world, lamp.x, lamp.z, this.world.seed, BEAM_SIGHT_RANGE, [])
        .filter(site => site.id !== light.id)
        .map(site => ({ site, d: Math.hypot(site.x - lamp.x, site.z - lamp.z) })).sort((a, b) => a.d - b.d);
      for (const { site } of sites) {
        if (watchers.length >= 3) break;
        if (!this.beamVisible({ x: site.x, z: site.z })) continue;
        const key = this.controller.placeKey?.(site.id) || site.id;
        let name = this.controller.place(key)?.name;
        try { name ||= site.isStationSettlement ? null : settlementOrigin(this.world, site)?.name; } catch { /* unnamed */ }
        if (!name) continue;
        const person = this.adultsOf(key)[0];
        watchers.push({ name: person?.name || 'A neighbour', place: name });
      }
    } catch (error) { console.warn('[courier beam]', error.message); }
    return watchers;
  }
  /**
   * The post's own day: it turns over at the morning bell, and nothing new is
   * posted once the sun is down. Counted in the story so a reload keeps it.
   */
  postClock(tick = true) {
    const clock = this.getClock?.(), plot = this.controller.story?.plot;
    if (!clock || !plot) return { day: plot?.postDay || 0, open: true, morning: false };
    let morning = false;
    if (!tick) return { day: plot.postDay || 0, open: postOpen(clock.hour, clock.sun), morning: false, hour: clock.hour };
    if (Number.isFinite(this.lastPostHour) && this.lastPostHour < POST_OPENS_HOUR && clock.hour >= POST_OPENS_HOUR) {
      plot.postDay = (plot.postDay || 0) + 1; morning = true;
    }
    this.lastPostHour = clock.hour;
    return { day: plot.postDay || 0, open: postOpen(clock.hour, clock.sun), morning, hour: clock.hour };
  }
  /** A place gets a board as soon as the courier walks into a village or town, whatever the story needs. */
  boardWanted(key) {
    const kind = this.controller.place(key)?.kind;
    return ['village', 'town', 'station-village', 'station-halt', 'lighthouse'].includes(kind);
  }
  /** Build a settlement's board, keeping only the few nearest beyond the tutorial villages. */
  ensureBoard(key) {
    if (this.noticeBoards.has(key)) return this.noticeBoards.get(key);
    const place = this.controller.place(key), plan = this.plans?.[key];
    if (!place || !plan) return null;
    let board;
    try {
      this.signRoadsFor(key);
      board = this.createBoard(key, place, plan, { compact: ['farmstead', 'hamlet', 'lighthouse'].includes(place.kind) });
      this.createBoardFingerposts(this.boardMaterials().wood, [board]);
    } catch (error) { console.warn('[courier board]', key, error.message); return null; }
    this.paintBoardPlan(board); board.signature = null; this.syncBoardNotices();
    const tutorial = new Set(Object.keys(this.controller.story.bindings.places));
    // The lighthouse is on the round: its board stays up, like the tutorial villages'.
    const extra = [...this.noticeBoards.values()].filter(item => !tutorial.has(item.place) && item.place !== this.lighthouse?.key);
    if (extra.length > 6) {
      const player = this.controls.rig.position;
      this.disposeBoard(extra.sort((a, b) => distance(player, b.root.position) - distance(player, a.root.position))[0]);
    }
    return board;
  }
  disposeBoard(board) {
    this.unsignRoads(board.place);
    for (const root of board.extraRoots || []) { this.scene.remove(root); this.roots = this.roots.filter(item => item !== root); }
    this.scene.remove(board.root); this.roots = this.roots.filter(root => root !== board.root);
    board.root.traverse(object => { object.geometry?.dispose?.(); if (object.material?.map) object.material.map.dispose(); });
    this.noticeBoards.delete(board.place); this.sourcePositions.delete('board:' + board.place); this.sourcePositions.delete('stand:' + board.place);
  }
  /**
   * One signed road from a village to a neighbour: posts at each junction and
   * along the way, the lane's first stretch for the posted plan, which way it
   * really leaves, the name board on the way in, and the words a resident
   * uses to send someone down it. Derived from the land, never saved.
   */
  /** Metres of an edge that run out over the sea, measured once per edge. */
  seaMetres(edge) {
    const cache = this.seaCache ||= new Map();
    if (cache.has(edge.id)) return cache.get(edge.id);
    let metres = 0;
    const frame = {}, length = edge.arcLength || 0;
    for (let arc = 10; arc < length; arc += 20) {
      trailFrameAtArc(edge, arc, frame);
      if (this.world.biomeAt(frame.x, frame.z)?.id === 'ocean') metres += 20;
    }
    cache.set(edge.id, metres);
    return metres;
  }
  /**
   * A signed road keeps to land. The trail network keeps a least-bad path
   * even across open sea so it never loses a connection, but a courier
   * cannot follow posts into the water: each metre of sea counts as a long
   * walk, so a road over land is taken whenever there is one.
   */
  courierRoute(graph, fromKey, toKey) {
    return findRoute(graph, fromKey, toKey, { weights: { edgePenalty: edge => this.seaMetres(edge) * 60 } });
  }
  /** Ground a road post may stand on when the best ground is not to be had: anywhere dry. */
  dryPoint(point) {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.z)) return false;
    const terrain = this.world.biomeAt(point.x, point.z), river = this.world.riverAt(point.x, point.z);
    return terrain.id !== 'ocean' && terrain.h > 0.2 && (!river.wet || river.depth < 0.25);
  }
  planRoute(graph, key, from, destination, to, plan) {
    const route = this.courierRoute(graph, from.nodeKey, to.nodeKey);
    if (!route?.legs?.length) return null;
    // A road that winds far further than the places lie apart (water in the
    // way, mostly) is not one to sign or send anyone down: say so instead.
    const straight = Math.hypot(to.x - from.x, to.z - from.z), roadLength = route.distance || 0;
    if (Number.isFinite(straight) && roadLength > Math.max(2.5 * straight, straight + 3000)) {
      const train = from.stationId && to.stationId;
      return { path: null, sign: null, entry: { place: destination, name: to.name, unsigned: true, distance: roadLength, walk: courierWalkTime(roadLength), target: null,
        instructions: 'There is no road from ' + from.name + ' to ' + to.name + ' that I would send anyone down: the water is in the way, and the long way round is ' + courierWalkTime(roadLength) + ' on foot. '
          + (train ? 'Take the regional train; it stops at both.' : 'Go by way of another village, and ask there.') } };
    }
    // Posts every ~220 m, one at each fork and one just past it, moved off
    // bad ground rather than dropped (courierroads.mjs).
    const line = routePolyline(route, (leg, d) => {
      const length = leg.edge.arcLength, frame = trailFrameAtArc(leg.edge, leg.forward ? d : length - d, {});
      // Walking an edge backwards turns its left into the traveller's right.
      if (!leg.forward) { frame.perpX = -frame.perpX; frame.perpZ = -frame.perpZ; }
      return frame;
    });
    const placed = placeRoadPosts(line, { isGood: point => this.safePoint(point), isPossible: point => this.dryPoint(point),
      isFork: nodeKey => (graph.nodes.get(nodeKey)?.links.length || 0) >= 3 });
    const points = placed.map((post, i) => ({ id: 'courier:post:' + key + ':' + destination + ':' + i, x: post.x, z: post.z, toward: post.toward,
      kind: post.kind, leg: post.leg, junction: post.kind !== 'fill',
      name: post.kind === 'confirm' ? 'the ' + to.name + ' road post ' + (post.leg + 1) : post.kind === 'fork' ? 'the fork post' : 'the ' + to.name + ' road post' }));
    const walk = courierWalkTime(route.distance || 0);
    // The lane itself for the first stretch out of the village, for the posted plan.
    const trace = [];
    for (const leg of route.legs) {
      const length = leg.edge.arcLength;
      for (let arc = 0; arc <= length && trace.length < 40; arc += 12) {
        const frame = trailFrameAtArc(leg.edge, leg.forward ? arc : length - arc, {});
        if (Number.isFinite(frame?.x) && Number.isFinite(frame?.z)) trace.push({ x: frame.x, z: frame.z });
      }
      if (trace.length >= 40) break;
    }
    // Which way the road really leaves: where the lane is out past the houses,
    // not the first post, which can sit on a bend going the other way.
    const well = plan.props.find(p => p.kind === 'well') || plan.site;
    const leave = trace.find(point => distance(point, well) > 150) || trace[trace.length - 1] || points[0] || to;
    // The post just past the village's own junction is the one directions name.
    const firstIndex = Math.max(0, points.findIndex(point => point.kind === 'confirm'));
    const first = points[firstIndex] || { id: 'courier:entrance:' + key, name: 'the trail entrance', x: plan.site.regionalEntrance.x, z: plan.site.regionalEntrance.z };
    // Each road out of a village carries that village's name board, so a
    // courier arriving along it learns where they are by reading it.
    const toward = points[firstIndex + 1] || to;
    const heading = courierCompass(leave.x - well.x, leave.z - well.z);
    const length = route.distance || 0, pennant = COURIER_PENNANTS[destination]?.name;
    const pace = 'It is ' + walk + ' on foot' + (length > 3000 ? '; the loan horse makes it easier.' : length > 1200 ? ', so keep an eye on your compass.' : '.');
    return {
      path: { from: key, to: destination, destination: to.name, toPlace: to, points, trace, leave, distance: length, walk },
      sign: { place: key, x: first.x, z: first.z, toward: { x: toward.x, z: toward.z } },
      entry: { place: destination, name: to.name, targetId: first.id, distance: length, walk,
        target: { id: first.id, name: first.name, worldX: first.x, worldZ: first.z,
          direction: 'along the signed trail', distancePhrase: 'just along the road', kind: 'trail-marker' },
        instructions: 'For ' + to.name + ', take the road that leaves ' + from.name + ' to the ' + heading + ', past ' + first.name + '. Follow the road posts marked “' + to.name + '”; they stay with the trail at its bends and junctions. '
          + pace + ' When you pass the name board for ' + to.name + ', you are there' + (pennant ? '; its post board flies a ' + pennant + ' pennant. ' : '. ')
          + (from.stationId && to.stationId ? 'You can also board the regional train here and step off at ' + to.name + '; ask which stop is next before boarding.' : 'Once there, ask a neighbour for the house you want.') },
    };
  }
  /**
   * Why a courier might be standing in this house: post for someone who lives
   * here, something one of them wrote to hand over, or a contact of the round
   * who half expects them. Residents meet an uninvited courier more kindly then.
   */
  homeVisitErrand(actorId, household = []) {
    const c = this.controller;
    if (!c?.story) return null;
    const ids = [actorId, ...household.filter(id => id !== actorId)];
    for (const id of ids) {
      const job = c.jobs().find(j => c.npc(j.recipient)?.id === id && c.story.jobs[j.id]?.state === 'active');
      if (job) return { kind: 'delivery', title: job.title };
    }
    for (const id of ids) {
      const handed = c.handedHere(id)[0];
      if (handed) return { kind: 'collection', title: handed.title };
    }
    if (c.roleFor(actorId) || c.story.plot?.closer?.id === actorId) return { kind: 'contact' };
    return null;
  }
  augmentContext(context, actor) {
    const npcId = actor?.identity?.id || actor?.id || actor?.actorId;
    const place = this.npcPlace(npcId, context, actor);
    const courier = this.controller.story && place
      && this.controller.contextForNpc(npcId, { place });
    if (!courier) return context;
    const boardPosition = this.sourcePositions.get('board:' + place);
    const boardTarget = boardPosition ? { ...(courier.boardTarget || { id: 'board:' + place, kind: 'place', name: 'Post & Errands board by the well' }),
      worldX: boardPosition.x, worldZ: boardPosition.z } : courier.boardTarget;
    const standPosition = this.sourcePositions.get('stand:' + place);
    const readingStand = standPosition ? { id: 'reading-stand:' + place, kind: 'place',
      name: 'the public reading stand by the well in ' + (this.controller.placeName(place) || place),
      worldX: standPosition.x, worldZ: standPosition.z } : null;
    const localPeople = new Set((courier.people || []).map(person => person.id));
    const visibleCast = Object.values(this.controller.story.bindings.cast || {})
      .filter(person => person.home && localPeople.has(person.id));
    const homeTargets = visibleCast
      .map(person => ({ id: 'home:' + person.id, kind: 'place', name: person.home.name,
        address: person.home.address, place: person.place, worldX: person.home.x, worldZ: person.home.z }));
    const routeTargets = courier.routes.map(route => route.target).filter(Boolean);
    const contactTargets = visibleCast
      .map(person => {
        const current = this.population.actorById(person.id)?.avatar?.root?.position;
        return { id: person.id, kind: 'person', name: person.name,
          worldX: Number.isFinite(current?.x) ? current.x : person.home.x,
          worldZ: Number.isFinite(current?.z) ? current.z : person.home.z,
          address: person.home.address, place: person.place };
      });
    const targetMap = new Map((context.targets || []).filter(target => target?.id).map(target => [target.id, target]));
    for (const target of [...routeTargets, ...(boardTarget ? [boardTarget] : []),
      ...(readingStand ? [readingStand] : []), ...contactTargets]) targetMap.set(target.id, target);
    // The lighthouse household keeps watch-keeper's hours, and says so.
    const keeper = this.isLighthouseResident(npcId) ? this.feverLine(npcId) || keeperLine({ hour: this.getClock?.()?.hour ?? 12, seed: this.lighthouse.tower.seed,
      town: this.controller.placeName('A'), inbound: courier.deliveries?.[0]?.title || null }) : null;
    if (keeper && boardTarget) boardTarget.name = 'the post board and box at the foot of the ramp';
    return { ...context, courier: { ...courier, boardTarget, ...(keeper ? { keeper } : {}) },
      targets: [...targetMap.values()], pointPlaces: [...routeTargets, ...(boardTarget ? [boardTarget] : []), ...(readingStand ? [readingStand] : []),
        ...homeTargets, ...(context.pointPlaces || [])] };
  }
  label(text, width = 512, height = 100, size = 36) {
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#ded0ab'; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#29392f'; ctx.font = 'bold ' + size + 'px Georgia'; ctx.textAlign = 'center'; ctx.fillText(text.slice(0, 26), width / 2, height / 2 + size / 3, width - 24);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter;
    return new THREE.MeshBasicMaterial({ map: texture, toneMapped: true, side: THREE.DoubleSide });
  }
  boardMaterials() {
    // One lantern glass for every board: they all light together at dusk.
    this.lanternGlass ||= new THREE.MeshStandardMaterial({ color: 0x3b3224, roughness: 0.4, emissive: 0xffb04a, emissiveIntensity: 0 });
    return this.boardKit ||= {
      wood: new THREE.MeshStandardMaterial({ color: 0x66583e, roughness: 1 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x4a3f2e, roughness: 1 }),
      roofing: new THREE.MeshStandardMaterial({ color: 0x5b4a3b, roughness: 0.95 }),
      iron: new THREE.MeshStandardMaterial({ color: 0x2d2a26, roughness: 0.7, metalness: 0.4 }),
    };
  }
  createReadingStands() {
    for (const [key, place] of Object.entries(this.controller.story.bindings.places)) this.createBoard(key, place, this.plans[key]);
    this.createBoardFingerposts(this.boardMaterials().wood);
    for (const board of this.noticeBoards.values()) this.paintBoardPlan(board);
  }
  /** The posted village plan beside a board: the one place that says where you are. */
  paintBoardPlan(board) {
    const place = this.mapData({ include: [board.place] })?.places.find(item => item.key === board.place);
    if (!place) return;
    paintPostedVillageMap(board.planCanvas.getContext('2d'), place, this.postedRoads(board.place), place.boardFacing, 1024, 1024);
    board.planTexture.needsUpdate = true;
  }
  /**
   * A Post & Errands board by a village well. A farmstead or hamlet gets the
   * same notices and plan on a plainer post, without the roofed shelter.
   */
  createBoard(key, place, plan, { compact = false } = {}) {
    const { wood, dark, roofing, iron } = this.boardMaterials();
    const box = (w, h, d, material, x, y, z) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); mesh.position.set(x, y, z); return mesh; };
    {
      const point = this.openPoint(plan);
      const root = new THREE.Group(); root.position.set(point.x, this.groundAt(point.x, point.z), point.z);
      root.userData.viewDistance = 700; root.name = 'Post & Errands board, ' + place.name;
      const legs = box(0.25, 1.2, 0.3, wood, 0, 0.6, 0);
      const desk = box(1.6, 0.1, 0.65, wood, 0, 1.2, 0);
      const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.32), this.label('Public accounts'));
      paper.rotation.x = -Math.PI / 2; paper.position.set(0, 1.26, 0);
      const frame = box(2.05, 1.48, 0.12, wood, 0, 1.95, -0.12);
      const noticeCanvas = document.createElement('canvas'); noticeCanvas.width = 1024; noticeCanvas.height = 900;
      const noticeTexture = new THREE.CanvasTexture(noticeCanvas); noticeTexture.colorSpace = THREE.SRGBColorSpace;
      noticeTexture.generateMipmaps = false; noticeTexture.minFilter = THREE.LinearFilter;
      const noticeMaterial = new THREE.MeshBasicMaterial({ map: noticeTexture, toneMapped: true,
        side: THREE.DoubleSide });
      const notice = new THREE.Mesh(new THREE.PlaneGeometry(1.83, 1.28), noticeMaterial);
      notice.position.set(0, 1.95, -0.05);
      if (key === 'A') {
        const envelope = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.23),
          new THREE.MeshStandardMaterial({ color: 0xe5d2a5, roughness: 0.95 }));
        envelope.position.set(-0.44, 1.267, 0.02);
        const envelopeMark = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.16), this.label('A NOTE'));
        envelopeMark.rotation.x = -Math.PI / 2; envelopeMark.position.set(-0.44, 1.281, 0.02);
        const parcel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.27, 0.3),
          new THREE.MeshStandardMaterial({ color: 0xa7794c, roughness: 0.96 }));
        parcel.position.set(0.47, 1.385, -0.04);
        const twine = new THREE.MeshStandardMaterial({ color: 0xd8c79d, roughness: 1 });
        const tieX = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.275, 0.31), twine);
        tieX.position.set(0.47, 1.385, -0.04);
        const tieZ = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.275, 0.055), twine);
        tieZ.position.set(0.47, 1.385, -0.04);
        root.add(envelope, envelopeMark, parcel, tieX, tieZ);
      }
      root.add(legs, desk, paper, frame, notice);
      // The posted village plan, pinned beside the notices.
      const planCanvas = document.createElement('canvas'); planCanvas.width = 1024; planCanvas.height = 1024;
      const planTexture = new THREE.CanvasTexture(planCanvas); planTexture.colorSpace = THREE.SRGBColorSpace;
      planTexture.minFilter = THREE.LinearMipmapLinearFilter; planTexture.anisotropy = 4;
      const planSheet = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), new THREE.MeshBasicMaterial({ map: planTexture, toneMapped: true }));
      planSheet.position.set(1.72, 1.95, -0.05);
      root.add(box(1.27, 1.27, 0.12, wood, 1.72, 1.95, -0.12), planSheet);
      // A roofed shelter with the village's name across it.
      for (const x of [-1.25, 2.45]) root.add(box(0.14, compact ? 3.2 : 3.6, 0.14, dark, x, compact ? 1.6 : 1.8, -0.25));
      root.add(box(3.84, 0.12, 0.12, dark, 0.6, 2.72, -0.25));
      if (!compact) {
        // Eaves high enough that the name plate shows beneath them from the lane.
        const slope = Math.atan2(0.37, 0.9), slab = Math.hypot(0.37, 0.9) + 0.1;
        const front = box(4.3, 0.07, slab, roofing, 0.6, 3.435, 0.2); front.rotation.x = slope;
        const back = box(4.3, 0.07, slab, roofing, 0.6, 3.435, -0.7); back.rotation.x = -slope;
        root.add(front, back, box(4.36, 0.1, 0.1, dark, 0.6, 3.64, -0.25));
      }
      const nameMaterial = this.label(place.name.toUpperCase(), 768, 84, 58); nameMaterial.side = THREE.FrontSide;
      const plate = box(2.9, 0.36, 0.06, wood, 0.6, 2.98, -0.16);
      const nameFace = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.3), nameMaterial); nameFace.position.set(0.6, 2.98, -0.115);
      const nameBack = new THREE.Mesh(nameFace.geometry, nameMaterial); nameBack.position.set(0.6, 2.98, -0.205); nameBack.rotation.y = Math.PI;
      root.add(plate, nameFace, nameBack);
      // A hanging POST sign on a bracket, seen from along the lane.
      if (!compact) root.add(box(0.95, 0.07, 0.07, iron, -1.72, 2.72, -0.25));
      for (const x of [-1.95, -1.5]) root.add(box(0.02, 0.2, 0.02, iron, x, 2.59, -0.25));
      const postMaterial = this.label('POST', 320, 192, 92); postMaterial.side = THREE.FrontSide;
      const hanging = box(0.06, 0.42, 0.66, wood, -1.72, 2.28, -0.25); hanging.rotation.y = Math.PI / 2;
      const postA = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.36), postMaterial); postA.position.set(-1.72, 2.28, -0.215);
      const postB = new THREE.Mesh(postA.geometry, postMaterial); postB.position.set(-1.72, 2.28, -0.285); postB.rotation.y = Math.PI;
      if (!compact) root.add(hanging, postA, postB);
      // A lantern on the right-hand post, lit at dusk.
      const lantern = new THREE.Group(); lantern.position.set(2.45, 2.3, 0.02);
      lantern.add(box(0.05, 0.05, 0.2, iron, 0, 0.16, -0.1), box(0.2, 0.04, 0.2, iron, 0, 0.13, 0),
        box(0.15, 0.21, 0.15, this.lanternGlass, 0, 0, 0), box(0.18, 0.03, 0.18, iron, 0, -0.11, 0));
      root.add(lantern);
      // A mast with the village's own pennant, standing well above the roofs,
      // and a lantern at its head lit at dusk. It is its own group, seen from
      // much further off than the board beneath it.
      const pennantColour = COURIER_PENNANTS[key]?.colour ?? 0xb08a3a;
      const mast = compact ? 9 : 12;
      const beacon = new THREE.Group(); beacon.position.copy(root.position); beacon.name = 'Post mast, ' + place.name;
      beacon.userData.viewDistance = 2200;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, mast, 8), dark); pole.position.set(3.25, mast / 2, -0.6);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), iron); finial.position.set(3.25, mast + 0.55, -0.6);
      const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(2.4, -0.5); shape.lineTo(0, -1.0); shape.closePath();
      const pennant = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ color: pennantColour, roughness: 0.85, side: THREE.DoubleSide }));
      const flag = new THREE.Group(); flag.position.set(3.25, mast - 0.3, -0.6); flag.add(pennant);
      const masthead = new THREE.Group(); masthead.position.set(3.25, mast + 0.25, -0.6);
      masthead.add(box(0.2, 0.26, 0.2, this.lanternGlass, 0, 0, 0), box(0.26, 0.05, 0.26, iron, 0, 0.15, 0), box(0.24, 0.04, 0.24, iron, 0, -0.15, 0));
      // A glow that stays a point of light however far off: at dusk the board can be found by it.
      const halo = new THREE.Sprite(this.haloMaterial ||= new THREE.SpriteMaterial({ map: this.haloTexture(), color: 0xffc27a,
        blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, sizeAttenuation: false, opacity: 0 }));
      halo.scale.set(0.05, 0.05, 1); halo.position.set(3.25, mast + 0.25, -0.6); halo.renderOrder = 7;
      beacon.add(pole, finial, flag, masthead, halo);
      this.scene.add(beacon); this.roots.push(beacon);
      this.scene.add(root); this.roots.push(root);
      const board = { place: key, name: place.name, root, beacon, extraRoots: [beacon], canvas: noticeCanvas,
        texture: noticeTexture, signature: null, planCanvas, planTexture, flag,
        phase: key.charCodeAt(0) * 1.7, arms: [] };
      this.noticeBoards.set(key, board);
      this.sourcePositions.set('board:' + key, root.position);
      this.sourcePositions.set('stand:' + key, root.position);
      if (key === 'B') { this.workPosition = root.position; this.cupRoot = root; }
      if (key === 'A') {
        this.postDeskPosition = root.position;
        this.startPoint = this.nearDeskStart(root.position) || this.openPoint(this.plans.A, 3);
      }
      return board;
    }
  }
  /** The signed roads out of a village, from the village outward, for its posted plan. */
  postedRoads(key) {
    return (this.routePaths || []).filter(path => path.from === key)
      .map(path => ({ name: path.destination, walk: path.walk, points: (path.trace?.length > 1 ? path.trace : path.points).map(point => ({ x: point.x, z: point.z })) }));
  }
  /** A fingerpost beside each board, one arm for each road out, with walking times. */
  createBoardFingerposts(wood, boards = [...this.noticeBoards.values()]) {
    const paint = this.armPaint ||= new THREE.MeshStandardMaterial({ color: 0xded0ab, roughness: 1 });
    for (const board of boards) {
      const base = board.root.position, at = { x: base.x - 2.5, z: base.z + 1.15 };
      const root = new THREE.Group(); root.position.set(at.x, this.groundAt(at.x, at.z), at.z);
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.1, 0.1), wood); pole.position.y = 1.05; root.add(pole);
      const roads = (this.routePaths || []).filter(path => path.from === board.place && (path.leave || path.points[0]));
      roads.forEach((path, i) => {
        // The arm points the way the road leaves for that village, not across country.
        const toward = path.leave || path.points[0];
        const arm = new THREE.Group(); arm.position.y = 1.8 - i * 0.34;
        arm.rotation.y = Math.atan2(-(toward.z - at.z), toward.x - at.x);
        const outline = new THREE.Shape();
        outline.moveTo(0.02, -0.13); outline.lineTo(1.18, -0.13); outline.lineTo(1.42, 0); outline.lineTo(1.18, 0.13); outline.lineTo(0.02, 0.13); outline.closePath();
        const plank = new THREE.Mesh(new THREE.ExtrudeGeometry(outline, { depth: 0.06, bevelEnabled: false }), paint); plank.position.z = -0.03;
        const material = this.armLabel(path.destination, path.walk); material.side = THREE.FrontSide;
        const face = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.24), material); face.position.set(0.62, 0, 0.035);
        const reverse = new THREE.Mesh(face.geometry, material); reverse.position.set(0.62, 0, -0.035); reverse.rotation.y = Math.PI;
        arm.add(plank, face, reverse); root.add(arm);
        board.arms.push({ name: path.destination, walk: path.walk, compass: courierCompass(toward.x - at.x, toward.z - at.z) });
      });
      root.add(new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.12, 4), wood).translateY(2.16));
      root.userData.viewDistance = 260; this.scene.add(root); this.roots.push(root); (board.extraRoots ||= []).push(root);
    }
  }
  armLabel(name, walk) {
    const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 134;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#ded0ab'; ctx.fillRect(0, 0, 640, 134);
    ctx.fillStyle = '#29392f'; ctx.textAlign = 'center';
    ctx.font = 'bold 50px Georgia'; ctx.fillText(name.toUpperCase().slice(0, 18), 320, 62, 600);
    ctx.font = 'italic 38px Georgia'; ctx.fillText(walk, 320, 114, 600);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map: texture, toneMapped: true });
  }
  /** A soft round glow, drawn once and shared by every masthead lantern. */
  haloTexture() {
    if (this.haloCanvasTexture) return this.haloCanvasTexture;
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d'), glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, 'rgba(255,255,255,1)'); glow.addColorStop(0.25, 'rgba(255,236,200,0.75)'); glow.addColorStop(1, 'rgba(255,200,140,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, 64, 64);
    this.haloCanvasTexture = new THREE.CanvasTexture(canvas); this.haloCanvasTexture.colorSpace = THREE.SRGBColorSpace;
    return this.haloCanvasTexture;
  }
  /** Pennants stir in the wind and lanterns light as the day goes. */
  animateBoards(night) {
    const t = performance.now() / 1000;
    const lit = Math.max(0, Math.min(1, (night - 0.12) / 0.35));
    if (this.lanternGlass) this.lanternGlass.emissiveIntensity = lit * 2.6;
    if (this.haloMaterial) this.haloMaterial.opacity = lit * 0.95;
    for (const board of this.noticeBoards.values()) {
      if (!board.beacon.visible) continue;
      board.flag.rotation.y = 0.5 + Math.sin(t * 1.3 + board.phase) * 0.35 + Math.sin(t * 3.7 + board.phase) * 0.08;
      board.flag.scale.y = 1 + Math.sin(t * 5.3 + board.phase) * 0.05;
    }
  }
  nearDeskStart(position) {
    // A few steps back from the board, so the dispatcher beside it is in view and can be seen coming over.
    const candidates = [
      { x: position.x + 0.8, z: position.z + 5.8 }, { x: position.x, z: position.z + 5.5 }, { x: position.x - 0.8, z: position.z + 5.8 },
      { x: position.x, z: position.z + 4.5 }, { x: position.x, z: position.z + 3.5 },
      { x: position.x, z: position.z + 1.55 },
      { x: position.x + 1.35, z: position.z + 0.9 },
      { x: position.x - 1.35, z: position.z + 0.9 },
      { x: position.x + 1.55, z: position.z },
      { x: position.x - 1.55, z: position.z },
      { x: position.x, z: position.z + 2.1 },
    ];
    return candidates.find(point => this.safePoint(point)) || null;
  }
  drawNoticeBoard(board) {
    const ctx = board.canvas.getContext('2d');
    const width = board.canvas.width, height = board.canvas.height;
    ctx.fillStyle = '#eee2bf'; ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#725d3f'; ctx.lineWidth = 16; ctx.strokeRect(8, 8, width - 16, height - 16);
    ctx.fillStyle = '#284234'; ctx.fillRect(20, 20, width - 40, 118);
    ctx.fillStyle = '#f4ecd8'; ctx.textAlign = 'center'; ctx.font = 'bold 54px Georgia';
    ctx.fillText('POST & ERRANDS', width / 2, 80);
    ctx.font = '28px Georgia'; ctx.fillText(this.controller.story.bindings.places[board.place]?.name || board.name, width / 2, 122);
    const jobs = this.controller.boardJobs(board.place);
    if (!jobs.length) {
      ctx.fillStyle = '#29392f'; ctx.font = '34px Georgia';
      ctx.fillText('No notices at present', width / 2, 220);
    }
    const rowHeight = Math.floor((height - 160) / Math.max(1, jobs.length));
    jobs.forEach((job, index) => {
      const y = 154 + index * rowHeight;
      const cardHeight = Math.max(116, rowHeight - 8);
      ctx.fillStyle = index % 2 ? '#e2d5b3' : '#f7f0db';
      ctx.fillRect(34, y, width - 68, cardHeight);
      ctx.strokeStyle = '#a09170'; ctx.lineWidth = 2; ctx.strokeRect(34, y, width - 68, cardHeight);
      const sender = job.sender?.name || 'Local sender';
      const recipient = job.recipient?.name || 'Local recipient';
      const cargo = ({ letter: 'Letter', basket: 'Seed basket', cup: 'Tea cup', parcel: 'Parcel' })[job.kind]
        || String(job.kind || 'Parcel').replace(/[-_]/g, ' ');
      const status = ({ offered: 'POSTED', declined: 'ASK AGAIN', active: 'IN TRANSIT',
        delivered: 'DELIVERED', returned: 'RETURNED' })[job.state] || String(job.state || 'POSTED').toUpperCase();
      ctx.textAlign = 'left'; ctx.fillStyle = '#29392f'; ctx.font = 'bold 34px Georgia';
      ctx.fillText(job.title, 60, y + Math.round(rowHeight * 0.3), width - 120);
      ctx.font = '27px Georgia';
      ctx.fillText(`From ${sender}  ·  To ${recipient} at ${job.destinationName}`, 60, y + Math.round(rowHeight * 0.58), width - 120);
      ctx.font = 'bold 25px Georgia'; ctx.fillText(`${cargo}  ·  ${status}`, 60, y + Math.round(rowHeight * 0.83), width - 120);
    });
    board.texture.needsUpdate = true;
  }
  syncBoardNotices() {
    for (const board of this.noticeBoards.values()) {
      const jobs = this.controller.boardJobs(board.place);
      const signature = jobs.map(job => `${job.id}:${job.state}`).join('|');
      if (signature === board.signature) continue;
      board.signature = signature; this.drawNoticeBoard(board);
    }
  }
  residentAppointment(id, settlementId = null) {
    const away = this.spouseAway(id, settlementId);
    if (away) return away;
    const keeper = this.keeperAppointment(id, settlementId);
    if (keeper) return keeper;
    if (this.controller.story && this.controller.roleFor(id) !== 'dispatcher') return this.doorstepAppointment(id, settlementId);
    if (!this.controller.story || this.controller.roleFor(id) !== 'dispatcher' || !this.postDeskPosition) return null;
    const place = this.controller.story.bindings.places.A;
    const job = this.controller.story.jobs['village-note'];
    if (!place || !job || job.state === 'delivered' || (settlementId && settlementId !== place.id)) return null;
    // Walking over to welcome the new courier.
    const approach = this.welcomeApproach;
    if (approach?.npcId === id && approach.target) {
      const player = this.controls.rig.position;
      return { id: 'courier-welcome:' + place.id, position: { ...approach.target, y: this.groundAt(approach.target.x, approach.target.z) },
        activity: 'greeting', role: 'post', pose: null, placeId: place.id, walk: true, speed: 1.05,
        heading: Math.atan2(player.x - approach.target.x, player.z - approach.target.z) };
    }
    const position = this.deskStandPoint();
    return { id: 'courier-post-desk:' + place.id, position, walk: true,
      activity: 'sorting letters', role: 'post', pose: 'work', placeId: place.id,
      heading: Math.atan2(this.postDeskPosition.x - position.x, this.postDeskPosition.z + 1.6 - position.z) };
  }
  /** Where the dispatcher stands: out in front of the board and off to one side, where a courier arriving sees her. */
  deskStandPoint() {
    if (this.deskStand) return this.deskStand;
    const desk = this.postDeskPosition;
    const at = [[2.6, 2.6], [-2.6, 2.6], [3.0, 3.4], [-3.0, 3.4], [2.2, 2.2]].map(([dx, dz]) => ({ x: desk.x + dx, z: desk.z + dz }))
      .find(point => this.safePoint(point)) || { x: desk.x + 2.4, z: desk.z + 2.4 };
    return this.deskStand = { x: at.x, y: this.groundAt(at.x, at.z), z: at.z };
  }
  /**
   * The first time a courier begins, the dispatcher comes over from the board
   * and starts talking. If she cannot be found nearby, the book's welcome
   * page opens instead, as it always did.
   */
  beginWelcome() {
    const ada = this.controller.npc('dispatcher'), actor = ada && this.population.actorById(ada.id);
    const at = actor?.avatar?.root?.position, player = this.controls.rig.position;
    if (this.renderer.xr.isPresenting) { this.ui?.open('welcome'); return false; }
    if (!at || distance(at, player) > 45) {
      this.logWelcome('dispatcher not nearby', { distance: at ? Math.round(distance(at, player)) : null });
      this.ui?.notify((ada?.name || 'The dispatcher') + ' at the post board would like a word. Walk over and press T.');
      return false;
    }
    const dx = at.x - player.x, dz = at.z - player.z, d = Math.hypot(dx, dz) || 1;
    const reach = Math.min(1.6, d);
    const target = [0, 0.5, -0.5, 1, -1].map(turn => {
      const angle = Math.atan2(dx, dz) + turn;
      return { x: player.x + Math.sin(angle) * reach, z: player.z + Math.cos(angle) * reach };
    }).find(point => this.safePoint(point)) || { x: player.x + dx / d * reach, z: player.z + dz / d * reach };
    this.welcomeApproach = { npcId: ada.id, target, startedAt: performance.now() };
    // Begun now, so a courier who walks up and talks to her first still gets the welcome.
    this.controller.startWelcome(ada.id, this.welcomeScript());
    return true;
  }
  /** Each frame of the walk over: once she is close, she starts the conversation. */
  updateWelcome() {
    const turn = this.turnToward;
    if (turn) {
      const controls = this.controls, player = controls.rig.position;
      const goal = Math.atan2(-(turn.x - player.x), -(turn.z - player.z));
      let delta = goal - controls.yaw; delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      controls.yaw += delta * 0.18;
      if (Math.abs(delta) < 0.01 || performance.now() > turn.until) { controls.yaw = goal; this.turnToward = null; }
    }
    const approach = this.welcomeApproach, population = this.population;
    if (!approach) return;
    const now = performance.now(), waited = now - approach.startedAt, welcome = this.controller.welcome;
    // Talking by voice: the welcome lasts as long as her voice conversation does.
    if (approach.voice) {
      if (approach.voice === 'connecting' || this.getVoiceNpcId?.() === approach.npcId) return;
      this.logWelcome('voice conversation ended');
      this.welcomeApproach = null;
      if (this.controller.welcome) this.controller.endWelcome('explore');
      return;
    }
    // A typed conversation, only ever opened by the courier pressing T.
    if (population.dialogueOpen) {
      if (population.conversationNpcId === approach.npcId) { approach.talking = true; if (welcome) welcome.greeted = true; }
      return;
    }
    if (approach.talking) {
      this.welcomeApproach = null;
      if (this.controller.welcome) this.controller.endWelcome('explore');
      return;
    }
    const actor = population.actorById(approach.npcId), at = actor?.avatar?.root?.position, player = this.controls.rig.position;
    const near = at ? distance(at, player) : Infinity;
    if (!(near <= 1.9 || (waited > 5000 && near <= 4))) {
      if (waited > 20000 && !approach.waved) {
        // She could not get through: she calls across instead, and waits at the desk.
        approach.waved = true; this.logWelcome('could not reach the courier', { near });
        this.ui?.notify((this.controller.npc('dispatcher')?.name || 'The dispatcher') + ' calls from the post board: “Over here, courier! Come and have a word.”');
      }
      return;
    }
    if (!approach.faced) { approach.faced = true; this.turnToward = { x: at.x, z: at.z, until: now + 900 }; }
    // The courier spoke to her first: that voice conversation is the welcome.
    if (this.getVoiceNpcId?.() === approach.npcId) { approach.voice = 'talking'; return; }
    const voice = this.voice;
    if (voice?.enabled()) {
      if (now < (approach.retryAt || 0)) return;
      if (!voice.ready()) {
        // Still allowing the microphone, or paused for a moment: she waits with you.
        approach.retryAt = now + 1000;
        if (!approach.waitLogged) { approach.waitLogged = true; this.logWelcome('waiting for voice', voice.state?.()); }
        return;
      }
      approach.voice = 'connecting';
      Promise.resolve(voice.greet(actor, welcome?.lines[0], { silenceSeconds: 25 })).then(ok => {
        if (this.welcomeApproach !== approach) return;
        if (ok) { approach.voice = 'talking'; if (this.controller.welcome) this.controller.welcome.greeted = true; this.logWelcome('greeted by voice'); return; }
        approach.voice = null; approach.retryAt = performance.now() + 4000;
        this.logWelcome('voice greeting failed, trying again', voice.state?.());
      }, error => {
        if (this.welcomeApproach !== approach) return;
        approach.voice = null; approach.retryAt = performance.now() + 4000;
        this.logWelcome('voice greeting failed, trying again', { error: error?.message, ...voice.state?.() });
      });
      return;
    }
    // Voice is off: she says hello where it can be read, and T answers her.
    if (!approach.waved) {
      approach.waved = true; this.logWelcome('voice is off; greeting in writing');
      this.ui?.notify((this.controller.npc('dispatcher')?.name || 'The dispatcher') + ': “' + (welcome?.lines[0] || 'Welcome, courier.') + '” Press T to answer.');
    }
  }
  /** What the welcome decided and why, for anyone reading the console. */
  logWelcome(step, detail = null) {
    (this.welcomeLog ||= []).push({ at: Math.round(performance.now()), step, ...(detail ? { detail } : {}) });
    console.info('[courier welcome]', step, detail || '');
  }
  /** The welcome in Ada's words, with this round's places and people in it. */
  welcomeScript() {
    const c = this.controller, places = c.story.bindings.places;
    // The same walking times residents give when asked the way.
    const told = key => (c.story.bindings.routes?.A || []).find(route => route.name === places[key]?.name);
    const roadTo = key => (this.routePaths || []).find(path => path.from === 'A' && path.to === key);
    const walkTo = key => told(key)?.walk || roadTo(key)?.walk || courierWalkTime((told(key)?.distance || distance(places.A, places[key]) * 2));
    const guide = c.npc('guide');
    return welcomeLines({ ada: c.npc('dispatcher')?.name,
      home: { name: places.A.name, station: true },
      up: places.B && { name: places.B.name, walk: walkTo('B'), station: true },
      out: places.H && { name: places.H.name, walk: walkTo('H') },
      guide: { name: guide?.name || 'the riding guide', address: (guide?.home?.address || '').replace(/^[^,]*’s household, /, 'whose house is ') || 'by the stables' } });
  }
  /**
   * Someone with a paper to hand over waits by their own front door in the
   * day, so the address the courier was given is where they are found.
   */
  doorstepAppointment(id, settlementId = null) {
    const story = this.controller.story, hour = ((this.population.worldState.clock?.worldHours || 0) % 24 + 24) % 24;
    if (hour < 7 || hour > 20 || this.controller.roleFor(id)) return null;
    const waiting = this.controller.handedHere(id)[0] || (story.plot.closer?.id === id && !story.plot.beats.ending ? { siteId: story.plot.closer.site } : null);
    if (!waiting || (settlementId && settlementId !== waiting.siteId)) return null;
    const entity = this.population.worldState.entities[id], plan = this.plans?.[this.controller.placeKey(waiting.siteId)];
    const building = plan?.buildings.find(item => item.id === entity?.residence?.homeBuildingId);
    const door = building?.portals?.find(portal => portal.kind === 'exterior-door');
    if (!building || !door) return null;
    const c = Math.cos(building.yaw), s = Math.sin(building.yaw), localX = door.x + 0.9, localZ = building.depth / 2 + 1.4;
    const x = building.x + localX * c + localZ * s, z = building.z - localX * s + localZ * c;
    return { id: 'courier-doorstep:' + id, position: { x, y: this.groundAt(x, z), z }, activity: 'waiting by the door', role: 'resident',
      pose: 'work', placeId: waiting.siteId, heading: Math.atan2(x - building.x, z - building.z) };
  }
  createFlowerPots() {
    if (!this.stationA) return;
    const station = this.stationA;
    const tangentLength = Math.hypot(station.tangentX || 0, station.tangentZ || 1) || 1;
    const tx = (station.tangentX || 0) / tangentLength, tz = (station.tangentZ || 1) / tangentLength;
    const rx = tz, rz = -tx;
    const platformY = (station.formationY ?? station.y ?? 0) + STATION_LAYOUT.platformTop;
    const pots = [
      { across: 2.25, along: -6.35 }, { across: 2.25, along: 6.35 },
    ];
    const terracotta = new THREE.MeshStandardMaterial({ color: 0x9b583d, roughness: 0.93 });
    const soil = new THREE.MeshStandardMaterial({ color: 0x493628, roughness: 1 });
    this.flowerPots = pots.map((spot, index) => {
      const root = new THREE.Group();
      root.position.set(station.x + rx * spot.across + tx * spot.along,
        platformY, station.z + rz * spot.across + tz * spot.along);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.38, 12), terracotta);
      body.position.y = 0.19; body.castShadow = true; body.receiveShadow = true;
      const earth = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.035, 12), soil);
      earth.position.y = 0.36;
      root.add(body, earth); this.scene.add(root); this.roots.push(root);
      return { root, index, bloom: null };
    });
  }
  addFlowers(pot) {
    if (!pot || pot.bloom) return;
    const bloom = new THREE.Group();
    const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x4b7448, roughness: 0.95 });
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x63864d, roughness: 0.94 });
    const flowerMaterials = [0xe1b54f, 0xd57968, 0x8b82ac].map(color =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.82 }));
    for (let i = 0; i < 5; i++) {
      const angle = i * 2.399;
      const x = Math.cos(angle) * (0.04 + (i % 2) * 0.08);
      const z = Math.sin(angle) * (0.04 + (i % 2) * 0.08);
      const top = 0.72 + (i % 3) * 0.12;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, top - 0.34, 5), stemMaterial);
      stem.position.set(x, 0.34 + (top - 0.34) / 2, z); bloom.add(stem);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), leafMaterial);
      leaf.position.set(x + Math.cos(angle + 0.8) * 0.12, top * 0.63, z + Math.sin(angle + 0.8) * 0.12);
      leaf.scale.set(1.35, 0.35, 0.55); bloom.add(leaf);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), flowerMaterials[i % flowerMaterials.length]);
      head.position.set(x, top, z); bloom.add(head);
    }
    pot.root.add(bloom); pot.bloom = bloom;
  }
  syncDeliveryProps() {
    const jobs = this.controller.story?.jobs;
    if (!jobs) return;
    if (jobs['village-note']?.state === 'delivered' && !this.deliveryProps.has('village-note')) {
      const guide = this.controller.story.bindings.cast.guide;
      const building = this.plans.A?.buildings.find(item => item.id === guide?.home?.id);
      const doorway = building?.portals?.find(portal => portal.kind === 'exterior-door');
      if (building && doorway) {
        const localX = doorway.x + 0.43, localZ = building.depth / 2 + 1.1;
        const c = Math.cos(building.yaw), s = Math.sin(building.yaw);
        const x = building.x + localX * c + localZ * s;
        const z = building.z - localX * s + localZ * c;
        const root = new THREE.Group(); root.position.set(x, this.groundAt(x, z) + 0.04, z);
        const paper = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.028, 0.24),
          new THREE.MeshStandardMaterial({ color: 0xe7d6a9, roughness: 0.92 }));
        paper.rotation.y = building.yaw; root.add(paper);
        const seal = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10),
          new THREE.MeshStandardMaterial({ color: 0x9a5546, roughness: 0.8 }));
        seal.rotation.x = -Math.PI / 2; seal.position.y = 0.019; root.add(seal);
        root.name = 'Delivered village note'; this.scene.add(root); this.roots.push(root);
        this.deliveryProps.set('village-note', root);
      }
    }
    if (jobs['platform-seeds']?.state === 'delivered') {
      for (const pot of this.flowerPots) this.addFlowers(pot);
    }
  }
  syncPhysicalState() {
    if (!this.controller?.story) return;
    this.syncBoardNotices(); this.syncDeliveryProps();
  }
  nearbyBoards() {
    if (!this.controller.story || !this.noticeBoards.size) return [];
    const player = this.controls.rig.position;
    return [...this.noticeBoards.values()].flatMap(board => {
      const position = this.sourcePositions.get('board:' + board.place);
      if (!position || distance(player, position) > 5) return [];
      const jobs = this.controller.boardJobs(board.place);
      const contact = jobs.find(job => !['delivered', 'active'].includes(job.state))?.sender || jobs[0]?.sender;
      const atDesk = contact && this.controller.roleFor(contact.id) === 'dispatcher' && this.residentAppointment(contact.id);
      return [{ place: board.place, name: board.name, position: { x: position.x, y: position.y, z: position.z }, arms: board.arms || [],
        roads: this.postedRoads(board.place),
        contactName: contact?.name || '', address: contact?.home?.address || '',
        contactHint: atDesk ? 'Ask ' + contact.name + ' at the post desk beside this board.'
          : contact ? 'Contact: ' + contact.name + '. Home address: ' + (contact.home?.address || 'ask locally')
            + '. Ask a local person if they are away.' : '' }];
    });
  }
  visitContact({ jobId, contactId, place, address, name } = {}) {
    if (jobId) this.controller.focusJob(jobId);
    const person = this.controller.story?.bindings.cast && Object.values(this.controller.story.bindings.cast)
      .find(candidate => candidate.id === contactId);
    this.ui?.close();
    const directions = jobId && this.controller.contactDirections(jobId);
    if (this.controller.story?.onboarding?.hintsEnabled !== false) { if (this.ui) this.ui.reminderDismissed = false; this.ui?.renderReminder(); return true; }
    this.ui?.notify(typeof directions === 'string' ? directions
      : `Find ${name || person?.name || 'the sender'} at ${address || person?.home?.address || 'their permanent home address'}, then press T within 4.5 metres to talk about the errand.`);
    return true;
  }
  placeKey(value) {
    const places = this.controller.story?.bindings?.places || {};
    if (typeof value === 'string') {
      if (places[value]) return value;
      return Object.keys(places).find(key => places[key].id === value || places[key].name === value)
        || (this.placeFor(value) ? value : null);
    }
    if (!value || typeof value !== 'object') return null;
    return this.placeKey(value.key || value.placeKey || value.settlementId || value.id || value.name);
  }
  npcPlace(id, context = null, actor = null) {
    const state = this.population?.worldState, entity = state?.entities?.[id];
    const household = state?.households?.[entity?.householdId];
    const candidates = [
      entity?.currentSettlementId, entity?.location?.settlementId, entity?.residence?.settlementId,
      entity?.residence?.residenceSettlementId, entity?.homeSettlementId, entity?.settlementId,
      household?.settlementId, household?.homeSettlementId,
      context?.place, context?.settlement, context?.settlementId,
      actor?.settlementId, actor?.residence?.settlementId,
    ];
    for (const candidate of candidates) {
      const key = this.placeKey(candidate);
      if (key) return key;
    }
    return null;
  }
  handleDialogueMessage(actor, text, options = {}) {
    const npcId = actor?.identity?.id || actor?.id || actor?.actorId;
    if (!npcId || !this.controller.story) return null;
    const place = this.npcPlace(npcId, options?.context, actor) || this.placeKey(options?.place);
    const response = handleCourierUtterance(this.controller, npcId, text, {
      ...options, place: place || undefined,
      lastAssistantText: options?.lastAssistantText,
    });
    if (response?.result?.briefing) this.ui?.briefed(response.result, npcId);
    return response;
  }
  /**
   * Road posts along `paths`, every road with its own allowance so the way
   * back is signed as fully as the way out. Roads that pass the same spot
   * share one post with an arm for each destination: at a fork, one post
   * names every way. `owner` lets a far place's arms be taken down later.
   */
  createTrailSigns(paths = this.routePaths, { perRoad = 80, owner = null } = {}) {
    const touched = new Set();
    for (const path of paths) for (const point of path.points.slice(0, perRoad)) {
      const { post, added } = addRoadArm(this.fingerposts, { x: point.x, z: point.z, destination: path.destination,
        toward: point.toward || path.toPlace, owner, name: point.name, fork: point.kind === 'fork' });
      if (added) touched.add(post);
    }
    for (const post of touched) this.buildPost(post);
    this.signBeam();
  }
  /** Where the lamp burns: the centre of the lantern, over the gallery. */
  lampPoint() {
    const tower = this.lighthouse?.tower;
    return tower ? lighthouseWorldPoint(tower, 0, tower.lampY, 0) : null;
  }
  /** Can the lamp be seen from here, over the land? Checked on the terrain, a few metres at a time, and remembered. */
  beamVisible(point) {
    const lamp = this.lampPoint();
    if (!lamp || !Number.isFinite(point?.x) || !Number.isFinite(point?.z)) return false;
    const cache = this.beamSight ||= new Map(), key = Math.round(point.x / 10) + ',' + Math.round(point.z / 10);
    if (!cache.has(key)) cache.set(key, beamVisibleFrom({ x: point.x, z: point.z }, lamp, (x, z) => this.world.height(x, z)));
    return cache.get(key);
  }
  /** Road posts in sight of the lighthouse get one more arm, pointing straight at it. */
  signBeam() {
    const light = this.lighthouse, lamp = this.lampPoint();
    if (!light || !lamp || !this.fingerposts?.length) return [];
    const posts = this.fingerposts.filter(post => !post.arms.some(arm => arm.destination === light.name));
    const added = addBeamArms(posts, { lamp, name: lightShortName(light.name), heightAt: (x, z) => this.world.height(x, z),
      visible: post => this.beamVisible(post) });
    for (const post of added) this.buildPost(post);
    return added;
  }
  /**
   * After dark, from somewhere with the lamp in sight, the person the courier
   * has just handed post to says how to walk home by its flash. Null by day,
   * with the lamp out, out of sight of it, or in the post town itself.
   */
  nightWords(npcId) {
    const light = this.lighthouse, lamp = this.lampPoint(), home = this.controller.place('A');
    if (!light || !lamp || !home || !this.lamp?.lit) return null;
    const hour = this.lampHour();
    if (hour >= KEEPER_DOWN_HOUR && hour < 18) return null;
    const at = this.controller.getNpcPosition(npcId) || this.controls.rig.position;
    if (!Number.isFinite(at?.x) || Math.hypot(at.x - home.x, at.z - home.z) < 400 || !this.beamVisible(at)) return null;
    // The first stretch of the way home: the nearest road back to the post town, or straight for it.
    let road = null, best = Infinity;
    for (const path of this.routePaths || []) {
      if (path.to !== 'A') continue;
      for (const point of path.points) {
        const d = Math.hypot(point.x - at.x, point.z - at.z);
        if (d < best) { best = d; road = point; }
      }
    }
    const toward = road ? (best > 60 ? road : road.toward || home) : home;
    return beamDirections({ from: at, lamp, toward: { x: toward.x, z: toward.z }, home: home.name, light: lightShortName(light.name) });
  }
  /** One post with its arms, stacked, each pointing down its own road. */
  buildPost(post) {
    if (post.root) this.dropRoot(post.root);
    const kit = this.postKit ||= (() => {
      const outline = new THREE.Shape();
      outline.moveTo(0.05, -0.11); outline.lineTo(1.0, -0.11); outline.lineTo(1.22, 0); outline.lineTo(1.0, 0.11); outline.lineTo(0.05, 0.11); outline.closePath();
      return { wood: this.signWood ||= new THREE.MeshStandardMaterial({ color: 0x5f523d, roughness: 1 }),
        paint: new THREE.MeshStandardMaterial({ color: 0xded0ab, roughness: 1 }),
        pole: new THREE.BoxGeometry(0.09, 1.95, 0.09), cap: new THREE.ConeGeometry(0.08, 0.1, 4),
        plank: new THREE.ExtrudeGeometry(outline, { depth: 0.07, bevelEnabled: false }), face: new THREE.PlaneGeometry(0.92, 0.2) };
    })();
    const labels = this.armLabels ||= new Map();
    const root = new THREE.Group(); root.position.set(post.x, this.groundAt(post.x, post.z), post.z);
    const pole = new THREE.Mesh(kit.pole, kit.wood); pole.position.y = 0.975;
    const cap = new THREE.Mesh(kit.cap, kit.wood); cap.position.y = 2.0;
    root.add(pole, cap);
    post.arms.forEach((arm, i) => {
      const group = new THREE.Group(); group.position.y = 1.72 - i * 0.28;
      group.rotation.y = Math.atan2(-(arm.toward.z - post.z), arm.toward.x - post.x);
      const plank = new THREE.Mesh(kit.plank, kit.paint); plank.position.z = -0.035;
      let material = labels.get(arm.destination);
      if (!material) { material = this.label(arm.destination); material.side = THREE.FrontSide; labels.set(arm.destination, material); }
      // Both faces sit just outside the plank, so the name reads from either side of the road.
      const face = new THREE.Mesh(kit.face, material); face.position.set(0.56, 0, 0.04);
      const back = new THREE.Mesh(kit.face, material); back.position.set(0.56, 0, -0.04); back.rotation.y = Math.PI;
      group.add(plank, face, back); root.add(group);
    });
    this.scene.add(root); this.roots.push(root);
    post.root = root;
    // The first arm stands for the post where only one name is wanted.
    post.destination = post.arms[0].destination; post.toward = post.arms[0].toward;
    return post;
  }
  dropRoot(root) { this.scene.remove(root); this.roots = this.roots.filter(item => item !== root); }
  /** A name board beside each road into a village, set a little off the road. */
  createNameSigns(spots = this.nameSignSpots) {
    const wood = this.signWood ||= new THREE.MeshStandardMaterial({ color: 0x5f523d, roughness: 1 });
    for (const spot of spots) {
      if (spot.root) continue;
      const dx = spot.toward.x - spot.x, dz = spot.toward.z - spot.z, length = Math.hypot(dx, dz) || 1;
      const ux = dx / length, uz = dz / length;
      const at = [2.6, -2.6, 3.4, -3.4].map(side => ({ x: spot.x - uz * side + ux * 4, z: spot.z + ux * side + uz * 4 }))
        .find(point => this.safePoint(point));
      if (!at) continue;
      spot.sign = at;
      const root = new THREE.Group(); root.position.set(at.x, this.groundAt(at.x, at.z), at.z);
      // Face along the road so a courier walking in reads it head on.
      root.rotation.y = Math.atan2(ux, uz);
      for (const x of [-0.82, 0.82]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.7, 0.09), wood); leg.position.set(x, 0.85, 0); root.add(leg); }
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.07), wood); plank.position.y = 1.45;
      const material = this.label(this.controller.placeName(spot.place).toUpperCase(), 512, 112); material.side = THREE.FrontSide;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.36), material); face.position.set(0, 1.45, 0.04);
      const back = new THREE.Mesh(face.geometry, material); back.position.set(0, 1.45, -0.04); back.rotation.y = Math.PI;
      root.add(plank, face, back); this.scene.add(root); this.roots.push(root); spot.root = root;
    }
  }
  /**
   * Sign the roads at a place beyond the tutorial villages: to its three
   * nearest neighbours and back, with name boards on the way in. Within the
   * trail graph around the start; beyond it residents give a bearing instead.
   */
  signRoadsFor(key) {
    if ((this.signedPlaces ||= new Map()).has(key)) return this.signedPlaces.get(key);
    const graph = this.getNavGraph?.(), catalog = this.getSettlementCatalog?.(), here = this.controller.place(key);
    const nodeOf = place => { const record = catalog?.get(place.id); return record && (graph.nodes.has(record.key) ? record.key : record.stationNodeKey); };
    const routes = [];
    this.signedPlaces.set(key, routes);
    if (!graph || !here) return routes;
    const from = { ...here, nodeKey: nodeOf(here) };
    if (!from.nodeKey || !graph.nodes.has(from.nodeKey)) return routes;
    const tutorial = this.controller.story.bindings.places;
    // The three nearest places with a road worth signing; one cut off by water
    // is still named, so a resident can say how to get there instead.
    // The lighthouse's own road is the one from the post town, so that comes first.
    const first = key === this.lighthouse?.key ? tutorial.A?.id : null;
    const neighbours = [...catalog.values()].filter(record => record.id !== here.id && record.kind !== 'lighthouse' && distance(record, here) < 9000)
      .sort((a, b) => (b.id === first) - (a.id === first) || distance(a, here) - distance(b, here)).slice(0, 6);
    const paths = [], spots = [];
    let signed = 0;
    for (const record of neighbours) {
      if (signed >= 3) break;
      const toKey = Object.keys(tutorial).find(item => tutorial[item].id === record.id) || record.id;
      const there = this.controller.place(toKey) || this.placeFor(record.id);
      const to = { ...there, nodeKey: tutorial[toKey]?.nodeKey || nodeOf(there) };
      if (!to.nodeKey) continue;
      let out = null, back = null;
      try { out = this.planRoute(graph, key, from, toKey, to, this.plans[key]); back = this.planRoute(graph, toKey, to, key, from, this.plans[toKey] || record.plan); }
      catch (error) { console.warn('[courier roads]', key, toKey, error.message); }
      if (out) routes.push(out.entry);
      if (out?.path) {
        signed++; paths.push(out.path);
        if (!this.nameSignSpots.some(spot => spot.place === key && distance(spot, out.sign) < 25)) { this.nameSignSpots.push(out.sign); spots.push(out.sign); }
      }
      if (back?.path) paths.push(back.path);
      // Residents at the other end can now send the courier this way too.
      if (back?.entry && key === this.lighthouse?.key) {
        const inbound = (this.inboundRoutes ||= new Map()).get(toKey) || [];
        if (!inbound.some(entry => entry.place === key)) this.inboundRoutes.set(toKey, [...inbound, back.entry]);
      }
    }
    this.routePaths.push(...paths);
    this.createTrailSigns(paths, { owner: key });
    this.createNameSigns(spots);
    for (const spot of spots) if (spot.root) spot.owner = key;
    return routes;
  }
  /** Take down a far place's posts and name boards, keeping only the roads near where the courier is. */
  unsignRoads(key) {
    const drop = root => this.dropRoot(root);
    // A shared post loses only this place's arms; a post with none left comes down.
    for (const post of this.fingerposts.filter(item => item.arms.some(arm => arm.owner === key))) {
      post.arms = post.arms.filter(arm => arm.owner !== key);
      // A post left pointing only at the lighthouse names no road: it comes down too.
      if (!post.arms.some(arm => !arm.beam)) post.arms = [];
      if (post.arms.length) this.buildPost(post); else drop(post.root);
    }
    this.fingerposts = this.fingerposts.filter(item => item.arms.length);
    for (const spot of this.nameSignSpots.filter(item => item.owner === key)) drop(spot.root);
    this.nameSignSpots = this.nameSignSpots.filter(item => item.owner !== key);
    this.routePaths = this.routePaths.filter(path => path.from !== key && path.to !== key || Object.keys(this.controller.story.bindings.places).includes(path.from) && Object.keys(this.controller.story.bindings.places).includes(path.to));
    this.signedPlaces?.delete(key);
    for (const [place, entries] of this.inboundRoutes || []) this.inboundRoutes.set(place, entries.filter(entry => entry.place !== key));
  }
  nearbyFingerpost(player = this.controls.rig.position) {
    let best = null;
    for (const post of this.fingerposts) {
      const d = distance(player, post);
      if (d <= 3.2 && (!best || d < best.d)) best = { post, d };
    }
    return best?.post || null;
  }
  /** Something the courier can stand beside and find on a map: they know where that is. */
  landmarkNear(player = this.controls.rig.position) {
    const story = this.controller.story;
    if (!story) return null;
    const candidates = [];
    for (const key of new Set([...Object.keys(story.bindings.places), ...this.noticeBoards.keys()])) {
      const place = this.controller.place(key);
      if (!place) continue;
      const board = this.sourcePositions.get('board:' + key);
      if (board) candidates.push({ x: board.x, z: board.z, reach: 6, kind: 'post', name: 'the Post & Errands board in ' + place.name });
      const well = this.plans?.[key]?.props?.find(prop => prop.kind === 'well');
      if (well) candidates.push({ x: well.x, z: well.z, reach: 6, kind: 'well', name: 'the well in ' + place.name });
    }
    for (const spot of this.stationSpots) candidates.push({ ...spot, reach: 26, kind: 'station' });
    for (const spot of this.nameSignSpots) if (spot.sign) candidates.push({ x: spot.sign.x, z: spot.sign.z, reach: 6, kind: 'post', name: 'the ' + this.controller.placeName(spot.place) + ' name board' });
    for (const items of this.wayside?.values() || []) for (const item of items) candidates.push({ x: item.x, z: item.z, reach: 4, kind: item.kind, name: 'the ' + item.name.charAt(0).toLowerCase() + item.name.slice(1) });
    for (const post of this.fingerposts) candidates.push({ x: post.x, z: post.z, reach: 4, kind: 'post',
      name: 'the ' + post.arms.map(arm => arm.destination).join(' and ') + ' road post' });
    let best = null;
    for (const item of candidates) {
      const d = distance(player, item);
      if (d <= item.reach && (!best || d < best.d)) best = { item, d };
    }
    return best ? { x: best.item.x, z: best.item.z, kind: best.item.kind, name: best.item.name } : null;
  }
  /** Passing a name board, reading a village board or stepping onto its platform tells the courier where they are. */
  checkArrival(player) {
    const map = this.ui?.courierMap();
    if (!map) return;
    const spots = [
      ...this.nameSignSpots.filter(spot => spot.sign).map(spot => ({ place: spot.place, x: spot.sign.x, z: spot.sign.z, reach: 9 })),
      ...this.stationSpots.map(spot => ({ ...spot, reach: 28 })),
      ...[...this.noticeBoards.keys()].flatMap(key => {
        const board = this.sourcePositions.get('board:' + key);
        return board ? [{ place: key, x: board.x, z: board.z, reach: 7 }] : [];
      }),
    ];
    const reached = spots.find(spot => spot.place !== map.place && distance(player, spot) <= spot.reach);
    if (reached) this.ui.arrive(reached.place);
  }
  contextPrompt(playable) {
    if (!playable || this.ui?.isOpen || this.renderer.xr.isPresenting) return '';
    const shown = el => el && el.style.display !== 'none' && el.innerHTML ? el.innerHTML : '';
    if (this.rail.riding) return shown(this.rail.promptEl);
    const talk = shown(this.population.promptEl);
    // In your own post office a passer-by must not hide what the wall in front of you is: offer both.
    const office = this.nearOfficePart();
    if (office) return '<b>E</b> ' + OFFICE_PROMPTS[office] + (talk ? ' · ' + talk : '');
    if (talk) return talk;
    if (this.canLightLamp()) return this.lampHold ? 'Holding the match to the wick…' : '<b>Hold E</b> to light the lamp';
    const boxed = this.boxableJob();
    if (boxed) return '<b>E</b> leave ' + boxed.title + ' in the box';
    if (this.atKeeperLog()) return '<b>E</b> read the keeper’s log';
    if (this.atGalleryRail()) return '<b>E</b> look out from the gallery';
    if (this.atKeeperDoor()) return '<b>E</b> read the note on the door';
    const board = this.nearbyBoards()[0], hint = this.boxHint();
    if (board) return '<b>E</b> · Read notices' + (hint ? ' · ' + hint : '');
    if (this.nearbySources().length) return '<b>E</b> read the public accounts';
    if (this.nearDropped()) return '<b>E</b> pick up the letter';
    if (this.nearDead()) return '<b>E</b> pick up the old letter';
    const wayside = this.nearbyWayside();
    if (wayside) return '<b>E</b> read the ' + wayside.kind;
    const post = this.nearbyFingerpost();
    if (post) return '<b>E</b> read the road post';
    // Riding is otherwise only explained in the book's guide, so a calm horse
    // within reach says how to get on, and a standing mount how to get off.
    const ride = this.horsePrompt();
    if (ride) return ride;
    return shown(this.rail.promptEl);
  }
  horsePrompt() {
    try {
      return mountPrompt({ mount: this.horseRiding?.mount || null,
        agents: this.horseRiding?.riding ? [] : this.animals?.liveAgents?.() || [], position: this.controls.rig.position });
    } catch { return ''; }
  }
  updatePrompt(playable) {
    if (!this.promptEl) return;
    const text = this.contextPrompt(playable);
    if (text === this.promptText) return;
    this.promptText = text; this.promptEl.innerHTML = text; this.promptEl.style.display = text ? 'block' : 'none';
  }
  /** Geography for the courier's own map. The map page decides what has been uncovered. */
  mapData({ include = [] } = {}) {
    const story = this.controller.story;
    if (!story) return null;
    const map = this.notebook?.book?.map;
    const keys = [...new Set([...Object.keys(story.bindings.places), ...(map?.arrived || []), ...this.noticeBoards.keys(), ...include])]
      .filter(key => this.controller.place(key));
    if (!this.railLine) {
      this.railLine = [];
      const route = this.rail?.route;
      try {
        for (let d = 0; route && d <= route.length; d += 60) {
          const sample = route.sampleAtDistance(d, {});
          if (Number.isFinite(sample?.x) && Number.isFinite(sample?.z)) this.railLine.push({ x: sample.x, z: sample.z });
        }
      } catch { this.railLine = []; }
    }
    const rig = this.controls.rig.position;
    return {
      player: { x: rig.x, z: rig.z },
      rail: this.railLine,
      roads: (this.routePaths || []).map(path => path.points.map(point => ({ x: point.x, z: point.z }))),
      places: keys.map(key => [key, this.controller.place(key)]).map(([key, place]) => {
        const plan = this.plans?.[key], board = this.sourcePositions.get('board:' + key), well = plan?.props?.find(prop => prop.kind === 'well');
        return { key, name: place.name, x: place.x, z: place.z, station: !!place.stationId,
          board: board ? { x: board.x, z: board.z } : null, well: well ? { x: well.x, z: well.z } : null,
          // Boards face north, so a reader standing at one faces south.
          boardFacing: Math.PI,
          buildings: (plan?.buildings || []).map(b => ({ id: b.id, x: b.x, z: b.z, width: b.width, depth: b.depth, yaw: b.yaw })) };
      }),
    };
  }
  nearbySources() {
    if (!this.controller.story) return [];
    const player = this.controls.rig.position;
    return this.controller.sources().filter(s => distance(player, this.controller.getSourcePosition(s.sourceId) || { x: Infinity, z: Infinity }) <= 5);
  }
  update(dt, ready) {
    if (!this.prepared) return;
    const player = this.controls.rig.position;
    const playable = !!ready && !!this.isPlaying();
    this.ui?.renderReminder();
    if (playable) { this.ui?.explore(player.x, player.z); this.checkArrival(player); this.watchSettlements(player, dt); }
    this.updateLamp(player);
    this.updateLampHold(dt);
    this.updateChoice();
    this.ui?.renderHud(); this.updatePrompt(playable);
    const vrButton = document.getElementById('VRButton');
    if (vrButton && /NOT SUPPORTED/i.test(vrButton.textContent)) vrButton.style.visibility = playable || this.ui?.isOpen ? 'hidden' : '';
    if (playable && !this.welcomeOpened && this.firstWelcomePending
      && this.controller.story?.onboarding?.seen === false && !this.ui?.isOpen) {
      this.welcomeOpened = true; this.firstWelcomePending = false;
      this.beginWelcome();
    }
    this.updateWelcome();
    // The person said goodbye and the conversation has closed: so does its panel.
    if (this.ui?.isOpen && this.ui.view === 'conversation' && !this.population.dialogueOpen && this.population.partingTimer) {
      this.population.partingTimer = null; this.ui.close();
    }
    // Taken from the book instead of by saying so: the welcome is over all the same.
    const welcome = this.controller.welcome;
    if (welcome && this.controller.story?.jobs['village-note']?.state === 'active' && !this.controller.pendingOffers.has(welcome.npcId)) {
      this.controller.endWelcome('easy');
      if (this.getVoiceNpcId?.() === welcome.npcId) this.voice?.say(WELCOME_PARTING.accepted, { end: true });
      else if (this.population.dialogueOpen && this.population.conversationNpcId === welcome.npcId) {
        this.ui?.authoredLine(WELCOME_PARTING.accepted); this.population.closeDialogueSoon(welcome.npcId, WELCOME_PARTING.accepted);
      }
    }
    for (const root of this.roots) root.visible = ready && distance(root.position, player) < (root.userData.viewDistance || 260);
    this.animateBoards(this.getNight?.() || 0);
    if (this.loanHorse && this.horseRiding.mount !== this.loanHorse) {
      this.loanHorse.state = 'idle'; this.loanHorse.stateTimer = Infinity;
    }
    if (this.loanHorse) this.controller.story.mount = { x: this.loanHorse.mesh.position.x, z: this.loanHorse.mesh.position.z, heading: this.loanHorse.heading };
    const mode = this.rail.riding ? 'train' : this.horseRiding.riding ? 'horse' : 'foot';
    const heavy = mode === 'foot' ? this.controller.carryingHeavy() : null;
    this.controls.carrySprintSpeed = heavy ? WALK_SPEED * 1.15 : null;
    const sprinting = this.controls.keys.has('ShiftLeft') || this.controls.keys.has('ShiftRight') || this.controls.xrActions.sprintHeld || this.controls.xrActions.run;
    if (heavy && sprinting && playable && !this.heavyTold) {
      this.heavyTold = true;
      this.ui?.notify(heavy.title + ' is too heavy to run with. The loan horse would carry it at a gallop.');
    }
    if (!heavy) this.heavyTold = false;
    const airborne = !this.controls.grounded;
    this.controller.recordTravel(dt, { position: player, mode,
      sprint: this.controls.keys.has('ShiftLeft') || this.controls.keys.has('ShiftRight') || this.controls.xrActions.sprintHeld || this.controls.xrActions.run,
      jumped: mode === 'foot' && airborne && !this.jumpAirborne && this.controls.verticalVelocity > 0,
      active: ready && (this.isPlaying() || this.ui.isOpen) && (mode === 'train' || !this.ui.isOpen) });
    this.jumpAirborne = airborne;
    if (mode !== 'foot' && this.controller.story.resume) this.controller.story.resume = this.startPoint;
    if (this.controller.story.jobs['platform-cup'].state === 'delivered' && !this.cup) {
      this.cup = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.2, 16), new THREE.MeshStandardMaterial({ color: this.controller.story.jobs['platform-cup'].condition === 'chipped' ? 0xaca183 : 0xe4dac2, roughness: 0.7 }));
      this.cup.position.set(0.55, 1.36, 0); this.cupRoot.add(this.cup);
    }
    if (this.controller.story.works.personal && !this.workProp) {
      this.workProp = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.035, 0.24), new THREE.MeshStandardMaterial({ color: 0x6a7d64, roughness: 1 }));
      this.workProp.position.set(-0.45, 1.3, 0); this.cupRoot.add(this.workProp);
    }
    if (ready && this.renderer.xr.isPresenting && !this.ui.isOpen
      && this.population.activeNpc && this.population.activeNpc.distance <= 4.5
      && this.controls.xrActions.interactPressed && !this.rail.riding) {
      this.population.talk(); this.population.setPointerReleased();
    }
    if (this.ui.isOpen) this.population.dialogueEl.style.display = 'none';
  }
  /** Who the courier is talking to now: the chat panel, or a live voice conversation. */
  conversationNpcId() {
    if (this.population.dialogueOpen) return this.population.conversationNpcId || null;
    return this.getVoiceNpcId?.() || null;
  }
  /**
   * The one question on screen in a conversation. A parcel for this person is
   * offered for handing over only after a little while (14 s), so there is time
   * to say hello and hand it over in words; a job they hold out is asked at once.
   */
  updateChoice() {
    const npcId = this.conversationNpcId(), story = this.controller.story;
    if (!npcId || !story) {
      if (this.conversation) this.controller.pendingOffers.delete(this.conversation.npcId);
      this.conversation = null; return this.showChoice(null);
    }
    if (this.conversation?.npcId !== npcId) {
      if (this.conversation) this.controller.pendingOffers.delete(this.conversation.npcId);
      this.conversation = { npcId, at: performance.now(), dismissed: new Set() };
    }
    const c = this.controller, pending = c.pendingOffers.get(npcId);
    let choice = null;
    if (pending) {
      const def = c.jobDef(pending.jobId), recipient = def && c.npc(def.recipient), place = def && c.placeName(c.placeOf(def.recipient));
      if (def) choice = { kind: 'offer', jobId: def.id, text: `Take ${def.title} to ${recipient?.name || 'the recipient'}${place ? ' in ' + place : ''}?` };
    } else {
      const def = c.jobs().find(job => c.npc(job.recipient)?.id === npcId && story.jobs[job.id]?.state === 'active');
      if (def && performance.now() - this.conversation.at >= 14000 && !this.conversation.dismissed.has(def.id))
        choice = { kind: 'deliver', jobId: def.id, text: `Deliver ${def.title} to ${c.npc(def.recipient)?.name || 'them'}?` };
    }
    this.showChoice(choice);
  }
  showChoice(choice) {
    const key = choice ? choice.kind + ':' + choice.jobId : '';
    if (key === (this.choice ? this.choice.kind + ':' + this.choice.jobId : '')) return;
    this.choice = choice;
    if (!this.choiceEl) {
      this.choiceEl = document.createElement('div'); this.choiceEl.id = 'courier-choice'; this.choiceEl.setAttribute('role', 'status');
      this.choiceEl.style.cssText = 'display:none;position:fixed;left:50%;top:96px;transform:translateX(-50%);z-index:44;padding:10px 18px;border-radius:999px;'
        + 'background:#203e32f2;color:#f5efdd;border:1px solid #e5d6aa66;box-shadow:0 6px 24px #0007;font:15px/1.4 Georgia,serif;white-space:nowrap;pointer-events:none';
      document.body.append(this.choiceEl);
    }
    if (!choice) { this.choiceEl.style.display = 'none'; return; }
    this.choiceEl.replaceChildren(document.createTextNode(choice.text + ' '), Object.assign(document.createElement('b'), { textContent: '[Y]' }),
      document.createTextNode(' / '), Object.assign(document.createElement('b'), { textContent: '[N]' }));
    this.choiceEl.style.display = this.renderer.xr.isPresenting ? 'none' : 'block';
  }
  /** Y or N on the prompt: the same as saying it. */
  answerChoice(yes) {
    const choice = this.choice, npcId = this.conversation?.npcId;
    if (!choice || !npcId) return;
    let response = null;
    if (choice.kind === 'deliver') {
      if (!yes) { this.conversation.dismissed.add(choice.jobId); return this.showChoice(null); }
      response = courierDeliver(this.controller, npcId, choice.jobId);
    } else response = finishWelcome(this.controller, npcId, courierAnswerOffer(this.controller, npcId, yes));
    this.showChoice(null);
    const text = response?.reply?.text;
    // In a voice conversation the answer is spoken; in the chat box it is written.
    const spoken = text && this.getVoiceNpcId?.() === npcId && this.voice?.say(text, { end: !!response?.endConversation });
    if (text && !spoken) { if (this.population.dialogueOpen && this.population.chatHistory) this.ui?.authoredLine(text); else this.ui?.notify(text); }
    if (response?.result?.briefing) this.ui?.briefed(response.result, npcId);
    if (response?.endConversation && this.population.dialogueOpen) this.population.closeDialogueSoon(npcId, text);
    this.updateChoice();
  }
  /** Once a second: which settlement is the courier in, and has the story moved since it last looked? */
  watchSettlements(player, dt) {
    this.settlementTimer = (this.settlementTimer || 0) - dt;
    if (this.settlementTimer > 0) return;
    this.settlementTimer = 1;
    try {
      this.postClock();
      this.checkDoorsteps(player);
      this.syncWayside(); this.syncDropped(); this.syncDead();
      const key = this.settlementAt(player);
      if (key) { this.visitSettlement(key); this.maybeDropLetter(key); this.maybeDeadLetter(key); }
      if (key === 'A') this.maybeGrantOffice();
      this.syncOffice();
    } catch (error) { console.warn('[courier director]', error); }
  }
  /** Shrines, milestones and cairns beside the signed roads: one set for each pair of places, kept while the road is. */
  syncWayside() {
    const story = this.controller.story;
    if (!story?.plot) return;
    const kept = this.wayside ||= new Map(), live = new Set();
    for (const path of this.routePaths || []) {
      if (!path.from || !path.to || !path.points?.length) continue;
      const key = [path.from, path.to].sort().join('~');
      live.add(key);
      if (kept.has(key)) continue;
      let items = [];
      try {
        const from = this.controller.placeName(path.from) || 'the village', to = this.controller.placeName(path.to) || path.destination;
        items = waysideFor({ seed: story.plot.seed, key, line: path.points, fromName: from, toName: to,
          groundAt: (x, z) => this.groundAt(x, z), isDry: point => this.safePoint(point) });
      } catch (error) { console.warn('[courier wayside]', key, error.message); }
      kept.set(key, items.map(item => ({ ...item, root: this.buildWayside(item) })));
    }
    for (const [key, items] of kept) if (!live.has(key)) { for (const item of items) if (item.root) this.dropRoot(item.root); kept.delete(key); }
  }
  buildWayside(item) {
    const kit = this.waysideKit ||= {
      stone: new THREE.MeshStandardMaterial({ color: 0x8a877c, roughness: 1 }), dark: new THREE.MeshStandardMaterial({ color: 0x6b675d, roughness: 1 }),
      wood: this.signWood ||= new THREE.MeshStandardMaterial({ color: 0x5f523d, roughness: 1 }),
      paint: new THREE.MeshStandardMaterial({ color: 0x7c3b2a, roughness: 0.9 }),
      post: new THREE.BoxGeometry(0.12, 1.3, 0.12), box: new THREE.BoxGeometry(0.5, 0.48, 0.36), roof: new THREE.ConeGeometry(0.46, 0.3, 4),
      mile: new THREE.BoxGeometry(0.46, 0.72, 0.24), mileTop: new THREE.CylinderGeometry(0.23, 0.23, 0.24, 14, 1, false, 0, Math.PI),
      rock: new THREE.DodecahedronGeometry(0.42, 0),
    };
    const root = new THREE.Group();
    root.position.set(item.x, this.groundAt(item.x, item.z), item.z);
    root.rotation.y = item.face || 0;
    if (item.kind === 'shrine') {
      const post = new THREE.Mesh(kit.post, kit.wood); post.position.y = 0.65;
      const box = new THREE.Mesh(kit.box, kit.paint); box.position.y = 1.5;
      const roof = new THREE.Mesh(kit.roof, kit.wood); roof.position.y = 1.89; roof.rotation.y = Math.PI / 4;
      root.add(post, box, roof);
    } else if (item.kind === 'milestone') {
      const body = new THREE.Mesh(kit.mile, kit.stone); body.position.y = 0.36;
      const top = new THREE.Mesh(kit.mileTop, kit.stone); top.rotation.set(Math.PI / 2, 0, 0); top.position.y = 0.72;
      root.add(body, top);
    } else {
      // A cairn: stones piled into a rough cone, taller than a walker so it stands out on the skyline.
      const rings = [[0, 0.42, 6, 1], [0.62, 0.3, 4, 0.85], [1.12, 0.16, 3, 0.7], [1.55, 0, 1, 0.6]];
      rings.forEach(([y, radius, count, scale], ring) => {
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + ring;
          const rock = new THREE.Mesh(kit.rock, i % 2 ? kit.stone : kit.dark);
          rock.position.set(Math.cos(angle) * radius, y + 0.3 * scale, Math.sin(angle) * radius);
          rock.scale.setScalar(scale); rock.rotation.set(angle, angle * 2, ring);
          root.add(rock);
        }
      });
    }
    this.scene.add(root); this.roots.push(root);
    return root;
  }
  nearbyWayside(player = this.controls.rig.position) {
    let best = null;
    for (const items of this.wayside?.values() || []) for (const item of items) {
      const d = Math.hypot(player.x - item.x, player.z - item.z), reach = item.kind === 'cairn' ? 4 : 3;
      if (d <= reach && (!best || d < best.d)) best = { item, d };
    }
    return best?.item || null;
  }
  /** Read what stands beside the road; from a cairn, also what can be seen and heard from the top. */
  readWayside(item) {
    let view = '';
    if (item.kind === 'cairn') {
      const places = [];
      try {
        for (const site of settlementsAround(this.world, item.x, item.z, this.world.seed, 2700, [])) {
          const known = this.controller.place(site.id) || Object.values(this.controller.story.bindings.places).find(place => place.id === site.id);
          let name = known?.name, bell = false;
          try { name ||= settlementOrigin(this.world, site)?.name; } catch { /* unnamed */ }
          try { bell = cachedSettlementPlan(this.world, site).buildings.some(building => building.program === 'church'); } catch { /* no plan */ }
          if (name) places.push({ name, x: site.x, z: site.z, bell });
        }
      } catch (error) { console.warn('[courier cairn]', error.message); }
      view = 'A worn plate set in the top stone names what can be seen from here. ' + sightedText(sightedFrom(item, places, (x, z) => this.groundAt(x, z)));
    }
    return this.ui?.readWayside({ ...item, label: item.kind === 'milestone' ? 'Milestone' : item.kind === 'cairn' ? 'Cairn' : 'Shrine' }, view);
  }
  /**
   * Now and then a letter lies on a road out of here, dropped by someone
   * walking it. Its clues lead to whoever it was meant for.
   */
  maybeDropLetter(key) {
    const story = this.controller.story, plot = story?.plot;
    if (!plot || plot.dropped || !this.routePaths?.length || this.controller.deliveredCount() < 1) return null;
    const day = plot.postDay || 0;
    if (Number.isFinite(plot.droppedDay) && day - plot.droppedDay < 2) return null;
    const roads = this.routePaths.filter(path => path.from === key && path.points?.length >= 4);
    if (!roads.length) return null;
    const pick = (list, ...parts) => list[storyHash(plot.seed, ...parts) % list.length];
    const road = pick(roads, 'drop-road', day, key);
    const senders = this.adultsOf(road.from).filter(person => person.home), owners = this.adultsOf(road.to).filter(person => person.home);
    if (!senders.length || !owners.length) return null;
    const point = road.points[Math.floor(road.points.length * (0.35 + (storyHash(plot.seed, 'drop-at', day) % 30) / 100))];
    const next = road.points[road.points.indexOf(point) + 1] || road.toPlace;
    const dx = next.x - point.x, dz = next.z - point.z, len = Math.hypot(dx, dz) || 1;
    const spot = { x: point.x - (dz / len) * 1.3 + (dx / len) * 6, z: point.z + (dx / len) * 1.3 + (dz / len) * 6 };
    const player = this.controls.rig.position;
    if (Math.hypot(player.x - spot.x, player.z - spot.z) < 150 || !this.safePoint(spot)) return null;
    const owner = pick(owners, 'drop-owner', day), sender = pick(senders, 'drop-sender', day);
    const plan = this.plans?.[road.to] || this.plans?.[this.controller.place(road.to)?.id];
    const well = plan?.props?.find(prop => prop.kind === 'well') || plan?.site || this.controller.place(road.to);
    return this.controller.dropLetter({ ...spot, sender, recipient: owner, senderKey: road.from, recipientKey: road.to, day,
      homeCompass: courierCompass(owner.home.x - well.x, owner.home.z - well.z) });
  }
  /**
   * Now and then, out of a place the courier has reached, a letter that never
   * arrived lies at an old site: a cave mouth, a ruined tower, standing stones
   * or a cairn. Someone here mentions it, and it goes on the map.
   */
  maybeDeadLetter(key) {
    const c = this.controller, story = c.story, plot = story?.plot, here = c.place(key);
    if (!plot || plot.dead || !here || !Number.isFinite(here.x) || c.deliveredCount() < 2) return null;
    const day = plot.postDay || 0;
    if (Number.isFinite(plot.deadDay) && day - plot.deadDay < 3) return null;
    if (Object.values(plot.jobs).some(def => def.dead && story.jobs[def.id]?.state === 'active')) return null;
    const roads = (this.routePaths || []).filter(path => path.from === key && path.to !== key);
    if (!roads.length) return null;
    const pick = (list, ...parts) => list[storyHash(plot.seed, ...parts) % list.length];
    const road = pick(roads, 'dead-road', day, key);
    const locals = this.adultsOf(key).filter(person => person.home), owners = this.adultsOf(road.to).filter(person => person.home);
    if (locals.length < 2 || !owners.length) return null;
    const sites = [];
    try {
      for (const lm of landmarksAround(this.world, here.x, here.z, this.world.seed, 1900, [])) {
        if (DEAD_SITES[lm.type]) sites.push({ kind: lm.type, x: lm.x, z: lm.z, halo: lm.halo || 12, yaw: lm.yaw || 0 });
      }
      for (const cave of caveAnchorsAround(this.world, here.x, here.z, this.world.seed, 1900, [])) {
        if (Number.isFinite(cave.x) && Number.isFinite(cave.z)) sites.push({ kind: 'cave', x: cave.x, z: cave.z, halo: 4, yaw: 0 });
      }
    } catch (error) { console.warn('[courier dead letter]', error.message); return null; }
    const site = chooseDeadSite({ seed: plot.seed, day, key, from: here, sites });
    if (!site) return null;
    // Where it lies: in the middle of a ring, otherwise just off the stones or the mouth, on ground it will stay on.
    let spot = null;
    for (let i = 0; i < 8 && !spot; i++) {
      const angle = site.yaw + i * Math.PI / 4, reach = site.kind === 'ring' ? (i ? 3 : 0) : site.halo * 0.6 + 2;
      const at = { x: site.x + Math.cos(angle) * reach, z: site.z + Math.sin(angle) * reach };
      if (this.safePoint(at) || this.dryPoint(at)) spot = at;
    }
    const player = this.controls.rig.position;
    if (!spot || Math.hypot(player.x - spot.x, player.z - spot.z) < 120) return null;
    const owner = pick(owners, 'dead-owner', day), sender = pick(locals, 'dead-sender', day);
    const teller = locals.find(person => person.id !== sender.id) || null;
    const plan = this.plans?.[road.to] || this.plans?.[c.place(road.to)?.id];
    const well = plan?.props?.find(prop => prop.kind === 'well') || plan?.site || c.place(road.to);
    const rumour = deadRumour({ teller: teller?.name, site: site.kind, placeName: c.placeName(key),
      compass: courierCompass(site.x - here.x, site.z - here.z), walk: courierWalkTime(Math.hypot(site.x - here.x, site.z - here.z)) });
    const dead = c.placeDeadLetter({ ...spot, site: site.kind, sender, recipient: owner, senderKey: key, recipientKey: road.to, day, heardAt: key, rumour,
      homeCompass: courierCompass(owner.home.x - well.x, owner.home.z - well.z) });
    if (!dead) return null;
    const map = this.ui?.courierMap();
    if (map && revealCourierMap(map, site.x, site.z, 60)) this.ui.dirty = true;
    const book = this.notebook?.book;
    if (book) collectNotebookPage(book, { id: 'dead:' + dead.id, title: 'An old satchel', author: 'Your own notes', text: rumour });
    this.notebook?.save?.();
    this.ui?.notify(rumour + '\nThe place is marked on your map.');
    return dead;
  }
  /** Back in the post town with enough delivered: the dispatcher gives the courier the old sorting room. */
  maybeGrantOffice() {
    const result = this.controller.grantOffice();
    if (result?.ok && result.message) this.ui?.notify(result.message);
    return result;
  }
  /**
   * Where the post office stands: on open, level ground in a ring round the
   * board, clear of buildings and roads, its open front to the board. Found
   * once and kept for the session.
   */
  officeSite() {
    if (this.officeSpot !== undefined) return this.officeSpot;
    const desk = this.postDeskPosition;
    if (!desk) return null;
    const roads = (this.routePaths || []).flatMap(path => path.points || []);
    const clear = point => this.safePoint(point) && !roads.some(road => Math.hypot(road.x - point.x, road.z - point.z) < 3.5);
    this.officeSpot = null;
    for (const spot of officeCandidates(desk)) {
      const feet = officeFootprint(spot, spot.yaw);
      if (!feet.every(clear)) continue;
      const heights = feet.map(point => this.groundAt(point.x, point.z));
      if (Math.max(...heights) - Math.min(...heights) > 0.9) continue;
      this.officeSpot = { ...spot, y: Math.max(...heights.slice(0, 8)) };
      break;
    }
    return this.officeSpot;
  }
  /** The room, built once it is the courier's, and its pigeonholes, shelf and map redrawn as the round grows. */
  syncOffice() {
    const story = this.controller.story;
    if (!story?.office?.granted) return;
    const spot = this.officeSite();
    if (!spot) { if (!this.officeMissed) { this.officeMissed = true; console.warn('[courier office] no open ground by the board'); } return; }
    if (!this.officeRoot) this.buildOffice(spot);
    const signature = JSON.stringify([officeHoles(story), officeKeepsakes(story).map(item => item.id), officeRoutes(story), (this.notebook?.book?.map?.seen || []).length]);
    if (signature === this.officeSignature) return;
    this.officeSignature = signature;
    this.paintOfficeHoles(); this.paintOfficeMap(); this.fillOfficeShelf();
  }
  buildOffice(spot) {
    const { width: W, depth: D, height: H } = OFFICE_SIZE, root = new THREE.Group();
    root.position.set(spot.x, spot.y, spot.z); root.rotation.y = spot.yaw;
    const wood = new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: 0x5b4330, roughness: 0.9 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x6d4a3a, roughness: 0.95 }), floorMat = new THREE.MeshStandardMaterial({ color: 0x7a6650, roughness: 1 });
    const box = (w, h, d, material, x, y, z) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); mesh.position.set(x, y, z); root.add(mesh); return mesh; };
    box(W + 0.2, 1.2, D + 0.2, floorMat, 0, -0.45, 0);
    box(W, H, 0.12, wood, 0, H / 2, -D / 2);
    box(0.12, H, D, wood, -W / 2, H / 2, 0); box(0.12, H, D, wood, W / 2, H / 2, 0);
    for (const x of [-W / 2, W / 2]) box(0.18, H + 0.1, 0.18, dark, x, H / 2, D / 2);
    box(W + 0.2, 0.2, 0.2, dark, 0, H, D / 2);
    const roof = box(W + 0.6, 0.12, D + 0.9, roofMat, 0, H + 0.28, 0.15); roof.rotation.x = 0.12;
    // The sign over the open front.
    const sign = document.createElement('canvas'); sign.width = 512; sign.height = 96;
    const ctx = sign.getContext('2d');
    ctx.fillStyle = '#2f4a3a'; ctx.fillRect(0, 0, 512, 96); ctx.strokeStyle = '#d8c48c'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, 500, 84);
    ctx.fillStyle = '#efe2b8'; ctx.font = 'bold 48px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('POST OFFICE', 256, 50);
    const signTexture = new THREE.CanvasTexture(sign); signTexture.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.45), new THREE.MeshStandardMaterial({ map: signTexture, roughness: 0.8 }));
    board.position.set(0, H + 0.02, D / 2 + 0.12); root.add(board);
    // Pigeonholes across the back wall, a map on the left wall, a shelf on the right.
    const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { canvas: c, texture: t }; };
    this.officeHolesArt = canvas(1024, 640);
    const holes = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), new THREE.MeshStandardMaterial({ map: this.officeHolesArt.texture, roughness: 0.85 }));
    holes.position.set(0, 1.45, -D / 2 + 0.08); root.add(holes);
    box(3.35, 0.08, 0.3, dark, 0, 0.42, -D / 2 + 0.2);
    this.officeMapArt = canvas(1024, 768);
    const map = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshStandardMaterial({ map: this.officeMapArt.texture, roughness: 0.9 }));
    map.position.set(-W / 2 + 0.08, 1.45, -0.1); map.rotation.y = Math.PI / 2; root.add(map);
    box(0.34, 0.05, 2.6, dark, W / 2 - 0.2, 1.15, -0.1); box(0.34, 0.05, 2.6, dark, W / 2 - 0.2, 1.75, -0.1);
    this.officeShelf = new THREE.Group(); root.add(this.officeShelf);
    this.scene.add(root); this.roots.push(root); this.officeRoot = root;
    // Where each part is read from, standing in front of it.
    // Close enough to each wall that the three reading spots never overlap, so the prompt names the part you face.
    this.officeParts = { holes: officePoint(spot, spot.yaw, 0, -D / 2 + 0.7), map: officePoint(spot, spot.yaw, -W / 2 + 0.7, -0.1), shelf: officePoint(spot, spot.yaw, W / 2 - 0.7, -0.1) };
    try { this.officeCollision = this.structureCollision?.registerFortifiedOutpost({ id: 'courier-office', collisionProxies: officeWalls(spot, spot.yaw, spot.y) }); }
    catch (error) { console.warn('[courier office] walls', error.message); }
  }
  paintOfficeHoles() {
    const art = this.officeHolesArt, ctx = art?.canvas.getContext('2d');
    if (!ctx) return;
    const holes = officeHoles(this.controller.story), cols = 4, rows = 3, cw = 1024 / cols, ch = 640 / rows;
    ctx.fillStyle = '#4a3424'; ctx.fillRect(0, 0, 1024, 640);
    for (let i = 0; i < cols * rows; i++) {
      const x = (i % cols) * cw, y = Math.floor(i / cols) * ch, hole = holes[i];
      ctx.fillStyle = '#21160e'; ctx.fillRect(x + 10, y + 10, cw - 20, ch - 46);
      for (let n = 0; n < (hole?.letters || 0); n++) {
        ctx.fillStyle = n % 2 ? '#e8dcbc' : '#f3ead2'; ctx.save(); ctx.translate(x + cw / 2, y + ch - 50 - n * 14); ctx.rotate((n - 1.5) * 0.06);
        ctx.fillRect(-cw * 0.32, -40, cw * 0.64, 40); ctx.restore();
      }
      ctx.fillStyle = '#d8c48c'; ctx.fillRect(x + 22, y + ch - 34, cw - 44, 26);
      if (hole) { ctx.fillStyle = '#2b1d12'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(hole.name.slice(0, 18), x + cw / 2, y + ch - 21); }
    }
    art.texture.needsUpdate = true;
  }
  paintOfficeMap() {
    const art = this.officeMapArt, ctx = art?.canvas.getContext('2d');
    if (!ctx) return;
    let data = null;
    try { data = this.mapData(); } catch { data = null; }
    const map = this.notebook?.book?.map;
    const projection = data && map ? paintCourierMap(ctx, data, map, 'all', 1024, 768) : null;
    if (!projection) { ctx.fillStyle = '#efe6c8'; ctx.fillRect(0, 0, 1024, 768); art.texture.needsUpdate = true; return; }
    // Every road the post has gone along, inked in red, heavier the more it is used.
    ctx.strokeStyle = 'rgba(150,40,30,.8)'; ctx.lineCap = 'round';
    for (const route of officeRoutes(this.controller.story)) {
      const a = this.controller.place(route.a), b = this.controller.place(route.b);
      if (!Number.isFinite(a?.x) || !Number.isFinite(b?.x)) continue;
      const pa = projection.project(a), pb = projection.project(b);
      ctx.lineWidth = Math.min(10, 2.5 + route.count * 1.2); ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    }
    art.texture.needsUpdate = true;
  }
  /** The keepsakes, small things on two shelves, in the order they were given. */
  fillOfficeShelf() {
    const shelf = this.officeShelf;
    if (!shelf) return;
    for (const child of [...shelf.children]) { shelf.remove(child); child.geometry?.dispose?.(); }
    const kit = this.keepsakeKit ||= {
      paper: new THREE.MeshStandardMaterial({ color: 0xf0e6cc, roughness: 0.9, side: THREE.DoubleSide }), old: new THREE.MeshStandardMaterial({ color: 0xb5965e, roughness: 0.95, side: THREE.DoubleSide }),
      red: new THREE.MeshStandardMaterial({ color: 0xa3261c, roughness: 0.7 }), brass: new THREE.MeshStandardMaterial({ color: 0xc09a3e, roughness: 0.4, metalness: 0.7 }),
      clay: new THREE.MeshStandardMaterial({ color: 0xd9cbb3, roughness: 0.6 }), shell: new THREE.MeshStandardMaterial({ color: 0xe9c9b9, roughness: 0.5 }),
      wood: new THREE.MeshStandardMaterial({ color: 0xd8b07a, roughness: 0.8 }), string: new THREE.MeshStandardMaterial({ color: 0x8c7a5a, roughness: 0.9 }),
    };
    const make = kind => {
      const g = new THREE.Group(), add = (geometry, material, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); g.add(m); };
      if (kind === 'receipt') add(new THREE.BoxGeometry(0.12, 0.005, 0.18), kit.paper, 0, 0.004);
      else if (kind === 'ribbon') add(new THREE.TorusGeometry(0.06, 0.012, 6, 18), kit.red, 0, 0.015, 0, Math.PI / 2);
      else if (kind === 'bundle') { add(new THREE.BoxGeometry(0.16, 0.08, 0.11), kit.paper, 0, 0.04); add(new THREE.BoxGeometry(0.17, 0.085, 0.012), kit.string, 0, 0.04); }
      else if (kind === 'note') add(new THREE.BoxGeometry(0.1, 0.02, 0.08), kit.paper, 0, 0.01);
      else if (kind === 'envelope') add(new THREE.BoxGeometry(0.16, 0.006, 0.11), kit.paper, 0, 0.004, 0, 0, 0.05);
      else if (kind === 'leaf') { const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6), kit.old); leaf.scale.set(1, 0.08, 0.55); leaf.position.y = 0.006; g.add(leaf); }
      else if (kind === 'cup') add(new THREE.CylinderGeometry(0.04, 0.032, 0.07, 14), kit.clay, 0, 0.035);
      else if (kind === 'shell') { const shell = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), kit.shell); shell.scale.set(1, 0.5, 1.2); shell.position.y = 0.022; g.add(shell); }
      else if (kind === 'match') { add(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 6), kit.wood, 0, 0.005, 0, 0, Math.PI / 2); add(new THREE.SphereGeometry(0.008, 6, 4), kit.red, 0.045, 0.005); }
      else if (kind === 'key') { add(new THREE.TorusGeometry(0.02, 0.006, 6, 14), kit.brass, -0.035, 0.006, 0, Math.PI / 2); add(new THREE.CylinderGeometry(0.005, 0.005, 0.07, 6), kit.brass, 0.01, 0.006, 0, 0, Math.PI / 2); }
      return g;
    };
    const { width: W } = OFFICE_SIZE;
    officeKeepsakes(this.controller.story).forEach((item, index) => {
      const g = make(item.kind), row = index < 5 ? 0 : 1, slot = index % 5;
      g.position.set(W / 2 - 0.2, (row ? 1.75 : 1.15) + 0.026, -1.1 + slot * 0.5); g.rotation.y = (index * 1.7) % 1;
      shelf.add(g);
    });
  }
  /** Which part of the post office the courier is standing at, if any. */
  nearOfficePart(player = this.controls.rig.position) {
    if (!this.officeParts || !this.controller.story?.office?.granted) return null;
    let best = null, reach = 0.8;
    for (const [part, at] of Object.entries(this.officeParts)) {
      const d = Math.hypot(player.x - at.x, player.z - at.z);
      if (d < reach) { reach = d; best = part; }
    }
    return best;
  }
  /** The dead letter, at the site where it has lain for years: brown paper on an old satchel, no seal. */
  syncDead() {
    const spot = this.controller.story?.plot?.dead;
    if (this.deadRoot && (!spot || this.deadRoot.userData.id !== spot.id)) { this.dropRoot(this.deadRoot); this.deadRoot = null; }
    if (!spot || this.deadRoot) return;
    const kit = this.deadKit ||= { paper: new THREE.MeshStandardMaterial({ color: 0xc9b07c, roughness: 0.95, side: THREE.DoubleSide }),
      leather: new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.9 }),
      sheet: new THREE.PlaneGeometry(0.3, 0.22), bag: new THREE.BoxGeometry(0.42, 0.1, 0.3) };
    const root = new THREE.Group();
    root.position.set(spot.x, this.groundAt(spot.x, spot.z) + 0.05, spot.z);
    root.rotation.y = (storyHash(spot.id, 'turn') % 628) / 100;
    const bag = new THREE.Mesh(kit.bag, kit.leather);
    const sheet = new THREE.Mesh(kit.sheet, kit.paper); sheet.rotation.x = -Math.PI / 2; sheet.rotation.z = 0.4; sheet.position.set(0.05, 0.056, 0.02);
    root.add(bag, sheet); root.userData.id = spot.id;
    this.scene.add(root); this.roots.push(root); this.deadRoot = root;
  }
  nearDead(player = this.controls.rig.position) {
    const spot = this.controller.story?.plot?.dead;
    return spot && Math.hypot(player.x - spot.x, player.z - spot.z) <= 2.6 ? spot : null;
  }
  /** The dropped letter, lying in the grass where it fell, while it is there to be found. */
  syncDropped() {
    const spot = this.controller.story?.plot?.dropped;
    if (this.droppedRoot && (!spot || this.droppedRoot.userData.id !== spot.id)) { this.dropRoot(this.droppedRoot); this.droppedRoot = null; }
    if (!spot || this.droppedRoot) return;
    const kit = this.letterKit ||= { paper: new THREE.MeshStandardMaterial({ color: 0xf2ecd8, roughness: 0.85, side: THREE.DoubleSide }),
      seal: new THREE.MeshStandardMaterial({ color: 0x8c2a22, roughness: 0.6 }),
      sheet: new THREE.PlaneGeometry(0.34, 0.24), blob: new THREE.CylinderGeometry(0.03, 0.03, 0.012, 10) };
    const root = new THREE.Group();
    root.position.set(spot.x, this.groundAt(spot.x, spot.z) + 0.09, spot.z);
    root.rotation.y = (storyHash(spot.id, 'turn') % 628) / 100;
    const sheet = new THREE.Mesh(kit.sheet, kit.paper); sheet.rotation.x = -Math.PI / 2;
    const seal = new THREE.Mesh(kit.blob, kit.seal); seal.position.y = 0.012;
    root.add(sheet, seal); root.userData.id = spot.id;
    this.scene.add(root); this.roots.push(root); this.droppedRoot = root;
  }
  nearDropped(player = this.controls.rig.position) {
    const spot = this.controller.story?.plot?.dropped;
    return spot && Math.hypot(player.x - spot.x, player.z - spot.z) <= 2.6 ? spot : null;
  }
  /**
   * At the door of someone you carry post for, while they are out: a neighbour,
   * or a note, says where they have gone. Once per parcel.
   */
  checkDoorsteps(player) {
    const c = this.controller, story = c.story;
    if (!story || !this.ui || this.renderer.xr.isPresenting) return null;
    const shown = this.doorstepsShown ||= new Set();
    for (const def of c.jobs()) {
      if (story.jobs[def.id]?.state !== 'active' || shown.has(def.id) || def.unaddressed) continue;
      const person = c.npc(def.recipient), home = person?.home;
      if (!home || !Number.isFinite(home.x) || Math.hypot(player.x - home.x, player.z - home.z) > 20) continue;
      const at = this.population.actorById(person.id)?.avatar?.root?.position;
      if (at && Math.hypot(at.x - home.x, at.z - home.z) < 40) continue;
      shown.add(def.id);
      const words = whereaboutsLine({ name: person.name, neighbour: this.neighbourOf(player, person.id), ...this.whereabouts(at, home) });
      if (this.population.dialogueOpen) this.ui.authoredLine?.(words); else this.ui.notify(words);
      return words;
    }
    return null;
  }
  /** Where someone is, as a neighbour would put it: the building they are in, the way they went, or the place they have gone to. */
  whereabouts(at, home) {
    if (!at) return {};
    const key = this.settlementAt(at);
    const plan = key && (this.plans?.[key] || this.getSettlementCatalog?.()?.get(this.controller.place(key)?.id)?.plan);
    const homeKey = this.settlementAt(home);
    if (key && homeKey && key !== homeKey) return { elsewhere: this.controller.placeName(key) };
    const building = plan?.buildings?.find(item => item.id !== home.id && interiorInterest(item, at).inside);
    if (building) return { building: buildingPlaceLabel(building, { settlementName: this.controller.placeName(key) }) };
    if (!key && Math.hypot(at.x - home.x, at.z - home.z) > 600) {
      const near = [...(this.getSettlementCatalog?.()?.values() || [])].sort((a, b) => distance(a, at) - distance(b, at))[0];
      if (near && distance(near, at) < 900) return { elsewhere: this.controller.place(near.id)?.name || this.placeFor(near.id)?.name };
    }
    return { compass: courierCompass(at.x - home.x, at.z - home.z) };
  }
  /** Another grown-up close by who could call over. */
  neighbourOf(player, exceptId) {
    let best = null;
    for (const actor of [...(this.population.actors || []), ...(this.population.getExternalActors?.() || [])]) {
      const id = actor?.identity?.id, position = actor?.avatar?.root?.position;
      if (!id || id === exceptId || !position || !['adult', 'elder'].includes(actor.identity.age)) continue;
      const d = Math.hypot(position.x - player.x, position.z - player.z);
      if (d < 30 && (!best || d < best.d)) best = { d, name: actor.identity.name };
    }
    return best?.name || null;
  }
  async restart() {
    const store = this.population.livingWorldStore;
    store.suspendWrites = true;
    if (this.controller.story) this.controller.story.runId = 'restarting';
    this.director.runtime.cancelWhere(job => job.kind === 'creative-work');
    this.controller.pendingWorks.clear();
    try {
      const state = this.population.worldState;
      const notebook = this.notebook || new NotebookStore({ key: COURIER_PREFIX + 'book.' + state.worldSeed
        + worldGenerationScope(state.worldGeneration) + '.' + state.playerId });
      await notebook.clear();
      localStorage.removeItem(store.key());
      const prefixes = [COURIER_PREFIX + 'memory.', COURIER_PREFIX + 'encounters.'];
      for (const key of Object.keys(localStorage)) if (prefixes.some(prefix => key.startsWith(prefix))) localStorage.removeItem(key);
      location.reload();
    } catch (error) { store.suspendWrites = false; throw error; }
  }
}
