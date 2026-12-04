import { npcWhereaboutsContext } from './npcwhereabouts.mjs?v=courier1';
import { CourierRuntime } from './courierruntime.js';
import { COURIER_PREFIX, COURIER_SCENARIO, COURIER_SEED } from './couriercontent.mjs';
import { NpcMemoryStore } from './npcmemory.mjs?v=live1';
import { captureTravelLandscape, adoptTravelLandscape, validateTravelLandscape } from './landscapetravel.mjs';
import { npcSemanticRetrieval } from './npcsemanticretrieval.mjs';
import { groundNpcWalkPoint, sampleNpcWalkSegments } from './npcwalkground.mjs';
import { openNpcRetrievalDebug } from './npcretrievaldebug.js';
import { prepareAgreedWaterLandscape, createWaterAgreement } from './wateragreement.mjs';
import { worldGenerationFor } from './worldgeneration.mjs';
import { waterPlanningMessage } from './hydrologystream.mjs';
import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { World, WATER_LEVEL } from './world.js?v=wet1';
import { prepareWaterPreview, waterPreviewSpawn } from './hydrologypreview.mjs';
import { prepareLakeShoreSpawn } from './lakeshorespawn.mjs';
import { BASIN_REGION_SIZE, WATER_CACHE_REVISION } from './hydrologyformat.mjs';
import { LandingPage, setupMultiplayerCorner, worldAlreadyBuilt } from './landingpage.js';
import { interiorInterest } from './interiorvisibility.mjs';
import { buildingPlaceLabel } from './settlementnames.mjs';
import { createWorldLoadMetrics } from './worldloadmetrics.mjs';
import { changedWaterBounds } from './hydrologyregions.mjs';
import { ChunkManager, CHUNK_SIZE } from './terrain.js?v=brook12';
import { FarTerrain } from './farterrain.js?v=9';
import { createImpostorSystem } from './impostors.js?v=6';
import { BrookIndex } from './forestbrooks.mjs';
import { LandmarkManager } from './landmarkmesh.js?v=6';
import { LighthouseFx } from './lighthousefx.js';
import {
  greatTreeArchetype, nearestMajorLandmark, landmarkForCell, LM_CELL,
  fortifiedOutpostsAround,
} from './landmarks.js';
import {
  configureXRGrassPatches,
  createVegetationLibrary,
  setXRGrassPatchBudget,
  updateGrassTime,
  updateXRGrassPatches,
  xrGrassPatchDebug,
  leafMaterial,
  frondMaterial,
} from './vegetation.js?v=11';
import { createGhibliStyle, injectCanopyStyle, installLightBands } from './ghiblistyle.js?v=2';
import { SkySystem } from './sky.js?v=8';
import { WeatherSystem } from './weather.js';
import { WaterSystem } from './water.js';
import { LakeReflection } from './waterreflection.js?v=3';
import { GrassField } from './grassfield.js?v=8';
import { Butterflies } from './butterflies.js';
import { Fireflies } from './fireflies.js?v=3';
import { Birds } from './birds.js';
import { AnimalSystem } from './animals.js?v=7';
import { RainSystem } from './rain.js?v=2';
import { updateWaterCommon } from './watercommon.js';
import { updateWaterfall } from './waterfall.js';
import { updateAtmosphere } from './atmosphere.js';
import { CloudShadowCache } from './cloudshadows.js';
import { updateWind, windUniforms } from './wind.js';
import { PlayerControls } from './controls.js?v=inputlock3';
import { CarriedLantern } from './carriedlantern.js?v=7';
import { Soundscape } from './audio.js';
import { VillageBeaconSystem } from './villagebeaconsystem.js';
import { QualityManager } from './quality.js';
import { XRPerformanceController } from './xrperformance.js?v=4';
import { xrProfileForName } from './xrprofiles.mjs?v=3';
import { xrWorldTierForName, xrWorldTierLabel } from './xrworldtier.mjs';
import { XRRuntimeGovernor } from './xrgovernor.mjs?v=2';
import { QuestBenchmarkRunner } from './xrbenchmark.mjs?v=2';
import { createXRTerrainMaterial } from './xrterrain.js?v=4';
import {
  applyXRMaterialVariants,
  setXRMaterialVariants,
  xrMaterialVariantDebug,
} from './xrmaterialvariants.mjs?v=2';
import { XRShadowProxySystem, XR_SHADOW_LAYER } from './xrshadowproxies.js?v=3';
import { XRActionHUD } from './xractionhud.js?v=3';
import { XRExperimentController } from './xrexperimentcontroller.js?v=3';
import { renderOffscreen } from './offscreenrender.mjs';
import { createNpcBodyPrewarmMesh } from './npcbodybake.js';
import { createPostFX } from './post.js?v=8';
import { setupDebugGUI } from './debug.js?v=18';
import { CaveExperiment } from './cave.js?v=17';
import { RailLaboratory } from './raillab.js';
import { RegionalRailwayPreview } from './railwayplanning.js?v=2';
import { resumeDesktopAfterFastTravel } from './desktopfasttravel.mjs';
import { NpcJourneyLanternSystem } from './npcjourneylantern.js';
import { RegionalRailwayTrack } from './railwaystream.js';
import { RegionalRailwayService } from './railservice.js?v=6';
import { surfaceWaterOverlayOpacity } from './surfacewater.mjs?v=1';
import { compassReadingFromDirection } from './compasshud.mjs';
import { trailsAround, nearestTrailPoint, trailFrameAtArc } from './trails.js';
import { buildNavGraph, findRoute } from './npcnavgraph.mjs';
import { describeJourney } from './npcjourneycontext.mjs';
import { WalkableSurface } from './walkablesurface.mjs';
import { clamp, smoothstep } from './noise.js';
import { LivingWorldAI, LivingWorldDirector } from './livingworld.mjs?v=speech8';
import { OpenRouterLivingWorldAI, savedAIProvider } from './openrouterai.mjs?v=8';
import { NpcSpeechPlayer, savedNpcSpeechEnabled } from './npcspeechplayer.mjs?v=5';
import { NpcLiveVoiceController } from './npclivevoice.mjs?v=5';
import { npcLiveVoicePauseReason } from './npcvoiceavailability.mjs';
import { NpcLiveEncounterBridge } from './npcliveencounter.mjs?v=whereabouts2';
import {
  normalizeLivingWorldState,
  LivingWorldStateStore,
} from './livingworldstate.mjs?v=courier1';
import {
  buildStationDialogueContext,
  communityPointPlaces,
} from './livingworldcontext.mjs?v=pointplaces5';
import { buildNpcCommunityContext } from './npccommunitycontext.mjs';
import { isRailwayStaff, railwayKnowledgeFor } from './railtimetable.mjs';
import { buildNpcNarrativeSnapshot } from './npcnarrativesnapshot.mjs';
import { LivingWorldPopulation } from './stationkeeper.js?v=speech16';
import { SettlementSystem } from './settlementstream.js?v=sharedworld18';
import { setDistrictNight } from './villagedistrictvisuals.js';
import {
  loadNpcItinerary,
  persistRailServiceSnapshot,
  railPassengerManifest,
  railVehiclePassengerManifest,
  railPublicPassengerManifest,
  railServiceSnapshot,
  registerNpcItinerary,
} from './npcmobility.mjs';
import { activateSettlementResidents } from './npcresidenceregistry.mjs?v=2';
import { refreshStationDutyRosters } from './npcstationdutyrefresh.mjs';
import { NpcMobilityPresentationReconciler } from './npcmobilitypresentation.js?v=2';
import { buildResidentMobilityOpportunities } from './npcmobilityopportunities.mjs?v=2';
import { planResidentTripBatch } from './npcmobilityscheduler.mjs';
import { bindNpcMobilityRoute } from './npcmobilityroutebinding.mjs';
import { tickAllNpcMobilityItineraries } from './npcmobilityexecutor.mjs';
import { scheduleRailPassengerTraffic, npcRailJourneyContext } from './npcrailtraffic.mjs';
import { sameRailVehicle } from './railpassengers.mjs';
import { createNpcRailTransfer } from './npcrailtransfer.mjs';
import { formationOffset } from './npcgroup.mjs';
import { trainPassengerTarget } from './npcmobilitydemand.mjs';
import { createItinerary } from './npcitinerary.mjs';
import { applyNpcMigration, planNpcMigration } from './npcmigration.mjs';
import { resolveCommitmentArrival } from './npcoutcomes.mjs';
import { HorseRiding } from './horseriding.mjs';
import { settlementPlansNear, warmStationSettlementPlans } from './settlementspatial.mjs';
import { stationSettlements as stationSettlementSites } from './stationsettlement.mjs';
import { nearestSettlement } from './settlementplacement.mjs';
import { portalWorldPoint } from './settlementplan.mjs';
import { settlementOrigin } from './settlementorigin.mjs';
import { StructureCollisionIndex } from './structurecollision.mjs?v=2';
import { FortifiedOutpostStream } from './fortifiedoutpoststream.mjs';
import { KeepUndercroftRegistry } from './keepdungeonanchor.mjs';
import {
  createFortifiedOutpostPlan,
  fortifiedOutpostGateLocal,
} from './fortifiedoutpost.mjs';
import {
  RUIN_INSPECTION_VERSION,
  inspectFortifiedOutpostTraversal,
} from './ruininspection.mjs';
import { TrailerDirector } from './trailer.js?v=1';
import {
  createLocalIdentity,
  updateIdentityDisplayName,
  updateIdentityHomeOrigin,
} from './multiplayeridentity.mjs?v=visitor1';
import { DepartureDirectoryClient } from './multiplayerdirectory.mjs?v=transport2';
import { MultiplayerSession } from './multiplayer.mjs?v=groupchat1';
import { MultiplayerAvatarManager } from './multiplayeravatars.js?v=groupchat3';
import { HostWorldAuthority } from './multiplayerauthority.mjs?v=visitor1';
import { createSharedWorldState } from './multiplayersharedworld.mjs?v=sharedworld1';
import { captureRailwayLayout } from './regionlayout.mjs';
import { placeSharedMarker } from './multiplayermarkers.mjs';
import { HostVisitorConversationService } from './multiplayervisitorconversation.mjs?v=embeddings1';
import { ConversationRoomService } from './multiplayerconversation.mjs?v=groupchat3';
import { MultiplayerConversationClient } from './multiplayerconversationui.mjs?v=groupchat4';
import { commitGroupConversationMemory } from './multiplayerconversationmemory.mjs?v=groupchat1';
import { requestPortal } from './portalstate.mjs';
import { InterregionalTrain } from './interregionaltrain.js?v=2';
import { createTransitPlan } from './interregionaltransit.mjs';
import {
  DEFAULT_WORLD_SEED,
  loadHomeWorldSeed,
  startupSeed,
  RegionRuntimeBoundary,
  createRegionHandoff,
} from './worldruntime.mjs';
import {
  consumeSurfaceShadowInterval,
  grassSnapshotDue,
  shadowPolicyForTier,
  surfaceShadowDue,
} from './shadowquality.mjs';

// --- renderer / scene -------------------------------------------------------

// Before any material compiles: the Ghibli light-band options patch three's
// built-in lit shaders (inert until enabled in the debug panel).
installLightBands();
injectCanopyStyle(leafMaterial);
injectCanopyStyle(frondMaterial);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
// Tone mapping is done in the post-processing grade pass (linear-HDR pipeline),
// so the renderer itself does NOT tone map. The XR path has no post pipeline,
// so ACES is switched back on while a VR session is active (see below).
renderer.toneMapping = THREE.NoToneMapping;
renderer.toneMappingExposure = 0.6;
renderer.shadowMap.enabled = true;
// r185 removed the legacy soft-PCF implementation and otherwise emits a
// deprecation warning before silently choosing PCF. Make that migration
// explicit while preserving the exact r165 rollback rendering path.
renderer.shadowMap.type = Number(THREE.REVISION) >= 185
  ? THREE.PCFShadowMap
  : THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
// The composer performs several renderer.render() calls per visual frame.
// Accumulate their counters until the next animation frame so the debug panel
// reports the real scene + post cost rather than only the final fullscreen pass.
renderer.info.autoReset = false;
// XR display settings must be chosen before VRButton requests a session. The
// controller reads the persisted Painterly/Survival choice immediately; world
// rendering policy remains separate and is introduced in the later XR phases.
const xrPerformance = new XRPerformanceController(renderer);
document.body.appendChild(renderer.domElement);
// A canvas is not focusable by default, so the domElement.focus() on pointer
// lock was a silent no-op and DOM focus stayed on whatever button started the
// session. Keyboard focus is independent of pointer lock, so every keydown kept
// targeting that button. tabIndex -1 makes the programmatic focus work without
// putting the canvas in the tab order.
renderer.domElement.tabIndex = -1;
// Request Layers up front so the opt-in compositor HUD can be activated from
// the debug panel. It remains optional and the scene-sprite HUD is the fallback.
document.body.appendChild(VRButton.createButton(renderer, {
  optionalFeatures: ['layers'],
}));

const scene = new THREE.Scene();
// Far plane kept just past the sky dome (scale 10000) — tightening it from
// 20000 nearly halves the depth-buffer range, which is what starves the distant
// ocean/coast edge of precision and makes it z-fight at grazing angles from the
// peaks.
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 11000);

// --- world systems -----------------------------------------------------------

// Identity is created before the world so the first visit can receive a
// browser-local, crypto-random home seed. The seed is persisted by
// `startupSeed`; an explicit ?wanderSeed=… remains a temporary debug/replay
// override and never replaces the saved home world.
const multiplayerIdentity = createLocalIdentity();
// First Post is the game: it is what the page opens unless asked for the open
// world (?courier=off) or for one of the development modes that name their own
// world or preview.
const launchParams = new URLSearchParams(window.location.search);
const courierMode = launchParams.get('courier') === COURIER_SCENARIO
  || (!launchParams.has('courier') && !['wanderSeed', 'waterPreview', 'waterMultiplayer', 'xrPreview', 'trailerCapture', 'questBenchmark']
    .some(key => launchParams.has(key)));
let courierRuntime = null;
const initialWorldSeed = courierMode ? COURIER_SEED : startupSeed({ fallbackSeed: DEFAULT_WORLD_SEED });
// The landing page tells a first visit that the world is being made, once,
// and a return visit that it is only being opened.
const landing = new LandingPage({ overlay: document.getElementById('overlay'), statusEl: document.getElementById('status'), courierMode });
// A benchmark cache profile (?waterCacheProfile=…) keeps its candidates in a database of its own.
const landingCacheProfile = launchParams.get('waterCacheProfile');
worldAlreadyBuilt(initialWorldSeed, WATER_CACHE_REVISION, /^[a-z0-9-]{1,48}$/.test(landingCacheProfile || '') ? { name: `wander-water-profile-${landingCacheProfile}` } : {})
  .then(built => landing.setFirstBuild(built === null ? null : !built));
const initialWorldLoad = createWorldLoadMetrics({ scope: 'game', navigationStart: 0 });
initialWorldLoad.startStage('app-launch');
let initialWorldLoadReported = false;
initialWorldLoad.startStage('water-planning');
const previewHydrology = await prepareWaterPreview(initialWorldSeed, window.location.search);
initialWorldLoad.endStage('water-planning', undefined, previewHydrology?.stream?.profiling);
initialWorldLoad.startStage('scene-preparation');
const initialWaterProgress = previewHydrology?.stream?.progress;
if (initialWaterProgress?.completed === 25 && initialWaterProgress.total === 25) {
  // prepareWaterPreview owns a fresh worker whose first request is this window;
  // its 25 unique candidate hits cannot have come from an earlier in-memory run.
  initialWorldLoad.setCacheEvidence({ source: 'hydrology-worker-first-request', workerFresh: true,
    persistentHits: initialWaterProgress.reused, persistentMisses: 25 - initialWaterProgress.reused });
}
const world = new World(initialWorldSeed, previewHydrology?.preparedField
  ? { waterField: previewHydrology.preparedField, generationVersion: previewHydrology.generationVersion }
  : previewHydrology || {});
let hydrologyStream = previewHydrology?.stream || null;
// `prepareWaterPreview` also serves the normal regional startup now. Keep the
// explicit component previews on their old inspection path while treating the
// committed regional window as the ordinary game world.
const explicitPreview = previewHydrology?.explicitPreview === true;
let defaultLakeShoreSpawn = null;
if (!explicitPreview && world.waterField) {
  const status = document.getElementById('status');
  try {
    defaultLakeShoreSpawn = await prepareLakeShoreSpawn(world, hydrologyStream, {
      onProgress: message => { if (status) status.textContent = message; },
    });
    if (status) status.textContent = 'Preparing terrain…';
  } catch (error) {
    if (status) status.textContent = 'Could not prepare a safe lakeshore. Reload to retry.';
    throw error;
  }
}
const explicitSeedOverride = new URLSearchParams(window.location.search).has('wanderSeed');
const persistedHomeSeed = loadHomeWorldSeed();
// Unscoped NPC memories belong to the pre-seed home world. They may be
// migrated only when this session is actually that persisted home world; a
// debug seed or a visited region must start with its own memory namespace.
const migrateLegacyNpcPersistence = !courierMode && !explicitSeedOverride && persistedHomeSeed === world.seed;
// Peer-hosted multiplayer is deliberately an optional shell around the
// existing world. It owns identity, departures and compact motion only; the
// deterministic world and living-world state remain local until a host
// approves a visit.
const multiplayerDirectory = new DepartureDirectoryClient();
const multiplayerAvatars = new MultiplayerAvatarManager(scene, { maxAvatars: 3, worldSeed: world.seed });
const waterMultiplayerMode = new URLSearchParams(window.location.search).get('waterMultiplayer');
const interregionalTrain = new InterregionalTrain(scene, {
  onPhase: (plan) => {
    const labels = {
      summoned: 'the red commuter is waiting at the platform',
      boarding: 'the keeper checks your ticket',
      boarded: 'aboard the red commuter',
      departing: 'departing your region',
      transition: 'crossing into the next region',
      arriving: 'the destination station is ahead',
      complete: 'arrived at the destination station',
      cancelled: 'the red commuter has returned to the depot',
    };
    if (labels[plan?.phase]) setMultiplayerStatus(labels[plan.phase]);
    if (plan?.phase === 'complete') {
      if (multiplayerSession.ticket?.phase === 'return-requested'
        || multiplayerSession.ticket?.phase === 'returning') {
        multiplayerSession.markReturnComplete();
      } else {
        multiplayerSession.markVisitActive();
      }
    }
  },
  onTransition: () => setMultiplayerStatus('the landscape folds into a new region…'),
});
/**
 * Whether travelling between regions is played out in the world.
 *
 * The diegetic route — choose a destination, walk to the station keeper, ask for
 * a ticket, wait for the host, board a red commuter — is the intended shape of
 * this feature and the code for it is kept whole. It is parked while the
 * connection underneath it is still being made reliable, because thirteen ticket
 * phases between wanting to visit and arriving is thirteen places for an
 * unreliable connection to strand someone, and it did.
 *
 * With it off, a region on the board is joined by clicking it, and the visitor
 * arrives beside the host. Set globalThis.WANDER_DIEGETIC_TRAVEL = true before
 * main.js to walk to the station and take the train again.
 */
const DIEGETIC_TRAVEL = globalThis.WANDER_DIEGETIC_TRAVEL === true;
let multiplayerDepartureSelection = null;
/** The region a join is already in flight for, so a second press is ignored. */
let joiningRegionId = null;
let multiplayerStatusMessage = 'single-player until a departure is chosen';
const multiplayerSharedStates = new Map();
// The guest's presentation clock and moving entities come from the host. Keep
// the last packet separately from the private living-world ledger so applying a
// partial interest projection cannot erase local renderer state.
let sharedWorldPresentation = null;
let sharedDutyRosterSignature = '';
let regionSwap = null;
let visitorConversationService = null;
let conversationRoomService = null;
let multiplayerConversationClient = null;
const setMultiplayerStatus = (message) => {
  multiplayerStatusMessage = String(message || '');
  const element = document.getElementById('multiplayer-status');
  if (element) element.textContent = multiplayerStatusMessage;
};
const multiplayerSession = new MultiplayerSession({
  seed: world.seed,
  getWorldGeneration: () => worldGenerationFor(world),
  // The normal regional landscape already has the agreement-backed handoff
  // path. Keep explicit standalone feature previews isolated, and retain a
  // query opt-out for testing the single-player fallback.
  regionalNetworking: !!hydrologyStream && waterMultiplayerMode !== '0',
  prepareLandscape: (agreement, options) => prepareAgreedWaterLandscape(agreement, { ...options,
    onProgress: progress => setMultiplayerStatus(waterPlanningMessage(progress)),
  }),
  identity: multiplayerIdentity,
  directory: multiplayerDirectory,
  avatarManager: multiplayerAvatars,
  autoAdmit: !DIEGETIC_TRAVEL,
  directArrival: !DIEGETIC_TRAVEL,
  onStatus: ({ state, message, departure, region, ticket, remotePlayerId } = {}) => {
    if (['peer-failed', 'peer-closed', 'peer-denied'].includes(state)) {
      visitorConversationService?.closePlayer?.(remotePlayerId);
      if (multiplayerSession.role === 'guest') {
        multiplayerConversationClient?.closeFromSession?.(message || 'the host connection closed');
      }
    }
    if (state === 'departures-ready') setMultiplayerStatus(`${departure?.regionName || 'station board'} · departures updated`);
    else if (state === 'departures-offline') {
      setMultiplayerStatus('station board unavailable · your region is still private');
      const list = document.getElementById('departures-list');
      if (list) {
        const empty = document.createElement('div');
        empty.className = 'empty';
        empty.textContent = 'public departures are unavailable right now';
        list.replaceChildren(empty);
      }
    }
    else if (state === 'region-open') setMultiplayerStatus(`${region?.regionName || 'your region'} · accepting visitors`);
    else if (state === 'admission-requested') setMultiplayerStatus('ticket request sent · waiting for the host');
    else if (state === 'host-approved') setMultiplayerStatus('host approved · checking the direct connection');
    else if (state === 'visitor-approved') setMultiplayerStatus('visitor approved · red commuter preparing');
    else if (state === 'peer-connected') setMultiplayerStatus('connected · shared world');
    else if (state === 'signaling-connecting') setMultiplayerStatus('contacting the station · waiting for a direct connection');
    else if (state === 'signaling-closed') setMultiplayerStatus('the station connection closed · visit paused');
    else if (state === 'visit-rejected') {
      joiningRegionId = null;
      setMultiplayerStatus(message || 'the host returned an invalid ticket');
    }
    else if (state === 'visit-failed') setMultiplayerStatus(message || 'the direct visit failed · your region is unchanged');
    else if (state === 'visit-session-closed') {
      multiplayerConversationClient?.closeFromSession?.('the visit ended · conversation closed');
      setMultiplayerStatus('the return journey is complete · home restored');
    }
    else if (state === 'signaling-offline') setMultiplayerStatus('signaling unavailable · direct visit paused');
    else if (message) setMultiplayerStatus(message);
    if (ticket?.phase === 'visit-active') setMultiplayerStatus('arrived · visiting this region');
  },
  onDepartures: (departures) => {
    multiplayerDepartureSelection = departures[0] || null;
    if (multiplayerDepartureSelection) multiplayerSession.selectDeparture(multiplayerDepartureSelection);
    const list = document.getElementById('departures-list');
    if (!list) return;
    list.replaceChildren();
    if (!departures.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = 'no public worlds are boarding right now';
      list.append(empty);
      return;
    }
    for (const departure of departures) {
      const label = document.createElement('label');
      label.className = 'departure';
      label.setAttribute('role', 'listitem');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'wander-departure';
      input.value = departure.regionId;
      input.checked = multiplayerDepartureSelection?.regionId === departure.regionId;
      // Listen on the row, not on the radio's change.
      //
      // The first departure is checked as it is rendered, so clicking the only
      // region on the board — the ordinary case — changed nothing and therefore
      // fired nothing. The row is what a player presses; the radio just shows
      // which one is chosen.
      label.addEventListener('click', () => {
        if (!hasPlayerName()) return;
        ensureHomeOrigin();
        multiplayerDepartureSelection = departure;
        multiplayerSession.selectDeparture(departure);
        if (DIEGETIC_TRAVEL) {
          setMultiplayerStatus(`ticket for ${departure.regionName} · ask the station keeper`);
          return;
        }
        if (joiningRegionId === departure.regionId) return;   // already on the way
        joiningRegionId = departure.regionId;
        setMultiplayerStatus(`joining ${departure.regionName}…`);
        multiplayerSession.requestVisit({})
          .catch((error) => {
            joiningRegionId = null;
            setMultiplayerStatus(`cannot join · ${error.message}`);
          });
      });
      const place = document.createElement('span');
      place.className = 'place';
      place.textContent = departure.regionName;
      const owner = document.createElement('span');
      owner.className = 'owner';
      owner.textContent = `hosted by ${departure.ownerName}`;
      place.append(owner);
      const capacity = document.createElement('span');
      capacity.className = 'capacity';
      capacity.textContent = `${departure.population}/${departure.capacity}`;
      label.append(input, place, capacity);
      list.append(label);
    }
  },
  onTravel: ({ phase, ticket } = {}) => {
    if (phase === 'ticket-issued' && ticket?.destination) {
      if (!regionSwap.visiting) {
        regionSwap.homeStation = { ...transitStation(controls.rig.position), yaw: controls.yaw };
        regionSwap.homeRailway = captureRailwayLayout(regionalRailway);
        regionSwap.homeState = livingWorldPopulation.worldState;
        regionSwap.homeStore = livingWorldPopulation.livingWorldStore;
      }
      if (Number.isFinite(Number(ticket.destination.seed))) {
        try {
          regionRuntime.beginTransition(createRegionHandoff({
            sourceRegionId: multiplayerSession.region.regionId,
            destinationRegionId: ticket.destination.regionId,
            destinationSeed: ticket.destination.seed,
            destinationName: ticket.destination.regionName,
            ticketId: ticket.ticketId,
            arrivalStationId: ticket.destination.arrivalStationId,
            arrivalStationName: ticket.destination.arrivalStationName,
            arrivalStationX: ticket.destination.arrivalStationX,
            arrivalStationY: ticket.destination.arrivalStationY,
            arrivalStationZ: ticket.destination.arrivalStationZ,
          }));
        } catch (error) {
          setMultiplayerStatus(`region handoff paused · ${error.message}`);
        }
      }
      // Connected is arrived. The journey is what is parked, not the visit.
      if (DIEGETIC_TRAVEL) startInterregionalDeparture(ticket);
      else multiplayerSession.markVisitActive();
    }
    if (phase === 'visit-active') {
      arriveInVisitedRegion(ticket);
    }
    if (phase === 'return-requested') {
      if (DIEGETIC_TRAVEL) startReturnHome(ticket);
      else {
        const handoff = regionRuntime.requestHome();
        if (handoff) regionRuntime.beginTransition(createRegionHandoff({ ...handoff, ticketId: ticket.ticketId }));
        multiplayerSession.markReturnComplete();
      }
    }
    if (phase === 'return-complete') completeReturnHome(ticket);
  },
  onAdmissionRequest: (request) => {
    setMultiplayerStatus(`${request.playerName || 'A traveller'} is asking for a ticket`);
    window.dispatchEvent(new CustomEvent('wander:admission-request', { detail: request }));
  },
  onStateSnapshot: ({ state, regionId, worldSeed, revision, kind, sessionEpoch } = {}) => {
    if (!state || !regionId) return;
    const record = { state, regionId, worldSeed, revision, kind, sessionEpoch, receivedAt: Date.now() };
    multiplayerSharedStates.set(regionId, record);
    if (regionSwap?.visiting && regionSwap.regionId === regionId) {
      applyGuestWorldState(record);
    }
  },
  onConversationEvent: (event) => {
    if (event?.roomId && (event.kind === 'closed'
      || (event.kind === 'member-left' && event.speakerId === multiplayerIdentity.playerId))) {
      discardGroupNpcSession(event.roomId);
    }
    multiplayerConversationClient?.receive(event);
  },
  onConversationRequest: ({ playerId, kind, payload, profile }) => {
    if (!visitorConversationService) throw new Error('The host world is still preparing its residents.');
    if (kind === 'open') return visitorConversationService.open(playerId, {
      ...payload, homeOrigin: profile?.homeOrigin,
    });
    if (kind === 'checkpoint') return visitorConversationService.checkpoint(playerId, payload);
    if (kind === 'commit') return visitorConversationService.commit(playerId, payload);
    if (kind === 'close') return visitorConversationService.close(playerId, payload);
    if (kind === 'lookup') return visitorConversationService.lookup(playerId, payload);
    throw new Error('Unknown conversation request.');
  },
});
// Ask the directory for relay credentials, once, at startup.
//
// They are only ever used after a direct connection has already failed, so this
// costs one request and changes nothing for the majority who connect directly.
// Assigning the global is what the ICE policy reads; leaving it unset — which is
// what happens when no relay is configured — keeps the previous direct-only
// behaviour exactly.
multiplayerDirectory.iceServers()
  .then((servers) => {
    if (!servers.length) return;
    globalThis.WANDER_TURN_SERVERS = servers;
    console.info(`[multiplayer] relay fallback available (${servers.length} server set)`);
  })
  .catch(() => { /* direct-only, which is the documented default */ });
multiplayerSession.refreshDepartures();
const regionRuntime = new RegionRuntimeBoundary({
  regionId: multiplayerSession.region.regionId,
  seed: world.seed,
});
const library = createVegetationLibrary(7);
const chunkMgr = new ChunkManager(scene, world, library);
const impostors = createImpostorSystem(renderer, library);
chunkMgr.impostors = impostors;
scene.add(impostors.root);   // one shared pool group; chunks contribute instances
const farTerrain = new FarTerrain(scene, world);
const landmarks = new LandmarkManager(scene, world);
const lighthouseFx = new LighthouseFx(scene);
// The lighthouse on the courier's round is lit by its keeper, at lamp-time.
lighthouseFx.lampLevel = (obj) => courierRuntime?.lampLevel?.(obj.userData.lighthousePlan?.id) ?? null;
const sky = new SkySystem(scene, renderer, world.seed);
const weather = new WeatherSystem(world.seed);
const cloudShadows = new CloudShadowCache();
const controls = new PlayerControls(renderer, camera, world, renderer.domElement);
scene.add(controls.rig);
// Bridge decks, plank crossings and railway spans stand above the terrain and
// are invisible to world.height(). One surface serves the player's feet and any
// NPC walking the same ground, so the two can never disagree about a deck.
const walkableSurface = new WalkableSurface(world, {
  seed: world.seed, trailsAround, nearestTrailPoint,
});
controls.setWalkableSurface(walkableSurface.provider());
// Visitors are solved against the same ground everyone else stands on, so a
// remote body walks up a slope rather than through it.
multiplayerAvatars.setSurfaceQuery(walkableSurface.queryProvider());
const carriedLantern = new CarriedLantern(renderer, camera, controls);
const xrActionHud = new XRActionHUD(camera);
const audio = new Soundscape();
// Church bells on the hour and smoke from a few chimneys: how a village is found before it is seen.
const villageBeacons = new VillageBeaconSystem({ scene, world, audio });

// ocean / lake surface — shader-driven plane that follows the player
const water = new WaterSystem(scene, world);
const lakeReflection = new LakeReflection();
const grassField = new GrassField(scene, world);
const rain = new RainSystem(scene);
const butterflies = new Butterflies(scene, world);
const fireflies = new Fireflies(scene, world);
const birds = new Birds(scene, world);
const animals = new AnimalSystem(scene, world);
// Riding. Movement input is locked while mounted and mouselook left free, so
// the rider looks around from the saddle while the horse carries them.
const horseRiding = new HorseRiding(controls, {
  onMount: (horse) => { statusEl.textContent = `riding · ${horse.phenotype?.morph || 'horse'} · R to dismount`; },
  onDismount: () => { statusEl.textContent = 'ready — click to walk'; },
});
// A shaking horizon is the one thing a player cannot look away from, so the
// saddle's throw is halved in a headset and switched off outright for anyone
// who has asked the system for reduced motion.
horseRiding.jostleScale =
  (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false) ? 0 : 1;
// R mounts and dismounts. Handled here rather than in controls so it can see
// the live animal list.
window.addEventListener('keydown', (event) => {
  if (event.code !== 'KeyR' || event.repeat) return;
  if (controls.uiInputCaptured) return;
  const target = event.target;
  const tag = target?.tagName?.toLocaleLowerCase();
  if (target?.isContentEditable || tag === 'input' || tag === 'textarea') return;
  if (!controls.enabled && !horseRiding.riding) return;
  horseRiding.toggle(animals.liveAgents(), controls.rig.position);
});
const cave = new CaveExperiment(scene, world, controls, { terrain: chunkMgr, library });
let regionalRailwayTrack = null;

function updateLivingWorldModelStatus({ state, progress, message } = {}) {
  const status = document.getElementById('living-world-status');
  const model = livingWorldSetting.provider === 'local' ? 'Local Chrome Nano' : 'Qwen · OpenRouter';
  const labels = {
    checking: `Checking ${model}…`,
    unknown: `${model} check timed out · enable AI to retry`,
    optional: `${model} available · starts when you enter`,
    unsupported: `${model} unavailable · authored dialogue remains active`,
    unavailable: `${model} unavailable · authored dialogue remains active`,
    available: `${model} available · starts when you enter`,
    downloadable: 'On-device model downloads when you enter',
    downloading: `Downloading edge model… ${Math.round((progress || 0) * 100)}%`,
    probing: `Checking ${model}…`,
    initializing: `Starting ${model}…`,
    ready: `${model} ready`,
    queued: `Waiting for ${model}…`,
    generating: 'The station keeper is thinking…',
    remembering: 'Distilling the last conversation into memory…',
    recovering: `Reconnecting ${model}…`,
    'needs-gesture': `Send or Talk again to reconnect ${model}`,
    cooldown: `${model} cooling down · authored dialogue remains active`,
    disabled: 'AI off · authored dialogue remains active',
    failed: `Model failed${message ? `: ${message}` : ''} · authored dialogue active`,
  };
  const text = labels[state] || String(state || 'Authored dialogue active');
  if (status) status.textContent = text;
  // The same line the concourse shows is what the debug panel reads back, so
  // there is one description of the model's state rather than two that drift.
  livingWorldSetting.status = text;
}

const savedBool = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value === 'true';
  } catch (e) { return fallback; }
};

// Comfort and AI are settings, not part of arriving somewhere,
// so they live in the debug panel rather than on the opening screen. Declared
// here, above everything that reports into them, because `updateLivingWorld-
// ModelStatus` can be called from a status callback the moment the model object
// below is constructed — a const declared later would still be in its dead zone.
const comfort = {
  reducedRainMotion: savedBool('wander.gentleRain',
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false),
  muteThunder: savedBool('wander.muteThunder', false),
};
const applyComfort = (persist = true) => {
  rain.setComfort({ reducedMotion: comfort.reducedRainMotion });
  audio.setComfort({ thunderEnabled: !comfort.muteThunder });
  if (persist) {
    try {
      localStorage.setItem('wander.gentleRain', String(comfort.reducedRainMotion));
      localStorage.setItem('wander.muteThunder', String(comfort.muteThunder));
    } catch (e) { /* private browsing/storage restrictions */ }
  }
};
applyComfort(false);

// Hosted inference is the default. Local Chrome inference remains an explicit
// debug setting and is still initialized only from a real user gesture.
const livingWorldSetting = {
  liveVoiceEnabled: false,
  // Live voice starts with the round unless it was turned off in the debug panel.
  liveVoicePreferred: savedBool('wander.livingWorld.liveVoice', true),
  liveVoiceStatus: 'Chat mode',
  speechEnabled: savedNpcSpeechEnabled(),
  enabled: savedBool('wander.livingWorld.ai', true),
  provider: savedAIProvider(),
  status: 'Authored dialogue ready',
};
let npcLiveVoice = null;
const npcSpeechPerformance = id => npcLiveVoice?.performanceFor(id) || npcSpeechPlayer.performanceFor(id);

const npcSpeechPlayer = new NpcSpeechPlayer({
  enabled: livingWorldSetting.speechEnabled,
  onSegmentStart: ({ npcId, segment, duration }) => livingWorldPopulation.performSpeechSegment(
    npcId, segment, duration,
    livingWorldPopulation.conversationContext || multiplayerConversationClient?.current?.npcContext,
  ),
  onStop: (npcId) => livingWorldPopulation.cancelSpeechPerformance(npcId),
});
function setNpcSpeechEnabled(enabled) {
  livingWorldSetting.speechEnabled = Boolean(enabled);
  npcSpeechPlayer.setEnabled(enabled);
  if (enabled) npcSpeechPlayer.unlock();
}
const setLivingWorldAIEnabled = (enabled) => {
  livingWorldSetting.enabled = !!enabled;
  try {
    localStorage.setItem('wander.livingWorld.ai', String(livingWorldSetting.enabled));
  } catch (error) { /* optional */ }
  livingWorldDirector.initializeFromUserGesture(livingWorldSetting.enabled);
};

const npcRetrievalSetting = { enabled: false, provider: 'qwen', compare: false, status: 'Current graph retrieval' };
try {
  const saved = JSON.parse(localStorage.getItem('wander.npcRetrieval') || '{}');
  // Only the new explicit toggle restores embeddings after reload.
  npcRetrievalSetting.enabled = saved.enabled === true;
  if (['qwen', 'gemini'].includes(saved.provider)) npcRetrievalSetting.provider = saved.provider;
  npcRetrievalSetting.compare = saved.compare === true;
} catch { /* storage is optional */ }
npcSemanticRetrieval.onUpdate = service => { npcRetrievalSetting.status = service.status; };
const applyNpcRetrievalSetting = () => npcSemanticRetrieval.configure({
  provider: npcRetrievalSetting.enabled ? npcRetrievalSetting.provider : 'baseline',
  compare: npcRetrievalSetting.enabled && npcRetrievalSetting.compare,
});
applyNpcRetrievalSetting();
const npcRetrievalActions = {
  apply: () => {
    applyNpcRetrievalSetting();
    try { localStorage.setItem('wander.npcRetrieval', JSON.stringify({ enabled: npcRetrievalSetting.enabled, provider: npcRetrievalSetting.provider, compare: npcRetrievalSetting.compare })); } catch { /* optional */ }
  },
  open: () => openNpcRetrievalDebug(npcSemanticRetrieval),
};

const createLivingWorldAI = (provider) => provider === 'local'
  ? new LivingWorldAI() : new OpenRouterLivingWorldAI();
const livingWorldAI = createLivingWorldAI(livingWorldSetting.provider);
const livingWorldDirector = new LivingWorldDirector({
  ai: livingWorldAI,
  onStatus: updateLivingWorldModelStatus,
});
const setLivingWorldAIProvider = (provider) => {
  livingWorldSetting.provider = provider === 'local' ? 'local' : 'openrouter';
  try {
    localStorage.setItem('wander.livingWorld.provider', livingWorldSetting.provider);
  } catch { /* storage is optional */ }
  livingWorldDirector.setAI(createLivingWorldAI(livingWorldSetting.provider));
};
// Cloud setup does not require browser activation, including on WebXR devices.
if (livingWorldSetting.provider === 'openrouter' && livingWorldSetting.enabled) {
  livingWorldDirector.initializeFromUserGesture(true);
}
let desktopUiState = 'opening';
let npcPointerReleasePending = false;

// Pointer lock instrumentation. Chrome throttles requestPointerLock for ~1.25s
// after an exitPointerLock, and a throttled request is otherwise
// indistinguishable from a user-declined one: both surface as a bare
// pointerlockerror with no reason. Record enough context to tell them apart.
const pointerLockDebug = {
  lastRequestAt: null,
  lastRequestSource: null,
  lastUnlockAt: null,
  lastUnlockState: null,
  failures: [],
};

function pointerLockNow() {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function notePointerLockRequest(source) {
  pointerLockDebug.lastRequestAt = pointerLockNow();
  pointerLockDebug.lastRequestSource = source;
  console.log('[pointerlock] request', {
    source,
    desktopUiState,
    msSinceLastUnlock: pointerLockDebug.lastUnlockAt === null
      ? null
      : Math.round(pointerLockNow() - pointerLockDebug.lastUnlockAt),
    lastUnlockState: pointerLockDebug.lastUnlockState,
  });
}

function describePointerLockReason(reason) {
  if (!reason) return { reasonType: 'none' };
  if (typeof Event !== 'undefined' && reason instanceof Event) {
    return { reasonType: 'event', eventType: reason.type };
  }
  if (reason instanceof Error) {
    return { reasonType: 'error', name: reason.name, message: reason.message };
  }
  return { reasonType: typeof reason, value: String(reason) };
}

function recordPointerLockFailure(source, reason) {
  const now = pointerLockNow();
  const record = {
    source,
    desktopUiState,
    ...describePointerLockReason(reason),
    msSinceLastUnlock: pointerLockDebug.lastUnlockAt === null
      ? null
      : Math.round(now - pointerLockDebug.lastUnlockAt),
    msSinceLastRequest: pointerLockDebug.lastRequestAt === null
      ? null
      : Math.round(now - pointerLockDebug.lastRequestAt),
    lastRequestSource: pointerLockDebug.lastRequestSource,
    lastUnlockState: pointerLockDebug.lastUnlockState,
    // Chrome's throttle window after exitPointerLock is ~1.25s; a failure
    // inside it is very likely throttled rather than declined.
    likelyThrottled: pointerLockDebug.lastUnlockAt !== null
      && now - pointerLockDebug.lastUnlockAt < 1250,
    documentHasFocus: typeof document.hasFocus === 'function' ? document.hasFocus() : null,
    activeElement: document.activeElement?.tagName || null,
    pointerLockElement: document.pointerLockElement ? 'present' : 'none',
  };
  pointerLockDebug.failures.push(record);
  if (pointerLockDebug.failures.length > 50) pointerLockDebug.failures.shift();
  console.warn('[pointerlock] failure', record);
  return record;
}

function beginNpcChat() {
  if (courierRuntime?.ui) {
    livingWorldPopulation.setPointerReleased(); courierRuntime.ui.open('conversation'); return;
  }
  if (renderer.xr.isPresenting) return;
  desktopUiState = 'npc-dialogue';
  overlay.classList.add('hidden');
  controls.suspendInput();
  if (document.pointerLockElement === renderer.domElement) {
    npcPointerReleasePending = true;
    document.exitPointerLock?.();
  }
  // The dialogue controls must be usable even if the unlock event is delayed.
  livingWorldPopulation.setPointerReleased();
}

function handlePointerLockFailure(reason) {
  recordPointerLockFailure('handlePointerLockFailure', reason);
  if (desktopUiState !== 'resuming') return;
  desktopUiState = 'paused';
  controls.suspendInput();
  overlay.classList.remove('hidden');
  startButton.focus({ preventScroll: true });
}

function resumeDesktopAfterStationTravel() {
  return resumeDesktopAfterFastTravel({
    active: started && !renderer.xr.isPresenting,
    locked: document.pointerLockElement === renderer.domElement,
    enterPlaying: () => {
      desktopUiState = 'playing';
      overlay.classList.add('hidden');
      controls.enabled = true;
      controls.allowLook = false;
      renderer.domElement.focus?.({ preventScroll: true });
    },
    enterResuming: () => {
      desktopUiState = 'resuming';
      overlay.classList.add('hidden');
      controls.suspendInput();
    },
    requestLock: () => {
      if (!renderer.domElement.requestPointerLock) {
        throw new Error('requestPointerLock unavailable');
      }
      notePointerLockRequest('station-fast-travel');
      return renderer.domElement.requestPointerLock();
    },
    onFailure: handlePointerLockFailure,
  });
}

function requestNpcChatClose() {
  if (!livingWorldPopulation.dialogueOpen) return;
  // Closing the panel must release movement even if pointer lock is denied,
  // already held, or an older browser never reports a change event.
  desktopUiState = 'playing';
  try {
    if (document.pointerLockElement !== renderer.domElement) {
      // Request inside this click before memory bookkeeping can consume time.
      notePointerLockRequest('npc-chat-close');
      const request = renderer.domElement.requestPointerLock?.();
      request?.catch?.((reason) => recordPointerLockFailure('npc-chat-close', reason));
    }
  } catch (error) {
    recordPointerLockFailure('npc-chat-close', error);
  }
  try {
    livingWorldPopulation.completeDialogueClose();
  } catch (error) {
    console.warn('[npc dialogue] close bookkeeping failed', error);
  } finally {
    overlay.classList.add('hidden');
    controls.enabled = true;
    controls.allowLook = false;
    renderer.domElement.focus?.({ preventScroll: true });
  }
}

function abandonNpcChat() {
  if (desktopUiState !== 'npc-dialogue') return;
  desktopUiState = started ? 'paused' : 'opening';
  controls.suspendInput();
  if (document.pointerLockElement === renderer.domElement) document.exitPointerLock?.();
  if (started) {
    overlay.classList.remove('hidden');
    startButton.focus({ preventScroll: true });
  }
}

function finishMultiplayerChat() {
  if (desktopUiState !== 'npc-dialogue') return;
  desktopUiState = 'playing';
  overlay.classList.add('hidden');
  controls.enabled = true;
  controls.allowLook = false;
  renderer.domElement.focus?.({ preventScroll: true });
  // Closing the panel is a user gesture, so restore pointer look when the
  // browser permits it. Keyboard movement remains available if a browser
  // declines pointer lock.
  try {
    const request = renderer.domElement.requestPointerLock?.();
    request?.catch?.(() => {});
  } catch { /* pointer lock is optional */ }
}

// Residents who find the traveller in their home (npchomevisit.mjs). The
// settlement stream walks them over; here what they say reaches the player.
const homeVisitLog = [];
function withHomeVisit(context, actor) {
  const id = actor?.identity?.id || actor?.actorId;
  let homeVisit = null;
  try { homeVisit = id ? settlementSystem.homeVisitFor(id) : null; } catch { homeVisit = null; }
  return homeVisit ? { ...context, homeVisit } : context;
}
function homeVisitPromptFor(actor) {
  try { return actor?.identity?.id ? settlementSystem.homeVisitPrompt(actor.identity.id) : null; } catch { return null; }
}
function onResidentHomeVisit({ type, actor, reaction }) {
  const name = actor?.identity?.name || reaction?.name || 'The resident';
  homeVisitLog.push({ at: Math.round(performance.now()), type, actorId: actor?.actorId, name,
    situation: reaction?.situation, mood: reaction?.mood, line: reaction?.line, errand: reaction?.errand || null });
  if (homeVisitLog.length > 40) homeVisitLog.shift();
  console.info('[home visit]', type, name, reaction?.situation, reaction?.mood, type === 'speak' ? reaction?.line : '');
  if (type !== 'speak' || renderer.xr.isPresenting) return;
  // With live voice on, they say it aloud and the conversation is open.
  if (npcLiveVoice?.enabled && npcLiveVoice.ready && !npcLiveVoice.paused && !npcLiveVoice.encounter) {
    const written = () => courierRuntime?.ui?.notify?.(`${name}: “${reaction.line}” Press T to answer.`);
    Promise.resolve(npcLiveVoice.greet?.(actor, reaction.line, { silenceSeconds: 20 }))
      .then((spoken) => { if (!spoken) written(); }, written);
    return;
  }
  courierRuntime?.ui?.notify?.(`${name}: “${reaction.line}” Press T to answer.`);
}
const livingWorldPopulation = new LivingWorldPopulation(scene, controls, livingWorldDirector, {
  notebookKeyReserved: courierMode,
  encounterPrefix: courierMode ? COURIER_PREFIX + 'encounters.' : 'wander.livingWorld.encounters.',
  augmentContext: (context, actor) => withHomeVisit(courierRuntime?.augmentContext(context, actor) || context, actor),
  promptLineFor: (actor) => homeVisitPromptFor(actor),
  handleCourierMessage: (actor, text, options) => courierRuntime?.handleDialogueMessage?.(actor, text, options) || null,
  memoryStore: courierMode ? new NpcMemoryStore({ worldSeed: world.seed,
    worldGeneration: worldGenerationFor(world), playerId: multiplayerIdentity.playerId,
    prefix: COURIER_PREFIX + 'memory.', legacyPrefix: COURIER_PREFIX + 'legacy-memory.', migrateLegacy: false }) : null,
  livingWorldStore: courierMode ? new LivingWorldStateStore({ worldSeed: world.seed,
    worldGeneration: worldGenerationFor(world), playerId: multiplayerIdentity.playerId,
    prefix: COURIER_PREFIX + 'world.', legacyPrefix: null }) : null,
  speechPlayer: npcSpeechPlayer,
  getSpeechPerformance: npcSpeechPerformance,
  worldSeed: world.seed,
  worldGeneration: worldGenerationFor(world),
  playerId: multiplayerIdentity.playerId,
  // Keep the canonical graph's player entity anonymous. The profile display
  // name is for other humans; an NPC learns a name only from an attributed
  // spoken introduction in its memory branch.
  playerName: 'Traveller',
  migrateLegacyMemory: migrateLegacyNpcPersistence,
  // The same surface the player's feet resolve against, so an NPC never wades a
  // river the player walks over. Wired here rather than inside the population:
  // there is exactly one walkable surface and everyone shares it.
  groundAt: walkableSurface.groundProvider(),
  surfaceQuery: walkableSurface.queryProvider(),
  getAgencyContext: (position, station, actor) => {
    const currentWeather = weather.current || {};
    const schedule = regionalRailwayService?.schedule || null;
    const stationIndex = Number(station?.index);
    const trainDue = !!schedule && (schedule.nextStationIndex === stationIndex
      || schedule.currentStationIndex === stationIndex) && (schedule.atStation || schedule.etaSeconds < 90);
    const river = world.riverAt(position.x, position.z);
    const hour = sky.time * 24;
    return {
      weather: currentWeather.archetype || 'changeable',
      raining: (currentWeather.rain || 0) > 0.2,
      storm: (currentWeather.storm || 0) > 0.35,
      trainDue,
      thirsty: ((actor?.identity?.seed || 0) + Math.floor(hour)) % 5 === 0,
      bootsNeedRepair: ((actor?.identity?.seed || 0) + Math.floor(hour / 2)) % 7 === 0,
      hasStreamAnchor: !!Object.values(livingWorldPopulation.worldState.actionAnchors || {})
        .find((anchor) => anchor.kind === 'stream' && Math.hypot(anchor.x - position.x, anchor.z - position.z) < 80),
      hasTrailMarker: !!Object.values(livingWorldPopulation.worldState.actionAnchors || {})
        .find((anchor) => anchor.kind === 'trail-marker' && Math.hypot(anchor.x - position.x, anchor.z - position.z) < 80),
      hasRepairSite: true,
      standingInWater: !!river.wet,
    };
  },
  onChatOpen: beginNpcChat,
  onChatCloseRequest: requestNpcChatClose,
  onChatAbandon: abandonNpcChat,
  onBeforeFeaturesChanged: beforeLivingWorldFeaturesChanged,
  onFeaturesChanged: afterLivingWorldFeaturesChanged,
  getRailJourneyContext: (state, npcId) => npcRailJourneyContext(state, npcId, {
    stations: regionalRailwayService.stations, service: activeRailMobilityServices()[0],
  }),
  getContext: (station, encounterCount, npc, origin, journey, graph, participant = {}) => ({
    ...buildStationDialogueContext({
    world,
    station: participant.railJourney?.onTrain
      ? { ...station, id: 'regional-train', name: 'the regional train', kind: 'train', x: origin.x, y: origin.y, z: origin.z }
      : station,
    player: participant.playerPosition || controls.rig.position,
    sky,
    weather,
    npc,
    encounterCount,
    origin,
    onTrain: participant.railJourney?.onTrain === true,
    // Which village this speaker belongs to, and why it is there. Measured
    // from where they are standing rather than from the station, because a
    // resident of a village answers for that village.
    place: participant.railJourney?.onTrain ? null : settlementPlaceAt(origin?.x ?? controls.rig.position.x,
      origin?.z ?? controls.rig.position.z),
  }),
    // Null for a resident who has never left. A traveller carries where it set
    // out from, where it is going and why, so it can answer for its own walk
    // instead of the model inventing a destination it then contradicts.
    journey: describeJourney(journey, {
      world, seed: world.seed, nodes: graph?.nodes ?? navGraph?.nodes ?? null,
    }),
    ...npcCommunityDialogueContext(npc, origin),
    // People who work a platform know the line: every station, which way the
    // train runs, and when it next calls, read from the live schedule.
    ...(!participant.railJourney?.onTrain && isRailwayStaff(npc)
      ? stationRailwayDialogueKnowledge(npc?.stationId || station?.id) : {}),
  }),
});
function stationRailwayDialogueKnowledge(stationId) {
  try {
    const railway = railwayKnowledgeFor({
      schedule: regionalRailwayService?.schedule,
      stations: regionalRailwayService?.stations,
      stationId,
      skyTime: sky.time,
    });
    return railway ? { railway } : {};
  } catch {
    // A timetable the keeper cannot read is one they do not mention; it must
    // never cost the conversation.
    return {};
  }
}
const multiplayerAuthority = new HostWorldAuthority({
  regionId: multiplayerSession.region.regionId,
  worldSeed: world.seed,
  state: livingWorldPopulation.worldState,
  maxVisitors: 3,
  // A living-world location names a room in a building in a settlement, not a
  // point, so the authority cannot measure who is near a visitor without being
  // told how to place one. Read through a hoisted function rather than named
  // directly: `settlementSystem` is declared further down and only ever read
  // once a visitor is actually being served.
  resolvePlace: (location) => settlementPlaceCoordinates(location),
});
multiplayerSession.setAuthority(multiplayerAuthority, {
  intentReducer: (state, intent, playerId) => {
    if (!intent?.kind || !state) return null;
    if (intent.kind === 'portal-open') {
      return typeof intent.portalId === 'string' && intent.portalId.length <= 120
        ? { operations: [] } : null;
    }
    return placeSharedMarker(state, intent, playerId);
  },
  onIntentApplied: applyVisitorInteraction,
});
visitorConversationService = new HostVisitorConversationService({
  population: livingWorldPopulation,
  authority: multiplayerAuthority,
});
const groupNpcAiSessions = new Map();
function discardGroupNpcSession(roomId) {
  const key = String(roomId || '');
  const conversationId = groupNpcAiSessions.get(key);
  if (!conversationId) return false;
  groupNpcAiSessions.delete(key);
  livingWorldDirector.discardConversation?.(conversationId);
  return true;
}
conversationRoomService = new ConversationRoomService({
  hostPlayerId: multiplayerIdentity.playerId,
  worldId: multiplayerSession.region.regionId,
  sessionEpoch: multiplayerAuthority.sessionEpoch,
  state: livingWorldPopulation.worldState,
  onEvent: ({ kind, roomId }) => {
    const room = conversationRoomService?.rooms.get(roomId);
    if (!room?.npcId) return;
    if (kind === 'room-created') livingWorldPopulation.reserveRemoteDialogue(room.npcId, roomId);
    if (kind === 'closed') {
      livingWorldPopulation.releaseRemoteDialogue(room.npcId, roomId);
      discardGroupNpcSession(roomId);
    }
  },
  getPlayerPosition: (playerId) => {
    if (playerId === multiplayerIdentity.playerId) return controls.rig.position;
    return multiplayerAuthority.visitors?.get?.(playerId)?.pose || null;
  },
  getNpcPosition: (npcId) => {
    const actor = livingWorldPopulation.actorById(npcId);
    return actor?.avatar?.root?.position || actor?.root?.position || null;
  },
  canShareSpace: (from, to) => {
    // Check the segment at head height against streamed walls and shut doors.
    const dx = to.x - from.x, dz = to.z - from.z;
    return !structureCollision.activeSegments(Math.min(from.y, to.y) + 1.2).some((wall) => {
      const wx = wall.bx - wall.ax, wz = wall.bz - wall.az;
      const determinant = dx * wz - dz * wx;
      if (Math.abs(determinant) < 1e-8) return false;
      const ax = wall.ax - from.x, az = wall.az - from.z;
      const t = (ax * wz - az * wx) / determinant;
      const u = (ax * dz - az * dx) / determinant;
      return t > 0.01 && t < 0.99 && u >= 0 && u <= 1;
    });
  },
  getPlayerProfile: (playerId) => {
    if (playerId === multiplayerIdentity.playerId) return {
      playerId, displayName: multiplayerIdentity.displayName, homeOrigin: multiplayerIdentity.homeOrigin,
    };
    return multiplayerSession.approvedVisitorProfiles.get(playerId)
      || multiplayerSession.playerProfiles.get(playerId) || null;
  },
  getNpcContext: (npcId, { playerId, participantIds = [] } = {}) => {
    const actor = livingWorldPopulation.actorById(npcId);
    if (!actor) return null;
    const profile = playerId === multiplayerIdentity.playerId
      ? multiplayerIdentity
      : multiplayerSession.approvedVisitorProfiles.get(playerId) || {};
    const context = livingWorldPopulation.contextForActor(actor, {
      playerId,
      homeOrigin: profile.homeOrigin || null,
      encounterCount: livingWorldPopulation.readEncounterCount(actor),
      playerPosition: multiplayerAuthority.visitors?.get?.(playerId)?.pose
        || (playerId === multiplayerIdentity.playerId ? controls.rig.position : null),
    });
    context.groupMemory = Object.values(livingWorldPopulation.worldState.conversationEvidence || {})
      .filter((evidence) => evidence.npcId === npcId
        && participantIds.every((id) => evidence.witnessIds.includes(id)))
      .slice(-12).map(({ speakerId, subjectId, witnessIds, statement, kind }) =>
        ({ speakerId, subjectId, witnessIds, statement, kind }));
    return context;
  },
  onMemoryCommit: (details) => commitGroupConversationMemory({
    ...details,
    state: livingWorldPopulation.worldState,
    memoryStore: livingWorldPopulation.memoryStore,
    save: () => livingWorldPopulation.livingWorldStore.save(livingWorldPopulation.worldState),
  }),
  generateNpcReply: async ({ room, messages, context }) => {
    const roomId = room.roomId;
    const actorContext = {
      ...(context || {}),
      // The host's model assignment is the speaker of this generation. Keep
      // that identity even when a guest created the room before the host
      // joined; room member order is transcript history, not model ownership.
      player: { ...(context?.player || {}), id: context?.player?.id || multiplayerIdentity.playerId },
    };
    discardGroupNpcSession(roomId);
    let conversationId = groupNpcAiSessions.get(roomId);
    if (!conversationId) {
      const opening = await livingWorldDirector.requestChatOpening(actorContext);
      conversationId = opening.conversationId;
      groupNpcAiSessions.set(roomId, conversationId);
    }
    const transcript = (room.events || []).filter((event) => event.kind === 'message').map((event) => ({
      role: event.speakerKind === 'npc' ? 'assistant' : 'user',
      speakerId: event.speakerId,
      content: event.speakerKind === 'human' ? `Traveller [${event.speakerId}]: ${event.content}` : event.content,
    }));
    const prompt = messages.map((message) => {
      return `Traveller [${message.speakerId}]: ${message.content}`;
    }).join('\n');
    const result = await livingWorldDirector.requestChatReply(actorContext, prompt, conversationId, null, {
      transcript: transcript.slice(0, -messages.length),
    });
    return { text: result?.reply?.text || result?.text || '', speechSegments: result?.reply?.speechSegments };
  },
  save: () => livingWorldPopulation.livingWorldStore.save(livingWorldPopulation.worldState),
});
multiplayerSession.setConversationService(conversationRoomService);
// Accepted room events survive a page reload even when the participant left
// while storage was unavailable. Replay those host-owned receipts before a
// new room can claim that the world has forgotten the visit.
conversationRoomService.recover().catch((error) => {
  console.warn?.('[wander conversation] journal recovery failed', error);
});

livingWorldPopulation.conversationBridge = {
  isRemote: () => multiplayerSession.role === 'guest' && !!regionSwap?.visiting,
  open: (payload) => multiplayerSession.requestHostConversation('open', payload),
  checkpoint: (payload) => multiplayerSession.requestHostConversation('checkpoint', payload),
  commit: (payload) => multiplayerSession.requestHostConversation('commit', payload, { timeoutMs: 20_000 }),
  close: payload => multiplayerSession.requestHostConversation('close', payload),
  lookup: payload => multiplayerSession.requestHostConversation('lookup', payload),
  interceptKey: (event) => multiplayerConversationClient?.interceptKey?.(event) || false,
};
multiplayerConversationClient = new MultiplayerConversationClient({
  speechPlayer: npcSpeechPlayer,
  session: multiplayerSession,
  identity: multiplayerIdentity,
  director: livingWorldDirector,
  getPlayerPosition: () => controls.rig.position,
  getNpcTarget: () => {
    const actor = livingWorldPopulation.activeNpc;
    if (!actor?.identity?.id) return null;
    const position = actor.avatar?.root?.position;
    const distance = position ? Math.hypot(position.x - controls.rig.position.x, position.z - controls.rig.position.z) : Infinity;
    return distance <= 9 ? { kind: 'npc', npcId: actor.identity.id, distance } : null;
  },
  getHumanTarget: (position) => {
    const target = multiplayerAvatars.nearest(position, 9);
    return target ? { kind: 'human', ...target } : null;
  },
  getProfile: (playerId) => multiplayerSession.playerProfiles.get(playerId) || null,
  onOpen: (room) => {
    if (room?.npc?.id) livingWorldPopulation.reserveRemoteDialogue(room.npc.id, room.roomId);
    beginNpcChat();
  },
  onClose: (room) => {
    discardGroupNpcSession(room?.roomId);
    if (room?.aiConversationId) livingWorldDirector.discardConversation?.(room.aiConversationId);
    if (room?.npc?.id && multiplayerSession.role !== 'host') {
      livingWorldPopulation.releaseRemoteDialogue(room.npc.id, room.roomId);
    }
    finishMultiplayerChat();
  },
  onStatus: (message) => { if (message) setMultiplayerStatus(message); },
});
// The station keeper is the diegetic ticket desk. The public board only pins a
// destination; the keeper issues the ticket once the player asks at the
// platform, preserving the ordinary single-player start when no destination
// was selected.
window.addEventListener('keydown', (event) => {
  if (event.code !== 'KeyI' || event.repeat || !controls.enabled || renderer.xr.isPresenting) return;
  // The ticket desk is only a desk while there is a journey to sell. With direct
  // travel the board itself is the door, and a keeper who answers "I" by pinning
  // a destination nothing will act on is worse than one who says nothing.
  if (!DIEGETIC_TRAVEL) return;
  const target = event.target;
  const tag = target?.tagName?.toLocaleLowerCase();
  if (target?.isContentEditable || ['input', 'textarea', 'select', 'button'].includes(tag)) return;
  const keeper = livingWorldPopulation.activeNpc;
  if (!keeper || !/station keeper/i.test(keeper.identity?.role || '')) {
    setMultiplayerStatus('find the station keeper to ask for a ticket');
    return;
  }
  const distance = Math.hypot(
    keeper.avatar.root.position.x - controls.rig.position.x,
    keeper.avatar.root.position.z - controls.rig.position.z,
  );
  if (distance > 5) {
    setMultiplayerStatus('move closer to the station keeper');
    return;
  }
  if (!multiplayerDepartureSelection) {
    multiplayerSession.refreshDepartures();
    setMultiplayerStatus('the keeper checks the departures board…');
    return;
  }
  try {
    multiplayerSession.selectDeparture(multiplayerDepartureSelection);
    multiplayerSession.pinDestination(multiplayerDepartureSelection);
    multiplayerSession.requestVisit();
    setMultiplayerStatus(`the keeper issues a ticket for ${multiplayerDepartureSelection.regionName}`);
  } catch (error) {
    setMultiplayerStatus(`ticket desk unavailable · ${error.message}`);
  }
  event.preventDefault();
});
// The return ticket is another station-keeper request, exposed as a compact
// keyboard affordance so a visitor is never stranded in a hosted region while
// the host remains free to keep playing. The same method is available through
// `window.__wander.multiplayer.requestReturnHome()` for UI integrations.
window.addEventListener('keydown', (event) => {
  if (event.code !== 'KeyH' || event.repeat || renderer.xr.isPresenting) return;
  const target = event.target;
  const tag = target?.tagName?.toLocaleLowerCase();
  if (target?.isContentEditable || ['input', 'textarea', 'select', 'button'].includes(tag)) return;
  if (multiplayerSession.ticket?.phase !== 'visit-active') return;
  const keeper = livingWorldPopulation.activeNpc;
  if (!keeper || !/station keeper/i.test(keeper.identity?.role || '')) {
    setMultiplayerStatus('find the station keeper to ask for a return ticket');
    return;
  }
  const distance = Math.hypot(
    keeper.avatar.root.position.x - controls.rig.position.x,
    keeper.avatar.root.position.z - controls.rig.position.z,
  );
  if (distance > 5) {
    setMultiplayerStatus('move closer to the station keeper');
    return;
  }
  if (multiplayerSession.requestReturnHome()) event.preventDefault();
});
// Settlements share the canonical living-world state and the same walkable
// surface as station residents. Deterministic plans are streamed as needed;
// only household, portal, routine, and evolution deltas enter the save.
const structureCollision = new StructureCollisionIndex(() => livingWorldPopulation.worldState);
animals.setStructureCollision(structureCollision);
rain.setRoofProvider(out => {
  structureCollision.collectRainCovers(out);
  regionalRailwayService.collectRainCovers(out);
  interregionalTrain.collectRainCovers(out);
});
controls.setObstacleResolver(structureCollision);
// Every tower cell is a whole site: the ruined drum, and at the larger scales a
// curtain, a hall and a way down. This stream owns all of it — the stones, the
// colliders (which the watchtower never had), and the walkable surfaces.
const keepUndercrofts = new KeepUndercroftRegistry();
const fortifiedOutposts = new FortifiedOutpostStream(scene, world, {
  walkableSurface, collisionIndex: structureCollision, dungeons: keepUndercrofts,
});
// The undercrofts a keep publishes are caves, so the cave runtime carves and
// lights them. It would never find them on its own: its own placement keeps
// caves well clear of landmarks, which is exactly where these are.
cave.setDungeonAnchorSource(keepUndercrofts);

// Being unable to walk is never the right end state.
//
// Travel takes the input lock and hands the release to a condition somewhere
// else — terrain finishing, a train arriving. When that condition does not come,
// the old code left the player standing still with no explanation and no way out
// but a reload. The deadline on each lock lands here: control comes back, the
// half-finished journey is abandoned rather than left pending, and the status
// line says which wait gave up so the failure is legible instead of mysterious.
controls.onInputLockExpired = (reason) => {
  controls.enabled = true;
  if (regionSwap?.loading) regionSwap.loading = false;
  console.warn(`[travel] released the input lock · ${reason || 'unknown wait'} did not complete`);
  setMultiplayerStatus(`${reason || 'that journey'} did not complete · you can walk again`);
};
const mobilitySettlementCatalog = new Map();
const npcLocalWalkCache = new Map();
const npcMobilityExecutionErrors = new Map();
let npcMobilityPresentation = null;
let npcJourneyLanterns = null;

function npcCommunityDialogueContext(npc, origin) {
  if (!livingWorldPopulation.features.npcCommunityKnowledgeEnabled) return {};
  try {
    const community = buildNpcCommunityContext({
      state: livingWorldPopulation.worldState,
      speakerId: npc?.id,
      settlementPlans: mobilitySettlementCatalog,
      speakerPosition: origin,
    });
    const context = npcWhereaboutsContext({ state: livingWorldPopulation.worldState,
      community, speakerId: npc.id, settlementPlans: mobilitySettlementCatalog, origin });
    // Game-side only. pointPlaces never reaches the model: the directory it is
    // derived from is already in the prompt, and this exists so a line about
    // where a neighbour lives has something real to aim an arm at.
    return { ...context, pointPlaces: communityPointPlaces(context.homeCommunity, origin) };
  } catch {
    // Legacy station travellers do not necessarily have canonical household
    // residence yet. Missing authoritative links remain missing, not guessed.
    return {};
  }
}
const settlementSystem = new SettlementSystem(
  scene, world, walkableSurface, livingWorldPopulation.worldState, structureCollision,
  {
    isActorInDialogue: (actorId) => livingWorldPopulation.isTalkingTo(actorId),
    getResidentAppointment: (actorId) => courierRuntime?.residentAppointment?.(actorId) || null,
    // Walking into someone's home: a courier with post for the house is half expected.
    getHomeVisitErrand: (actorId, household) => courierRuntime?.homeVisitErrand?.(actorId, household) || null,
    isPlayerBusy: () => livingWorldPopulation.dialogueOpen || !!courierRuntime?.welcomeApproach,
    onHomeVisit: (event) => onResidentHomeVisit(event),
    getSpeechPerformance: npcSpeechPerformance,
    vegetationLibrary: library,
    onPlanActivated: (plan, population) => recordMobilitySettlementPlan(plan, population),
  },
);
landmarks.configureTraversal({ walkableSurface, collisionIndex: structureCollision, lighting: settlementSystem.lighting, residents: settlementSystem });
// Share the settlement's geometry and material caches: a visitor is built from
// the same parts as a villager, and a second library would duplicate all of it.
multiplayerAvatars.assets = settlementSystem.npcAssets;
livingWorldPopulation.setExternalActorsProvider(() => settlementSystem.interactiveActors());
const liveMemoryAI = new OpenRouterLivingWorldAI();
const liveEncounterBridge = new NpcLiveEncounterBridge(livingWorldPopulation, {
  isGuest: () => isVisitingGuest(),
  synthesize: async (context, transcript, conversationId) => {
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 30000);
    try { return await liveMemoryAI.synthesizeChat(conversationId, { context, transcript, signal: controller.signal, compactLevel: 2 }); }
    finally { clearTimeout(timer); }
  },
});
const liveCaptions = document.createElement('div');
liveCaptions.id = 'npc-live-captions'; liveCaptions.setAttribute('aria-live', 'polite');
liveCaptions.style.cssText = 'display:none;position:fixed;left:24px;bottom:72px;z-index:12;max-width:min(540px,calc(100vw - 48px));padding:14px 18px;border-radius:14px;background:rgba(13,25,22,.88);color:#e9f0e4;font:16px/1.45 system-ui;pointer-events:none;white-space:pre-line';
document.body.append(liveCaptions);
let liveCaptionLine = '';
function liveVoiceAvailable() {
  return !liveVoicePauseReason();
}
function liveVoicePauseReason() {
  const xrPresenting = renderer.xr.isPresenting;
  return npcLiveVoicePauseReason({ started, ready, uiState: desktopUiState,
    bookOpen: courierRuntime?.ui?.isOpen,
    dialogueOpen: livingWorldPopulation.dialogueOpen,
    remoteConversation: multiplayerConversationClient?.current,
    documentVisible: document.visibilityState === 'visible', xrPresenting,
    xrVisibility: renderer.xr.getSession()?.visibilityState });
}
function syncLiveVoiceAvailability() {
  if (npcLiveVoice?.enabled) {
    const reason = liveVoicePauseReason();
    npcLiveVoice.setPaused(Boolean(reason), reason || 'Voice paused');
  }
}
npcLiveVoice = new NpcLiveVoiceController({
  getActors: () => [...livingWorldPopulation.actors, ...(livingWorldPopulation.getExternalActors?.() || [])],
  getPlayer: () => controls.rig.position,
  isAvailable: liveVoiceAvailable,
  eligible: actor => !livingWorldPopulation.isTalkingTo(actor.identity.id),
  openEncounter: (actor, id) => liveEncounterBridge.open(actor, id),
  closeEncounter: encounter => liveEncounterBridge.close(encounter),
  checkpointEncounter: encounter => liveEncounterBridge.checkpoint(encounter),
  lookupContext: (encounter, query) => liveEncounterBridge.lookup(encounter, query),
  onGesture: (encounter, cue, duration) => {
    if (cue.place) {
      livingWorldPopulation.pointOut(encounter.actor, cue.place, Math.min(4.5, duration));
      livingWorldPopulation.speechPointActor = encounter.actor;
    }
  },
  onInterrupt: id => livingWorldPopulation.cancelSpeechPerformance(id),
  onEnabledChange: value => { livingWorldSetting.liveVoiceEnabled = value; liveCaptions.style.display = value ? 'block' : 'none'; },
  onStatus: status => {
    livingWorldSetting.liveVoiceStatus = status;
    liveCaptions.textContent = `${status}${liveCaptionLine ? '\n' + liveCaptionLine : ''}`;
  },
  onTranscript: ({ npc, role, text }) => {
    liveCaptionLine = `${role === 'user' ? 'You' : npc.name}: ${text.slice(-500)}`;
    liveCaptions.textContent = `${livingWorldSetting.liveVoiceStatus}\n${liveCaptionLine}`;
  },
});
function setNpcLiveVoiceEnabled(value) {
  livingWorldSetting.liveVoicePreferred = Boolean(value);
  try { localStorage.setItem('wander.livingWorld.liveVoice', String(Boolean(value))); } catch { /* storage unavailable */ }
  applyNpcLiveVoice(value);
}
function applyNpcLiveVoice(value) {
  if (value) {
    npcSpeechPlayer.stop();
    if (livingWorldPopulation.dialogueOpen) requestNpcChatClose();
  }
  liveCaptionLine = '';
  npcLiveVoice.setEnabled(value);
  syncLiveVoiceAvailability();
}
document.addEventListener('visibilitychange', () => {
  syncLiveVoiceAvailability();
});
window.addEventListener('pagehide', () => npcLiveVoice.setEnabled(false));
// The living world saves every few seconds in idle time; leaving or hiding the
// page saves it at once so nothing since the last save is lost.
const flushLivingWorld = () => { try { livingWorldPopulation.saveLivingWorldState(true); } catch { /* best effort */ } };
window.addEventListener('pagehide', flushLivingWorld);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushLivingWorld();
});
settlementSystem.setInteractionRequester((intent = {}) => {
  if (!isVisitingGuest() || !intent.kind) return false;
  return multiplayerSession.sendIntent(intent.kind, {
    portalId: intent.portalId,
  });
});

function findActivePortal(portalId) {
  for (const current of settlementSystem.active.values()) {
    for (const building of current.plan.buildings || []) {
      const portal = (building.portals || []).find((candidate) => candidate.id === portalId);
      if (portal) return { portal, building };
    }
  }
  return null;
}

function applyVisitorInteraction({ intent, playerId } = {}) {
  if (multiplayerSession.role !== 'host' || intent?.kind !== 'portal-open') return false;
  const visitor = multiplayerAuthority.visitors.get(playerId);
  const target = findActivePortal(intent.portalId);
  if (!visitor?.pose || !target) return false;
  const point = portalWorldPoint(target.building, target.portal);
  if (!point || Math.hypot(point.x - visitor.pose.x, point.z - visitor.pose.z) > 4.5) return false;
  const result = requestPortal(livingWorldPopulation.worldState, target.portal, playerId);
  if (!result.accepted) return false;
  // Publish immediately so the accepted door state is part of the same
  // authoritative stream as the intent receipt; the next render tick will
  // continue carrying its opening progress.
  multiplayerSession.publishSharedWorld(captureSharedWorldState(), Date.now(), { force: true });
  return true;
}

/**
 * The settlement standing at this point and why it is there, or null.
 *
 * Reads `settlementSystem.summaries`, which the streamer already refreshes on
 * its own cadence, so this is a walk over a handful of nearby sites rather than
 * a fresh spatial query. `within` scales the halo: a resident belongs to their
 * village wherever in it they are standing, but the HUD should not name a place
 * you are still two fields away from.
 *
 * Declared as a function so it hoists above the dialogue-context closure that
 * uses it; `settlementSystem` is only read when that closure actually runs.
 */
function settlementPlaceAt(x, z, within = 1) {
  let best = null, bestDistance = Infinity;
  for (const site of settlementSystem.summaries) {
    const distance = Math.hypot(site.x - x, site.z - z);
    if (distance < site.radius * within && distance < bestDistance) {
      bestDistance = distance;
      best = site;
    }
  }
  return best ? settlementOrigin(world, best) : null;
}

/**
 * Metres for a symbolic living-world place, or null if it cannot be placed.
 *
 * Settlements are the only granularity worth resolving here: interest reaches
 * 1100m and the largest village is 130m across, so which room of which building
 * a resident is standing in cannot change whether they are near the visitor.
 */
function settlementPlaceCoordinates(location) {
  const settlementId = location?.settlementId;
  if (!settlementId) return null;
  // Two registries, because settlements arrive two ways: the catalog holds the
  // station settlements the world is built around, and the streamer's summaries
  // hold the procedural villages currently near the player. A resident of a
  // village nobody is standing in resolves through neither, and is described
  // to visitors as unplaced rather than culled or invented.
  const planned = mobilitySettlementCatalog.get(settlementId);
  if (planned && Number.isFinite(planned.x) && Number.isFinite(planned.z)) {
    return { x: planned.x, y: planned.y, z: planned.z };
  }
  for (const site of settlementSystem.summaries) {
    if (site.id === settlementId) return { x: site.x, y: site.y, z: site.z };
  }
  return null;
}

function recordMobilitySettlementPlan(plan, population = null, station = null) {
  if (!plan?.site?.id) return null;
  const householdIds = new Set((plan.buildings || [])
    .map((building) => building.ownerHouseholdId).filter(Boolean));
  const residentIds = population?.residentIds || Object.values(
    livingWorldPopulation.worldState.households || {},
  ).filter((household) => householdIds.has(household.id))
    .flatMap((household) => household.memberIds || []);
  const stationIndex = Number.isInteger(plan.site.stationIndex)
    ? plan.site.stationIndex : null;
  const record = Object.freeze({
    id: plan.site.id,
    key: plan.site.regionalEntrance.key,
    kind: plan.site.kind,
    x: plan.site.x,
    z: plan.site.z,
    stationId: station?.id || (stationIndex == null ? null : `station-${stationIndex + 1}`),
    stationNodeKey: station?.regionalNodeKey
      || (stationIndex == null ? null : `R${stationIndex}`),
    residentIds: Object.freeze([...new Set(residentIds)].sort()),
    plan,
  });
  mobilitySettlementCatalog.set(record.id, record);
  npcLocalWalkCache.clear();
  return record;
}

// --- quality ------------------------------------------------------------------

const post = createPostFX(renderer, scene, camera);
const ghibliStyle = createGhibliStyle(scene, { post });
let requestedShadowTier = null;
let xrWorldTierActive = null;
const xrWorldDebug = {
  tier: 'desktop inherited',
  geometry: 'waiting for quality tier',
};

function applyWorldRenderTier(tier, { xr = false } = {}) {
  chunkMgr.setWorldRenderTier(tier);
  sky.setViewDistance(tier.viewRadius * CHUNK_SIZE * 0.95);
  farTerrain.setNearField(tier.viewRadius * CHUNK_SIZE);
  water.setNearField(tier.viewRadius * CHUNK_SIZE);
  xrWorldDebug.tier = xr ? tier.label : `desktop ${tier.name}`;
  xrWorldDebug.geometry = xr
    ? xrWorldTierLabel(tier)
    : `${tier.viewRadius * CHUNK_SIZE}m terrain · ${tier.treeRadius * CHUNK_SIZE}m real trees · ${tier.nearRes}² near terrain`;
}

const quality = new QualityManager(renderer, (tier) => {
  post.setSize(window.innerWidth, window.innerHeight); // resync composer to the tier's pixel ratio
  post.setQuality(tier);
  lakeReflection.setQuality(tier);
  grassField.setQuality(tier);
  animals.setQuality(tier);
  rain.setQuality(tier);
  regionalRailwayTrack?.setMasonryRenderProfile({ tier: tier.name });
  applyWorldRenderTier(tier);
  chunkMgr.setShadowsEnabled(tier.shadowSize > 0);
  sky.sun.castShadow = tier.shadowSize > 0;
  requestedShadowTier = tier;
  if (tier.shadowSize > 0 && sky.sun.shadow.mapSize.x !== tier.shadowSize) {
    sky.sun.shadow.mapSize.set(tier.shadowSize, tier.shadowSize);
    if (sky.sun.shadow.map) { sky.sun.shadow.map.dispose(); sky.sun.shadow.map = null; }
  }
  sky.sun.shadow.needsUpdate = tier.shadowSize > 0;
}, QualityManager.guessInitialLevel());

// --- XR Phase-2 visual path -------------------------------------------------
// Construct the additional GPU resources only when an XR session (or explicit
// desktop A/B preview) requests them. Default desktop continues to use its
// existing terrain, grass, shadow layers, quality controller and post stack.
let xrTerrainMaterial = null;
let xrShadowProxies = null;
let xrVisualsActive = false;
let xrVisualPreview = false;
let xrVisualProfile = null;
const xrRuntime = new XRRuntimeGovernor();

function ensureXRVisualSystems() {
  if (!xrTerrainMaterial) xrTerrainMaterial = createXRTerrainMaterial();
  if (!xrShadowProxies) {
    xrShadowProxies = new XRShadowProxySystem(scene, library);
    chunkMgr.shadowProxySystem = xrShadowProxies;
  }
}

function setSunShadowMapSize(size) {
  if (size <= 0 || sky.sun.shadow.mapSize.x === size) return;
  sky.sun.shadow.mapSize.set(size, size);
  if (sky.sun.shadow.map) {
    sky.sun.shadow.map.dispose();
    sky.sun.shadow.map = null;
  }
}

function applyXRRuntimeStage(stage, profile = xrVisualProfile) {
  if (!stage || !profile) return;
  setXRGrassPatchBudget(stage.grassPatchScale);
  const grassPlan = grassField.setXRRuntimeScale(stage.grassMidScale);
  xrTerrainMaterial?.userData.setXRGrassPlan?.(grassPlan);
  chunkMgr.setXRDetailBudget(stage.detailBudget);
  rain.setXRScale(stage.rainScale);
  butterflies.setXRScale(stage.ambientLifeScale);
  fireflies.setXRScale(stage.ambientLifeScale);
  birds.setXRScale(stage.ambientLifeScale);

  // Preserve a shadowed world in every stage. Only cadence falls under load;
  // resolution remains stable to avoid a render-target allocation hitch.
  const baseShadowPolicy = shadowPolicyForTier(`xr-${profile.name}`);
  const shadowHz = Math.max(2,
    Math.round(profile.shadowHz * stage.shadowHzScale));
  requestedShadowTier = {
    name: `xr-${profile.name}-${stage.name}`,
    shadowSize: profile.shadowSize,
    shadowPolicy: { ...baseShadowPolicy, surfaceHz: shadowHz },
  };
  sky.sun.shadow.needsUpdate = true;

  const requestedFoveation = Math.min(0.98,
    profile.foveation + stage.foveationBoost);
  const appliedFoveation = xrPerformance.setRuntimeFoveation(requestedFoveation);
  xrPerformance.setRuntimeStage(stage.label);
  const foveationLabel = appliedFoveation == null
    ? requestedFoveation.toFixed(2) : Number(appliedFoveation).toFixed(2);
  xrPerformance.telemetry.visuals =
    `${stage.label} · ${xrWorldTierActive?.label || 'XR world'} · grass near ${profile.grassBladeBudget.toLocaleString()}/chunk + mid ${grassPlan?.mid.instances.toLocaleString() || '—'} + shader far · ${profile.shadowSize}² @ ${shadowHz} Hz · fov ${foveationLabel}`;
}

function applyXRVisualProfile(profile, { preview = false } = {}) {
  ensureXRVisualSystems();
  xrVisualsActive = true;
  xrVisualPreview = preview;
  xrVisualProfile = profile;
  xrWorldTierActive = xrWorldTierForName(profile.worldTier);
  applyWorldRenderTier(xrWorldTierActive, { xr: true });
  // Weather density is world presentation, not eye-buffer policy. XR High
  // starts from the richer desktop High rain population; the runtime governor
  // still scales it down continuously under pressure.
  rain.setQuality({ name: xrWorldTierActive.rainTier });
  setXRMaterialVariants(true);
  applyXRMaterialVariants(scene, true);
  regionalRailwayTrack?.setMasonryRenderProfile({ xr: true, tier: profile.name });

  grassField.setXRActive(true, profile);
  chunkMgr.setXRGrassActive(true, profile);
  configureXRGrassPatches(true, profile);
  chunkMgr.setTerrainMaterial(xrTerrainMaterial);
  farTerrain.setSurfaceMaterial(xrTerrainMaterial);

  // Only layer-30 proxy casters enter the small, low-rate XR shadow map. Three
  // reserves layers 1/2 for the left/right WebXR cameras, so the proxy layer
  // must stay clear of them or coarse tree crowns leak into one eye.
  chunkMgr.setShadowsEnabled(true);
  xrShadowProxies.setEnabled(true, chunkMgr, landmarks);
  sky.sun.shadow.camera.layers.set(XR_SHADOW_LAYER);
  sky.sun.castShadow = true;
  setSunShadowMapSize(profile.shadowSize);
  xrRuntime.start(profile);
  applyXRRuntimeStage(xrRuntime.stage, profile);
}

function restoreDesktopVisuals({ shadowLayerMask = 1, resumeQuality = false } = {}) {
  if (!xrVisualsActive) return;
  xrVisualsActive = false;
  xrVisualPreview = false;
  xrWorldTierActive = null;
  setXRMaterialVariants(false);
  applyXRMaterialVariants(scene, false);
  regionalRailwayTrack?.setMasonryRenderProfile({ tier: quality.tier.name });
  configureXRGrassPatches(false);
  setXRGrassPatchBudget(1);
  grassField.setXRActive(false);
  chunkMgr.setXRGrassActive(false);
  chunkMgr.setXRDetailBudget(null);
  chunkMgr.setTerrainMaterial();
  farTerrain.setSurfaceMaterial();
  xrShadowProxies?.setEnabled(false, chunkMgr, landmarks);
  rain.setXRScale(1);
  butterflies.setXRScale(1);
  fireflies.setXRScale(1);
  birds.setXRScale(1);
  sky.sun.shadow.camera.layers.mask = shadowLayerMask;
  xrRuntime.stop();
  xrVisualProfile = null;
  xrPerformance.telemetry.visuals = 'Phase 3 inactive';
  xrPerformance.telemetry.runtime = 'inactive';
  if (resumeQuality) {
    quality.setSuspended(false);
    quality.apply();
  }
}

xrRuntime.onChange = ({ stage }) => {
  if (xrVisualsActive) applyXRRuntimeStage(stage);
};
xrPerformance.onSample = (sample) => {
  if (!xrVisualsActive || xrVisualPreview) return;
  xrRuntime.sample(sample);
};

// --- grass shadow snapshot ----------------------------------------------------
// Ordinary scene shadows update at a perceptually smooth 20/30 Hz rather than
// display-frame rate. Grass keeps an even slower double-buffered cache and
// crossfades matrices/textures, preserving the stable shadow edge that fixed
// foliage flicker without copying a 2K/4K RGBA target every few metres.
sky.sun.shadow.autoUpdate = false;
sky.sun.shadow.needsUpdate = true;

let shadowPolicy = shadowPolicyForTier('high');
let activeShadowTierName = '';
let surfaceShadowElapsed = Infinity;
let surfaceShadowForce = true;
let surfaceShadowScheduledLastFrame = false;
let grassSnapshotRequested = true;
let grassShadowAge = Infinity;
let lastGrassSnapX = Infinity, lastGrassSnapZ = Infinity;
let grassShadowTargets = [null, null];
let grassShadowTargetIndex = -1;
let grassShadowMapSize = 0;
let hasGrassSnapshot = false;
let grassShadowBlend = 1;
const grassShadowMatrix = new THREE.Matrix4();
const previousGrassShadowMatrix = new THREE.Matrix4();
const grassShadowInfo = {
  texture: null,
  previousTexture: null,
  matrix: grassShadowMatrix,
  previousMatrix: previousGrassShadowMatrix,
  mapSize: 0,
  packed: true,
  blend: 1,
  range: 0,
  worldSize: 224,
  enabled: false,
};
const canRenderLinearShadowCache = renderer.capabilities.isWebGL2
  && renderer.extensions.has('EXT_color_buffer_float');
const shadowDebug = {
  surface: 'initializing…',
  grass: 'initializing…',
  surfaceUpdates: 0,
  grassUpdates: 0,
};
let shadowStatsElapsed = 0;
let shadowStatsSurface = 0;
let shadowStatsGrass = 0;
const shadowCopyScene = new THREE.Scene();
const shadowCopyCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const shadowCopyMat = new THREE.ShaderMaterial({
  uniforms: {
    uSrc: { value: null },
    uSrcTexel: { value: new THREE.Vector2(1 / 2048, 1 / 2048) },
    uPackedOutput: { value: canRenderLinearShadowCache ? 0 : 1 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float;
    varying vec2 vUv;
    uniform sampler2D uSrc;
    uniform vec2 uSrcTexel;
    uniform float uPackedOutput;
    float unpackDepth(vec4 rgba) {
      const float downscale = 255.0 / 256.0;
      return dot(rgba, downscale / vec4(256.0 * 256.0 * 256.0, 256.0 * 256.0, 256.0, 1.0));
    }
    void main() {
      if (uPackedOutput > 0.5) {
        // Compatibility fallback: retain Three's exact packed representation.
        gl_FragColor = texture2D(uSrc, vUv);
        return;
      }
      // Conservative 2×2 depth reduction keeps narrow branches present when
      // the live 1024/2048 map resolves into the 512/1024 grass cache.
      vec2 h = uSrcTexel * 0.5;
      float d = min(
        min(unpackDepth(texture2D(uSrc, vUv + vec2(-h.x, -h.y))),
            unpackDepth(texture2D(uSrc, vUv + vec2( h.x, -h.y)))),
        min(unpackDepth(texture2D(uSrc, vUv + vec2(-h.x,  h.y))),
            unpackDepth(texture2D(uSrc, vUv + vec2( h.x,  h.y))))
      );
      gl_FragColor = vec4(d, 0.0, 0.0, 1.0);
    }`,
  depthTest: false, depthWrite: false, blending: THREE.NoBlending,
});
shadowCopyMat.toneMapped = false;
shadowCopyScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shadowCopyMat));

function disposeGrassShadowTargets() {
  for (const target of grassShadowTargets) target?.dispose();
  grassShadowTargets = [null, null];
  grassShadowTargetIndex = -1;
  grassShadowMapSize = 0;
  hasGrassSnapshot = false;
  grassShadowBlend = 1;
  grassShadowInfo.texture = null;
  grassShadowInfo.previousTexture = null;
}

function makeGrassShadowTarget(size) {
  const target = new THREE.WebGLRenderTarget(size, size, {
    format: canRenderLinearShadowCache ? THREE.RedFormat : THREE.RGBAFormat,
    type: canRenderLinearShadowCache ? THREE.FloatType : THREE.UnsignedByteType,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthBuffer: false,
    generateMipmaps: false,
  });
  target.texture.colorSpace = THREE.NoColorSpace;
  return target;
}

function applyRequestedShadowQuality() {
  if (!requestedShadowTier || requestedShadowTier.name === activeShadowTierName) return;
  activeShadowTierName = requestedShadowTier.name;
  shadowPolicy = requestedShadowTier.shadowPolicy
    || shadowPolicyForTier(activeShadowTierName);
  disposeGrassShadowTargets();
  surfaceShadowElapsed = Infinity;
  surfaceShadowForce = true;
  surfaceShadowScheduledLastFrame = false;
  grassSnapshotRequested = shadowPolicy.grassSize > 0;
  grassShadowAge = Infinity;
}

function snapshotGrassShadow(playerPos) {
  const map = sky.sun.shadow.map;
  const size = shadowPolicy.grassSize;
  if (!map || !sky.sun.castShadow || size <= 0) return false;
  if (grassShadowMapSize !== size) {
    disposeGrassShadowTargets();
    grassShadowTargets = [makeGrassShadowTarget(size), makeGrassShadowTarget(size)];
    grassShadowMapSize = size;
  }
  const previousIndex = grassShadowTargetIndex;
  const nextIndex = previousIndex < 0 ? 0 : 1 - previousIndex;
  shadowCopyMat.uniforms.uSrc.value = map.texture;
  shadowCopyMat.uniforms.uSrcTexel.value.set(
    1 / sky.sun.shadow.mapSize.x,
    1 / sky.sun.shadow.mapSize.y,
  );
  renderOffscreen(
    renderer, grassShadowTargets[nextIndex], shadowCopyScene, shadowCopyCam,
  );
  if (previousIndex >= 0) previousGrassShadowMatrix.copy(grassShadowMatrix);
  grassShadowMatrix.copy(sky.sun.shadow.matrix);
  grassShadowTargetIndex = nextIndex;
  grassShadowInfo.texture = grassShadowTargets[nextIndex].texture;
  grassShadowInfo.previousTexture = previousIndex >= 0
    ? grassShadowTargets[previousIndex].texture
    : grassShadowTargets[nextIndex].texture;
  if (previousIndex < 0) previousGrassShadowMatrix.copy(grassShadowMatrix);
  grassShadowBlend = previousIndex < 0 ? 1 : 0;
  hasGrassSnapshot = true;
  grassShadowAge = 0;
  lastGrassSnapX = playerPos.x;
  lastGrassSnapZ = playerPos.z;
  grassSnapshotRequested = false;
  shadowStatsGrass++;
  return true;
}

function snapSunShadowCamera(playerPos) {
  const cameraWidth = sky.sun.shadow.camera.right - sky.sun.shadow.camera.left;
  const worldTexel = cameraWidth / Math.max(1, sky.sun.shadow.mapSize.x);
  const snappedX = Math.round(playerPos.x / worldTexel) * worldTexel;
  const snappedZ = Math.round(playerPos.z / worldTexel) * worldTexel;
  const dx = snappedX - sky.sun.target.position.x;
  const dz = snappedZ - sky.sun.target.position.z;
  sky.sun.target.position.x += dx;
  sky.sun.target.position.z += dz;
  sky.sun.position.x += dx;
  sky.sun.position.z += dz;
}

function updateShadowSystem(dt, playerPos) {
  applyRequestedShadowQuality();
  const enabled = sky.sun.castShadow && shadowPolicy.surfaceHz > 0;
  if (!enabled) {
    grassShadowInfo.enabled = false;
    shadowDebug.surface = 'disabled';
    shadowDebug.grass = 'disabled';
    return;
  }
  snapSunShadowCamera(playerPos);
  surfaceShadowElapsed += dt;
  grassShadowAge += dt;
  grassShadowBlend = Math.min(1,
    grassShadowBlend + dt / Math.max(0.01, shadowPolicy.grassFade));

  if (grassSnapshotDue({
    hasSnapshot: hasGrassSnapshot,
    age: grassShadowAge,
    playerX: playerPos.x,
    playerZ: playerPos.z,
    anchorX: lastGrassSnapX,
    anchorZ: lastGrassSnapZ,
    policy: shadowPolicy,
  })) grassSnapshotRequested = true;

  // A map scheduled on the prior animation frame has now been rendered by the
  // main composer. Resolve grass from it before requesting another shadow pass,
  // keeping the two large GPU jobs off the same visual frame.
  let copiedGrass = false;
  if (surfaceShadowScheduledLastFrame) {
    surfaceShadowScheduledLastFrame = false;
    if (grassSnapshotRequested) copiedGrass = snapshotGrassShadow(playerPos);
  }

  if (!copiedGrass && surfaceShadowDue(
    surfaceShadowElapsed,
    shadowPolicy.surfaceHz,
    surfaceShadowForce,
  )) {
    const wasForced = surfaceShadowForce;
    sky.sun.shadow.needsUpdate = true;
    surfaceShadowScheduledLastFrame = true;
    surfaceShadowElapsed = consumeSurfaceShadowInterval(
      surfaceShadowElapsed, shadowPolicy.surfaceHz, wasForced,
    );
    surfaceShadowForce = false;
    shadowStatsSurface++;
  }

  grassShadowInfo.mapSize = grassShadowMapSize;
  grassShadowInfo.packed = !canRenderLinearShadowCache;
  grassShadowInfo.blend = grassShadowBlend;
  grassShadowInfo.range = shadowPolicy.grassRange;
  grassShadowInfo.enabled = hasGrassSnapshot;

  shadowStatsElapsed += dt;
  if (shadowStatsElapsed >= 1) {
    const inv = 1 / shadowStatsElapsed;
    shadowDebug.surfaceUpdates = +(shadowStatsSurface * inv).toFixed(1);
    shadowDebug.grassUpdates = +(shadowStatsGrass * inv).toFixed(2);
    shadowDebug.surface = `${sky.sun.shadow.mapSize.x}² · ${shadowDebug.surfaceUpdates}/s (${shadowPolicy.surfaceHz} cap)`;
    shadowDebug.grass = `${grassShadowMapSize || 0}² ${canRenderLinearShadowCache ? 'R32F' : 'RGBA8'} · ${shadowDebug.grassUpdates}/s · ${Math.round(grassShadowBlend * 100)}% blend`;
    shadowStatsElapsed = 0;
    shadowStatsSurface = 0;
    shadowStatsGrass = 0;
  }
}

const nearbyTrailEdges = [];
const nearestTrail = {};
function jumpToNearestTrail() {
  const p = controls.rig.position;
  trailsAround(world, p.x, p.z, world.seed, 5000, nearbyTrailEdges);
  nearestTrailPoint(nearbyTrailEdges, p.x, p.z, nearestTrail);
  if (!nearestTrail.edgeId) return null;
  controls.place(nearestTrail.x, nearestTrail.z);
  controls.yaw = Math.atan2(-nearestTrail.tangentX, -nearestTrail.tangentZ);
  return { ...nearestTrail };
}

// Stand the player at the landmark end of the nearest cave spur, facing the
// mouth, so the desire line to the cave is right in front of them. Confirms
// trails now lead to caves and gives a quick way to walk one in.
const caveTrailEdges = [];
function jumpToNearestCaveTrail(seaOnly = false) {
  const p = controls.rig.position;
  trailsAround(world, p.x, p.z, world.seed, 9000, caveTrailEdges);
  let best = null, bd = Infinity;
  for (const edge of caveTrailEdges) {
    if (!edge.toCave) continue;
    if (seaOnly && edge.toCave.kind !== 'sea-cave') continue;
    const d = (edge.toCave.x - p.x) ** 2 + (edge.toCave.z - p.z) ** 2;
    if (d < bd) { bd = d; best = edge; }
  }
  if (!best) {
    locationActions.current = `no ${seaOnly ? 'sea-cave cliff path' : 'cave trail'} within ~9 km`;
    return null;
  }
  // Approach from the landmark end (opposite the mouth) so the whole spur reads.
  const startX = best.caveEnd === 'to' ? best.curve.startX : best.curve.endX;
  const startZ = best.caveEnd === 'to' ? best.curve.startZ : best.curve.endZ;
  return placeDebugLocation({
    x: startX, z: startZ,
    tangentX: best.toCave.x - startX, tangentZ: best.toCave.z - startZ,   // face the mouth
  }, `${best.cliffPath ? 'cliff path to sea cave' : 'cave trail'}: ${best.routeClass}`);
}

// --- spawn: find a high mountain summit and stand the player on top ----------

// The initial regional water request commits a 3x3 plan window around its
// active region. Keep ordinary startup work inside that centre region so the
// first railway/trail setup cannot select a point that immediately triggers a
// second water window. Explicit feature previews retain their wider lab view.
const STARTUP_SPAWN_MARGIN = 256;
function committedStartupRegionBounds(margin = STARTUP_SPAWN_MARGIN) {
  if (explicitPreview) return null;
  const active = hydrologyStream?.active;
  const regionX = Number.isSafeInteger(active?.regionX) ? active.regionX : 0;
  const regionZ = Number.isSafeInteger(active?.regionZ) ? active.regionZ : 0;
  const minX = regionX * BASIN_REGION_SIZE, minZ = regionZ * BASIN_REGION_SIZE;
  return {
    minX: minX + margin, minZ: minZ + margin,
    maxX: minX + BASIN_REGION_SIZE - margin,
    maxZ: minZ + BASIN_REGION_SIZE - margin,
  };
}

function pointInBounds(x, z, bounds, margin = 0) {
  return !!bounds && x >= bounds.minX + margin && x < bounds.maxX - margin
    && z >= bounds.minZ + margin && z < bounds.maxZ - margin;
}

function drySafeLanding(x, z, maxSlope = 0.44) {
  const site = world.biomeAt(x, z);
  return site.h > 0.55 && site.slope <= maxSlope && !world.riverAt(x, z).wet ? site : null;
}

function insidePreparedWaterWindow(x, z, margin = 0) {
  return !hydrologyStream || hydrologyStream.contains(x, z, margin);
}

function findSummitSpawn() {
  const bounds = committedStartupRegionBounds();
  // The component lab deliberately keeps its established wide summit search.
  // Normal startup gets a small deterministic grid: enough coverage for a
  // scenic shoulder without millions of synchronous terrain queries.
  let best = bounds
    ? { x: (bounds.minX + bounds.maxX) * 0.5, z: (bounds.minZ + bounds.maxZ) * 0.5, score: -Infinity }
    : { x: 0, z: 0, score: -Infinity };
  if (bounds) {
    const step = 192;
    let dryFallback = null;
    for (let z = bounds.minZ; z < bounds.maxZ; z += step) {
      for (let x = bounds.minX; x < bounds.maxX; x += step) {
        const b = world.biomeAt(x, z);
        if (b.h <= 0.55 || world.riverAt(x, z).wet) continue;
        if (!dryFallback || b.slope < dryFallback.slope) dryFallback = { x, z, slope: b.slope };
        if (b.slope > 0.5) continue;
        const score = b.h - b.slope * 60;
        if (score > best.score) best = { x, z, score };
      }
    }
    // Keep an all-steep but dry centre region usable rather than falling back
    // to the old origin, which may be a lake or ocean in a generated world.
    if (best.score === -Infinity && dryFallback) best = { ...dryFallback, score: -dryFallback.slope * 60 };
  } else {
    // Spiral-scan a wide area for the highest point that isn't a sheer cliff
    // face (prefer high AND fairly flat — a summit or shoulder, not a wall).
    for (let r = 200; r < 20000; r += 140) {
      const steps = Math.max(6, Math.floor(r / 70));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2 + r * 0.013;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        const b = world.biomeAt(x, z);
        if (b.slope > 0.5) continue;                 // skip cliff faces
        const score = b.h - b.slope * 60;            // tall, and gentle underfoot
        if (score > best.score) best = { x, z, score };
      }
    }
  }
  // hill-climb to the local summit so the player stands right on the peak
  let x = best.x, z = best.z;
  for (let step = 60; step >= 2; step *= 0.6) {
    let bx = x, bz = z, bh = world.height(x, z);
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      const nx = x + Math.cos(ang) * step, nz = z + Math.sin(ang) * step;
      if (bounds && !pointInBounds(nx, nz, bounds)) continue;
      if (bounds && !drySafeLanding(nx, nz, 0.5)) continue;
      const h = world.height(nx, nz);
      if (h > bh) { bh = h; bx = nx; bz = nz; }
    }
    x = bx; z = bz;
  }
  return { x, z, h: world.height(x, z) };
}

// Begin on an established route so the new network is a discoverable part of
// the walking experience. Select a scenic, gentle, inland section well away
// from either endpoint; retain the old summit search as a robust fallback.
function findTrailSpawn(fallback) {
  const edges = [];
  const bounds = committedStartupRegionBounds();
  const centerX = bounds ? (bounds.minX + bounds.maxX) * 0.5 : 0;
  const centerZ = bounds ? (bounds.minZ + bounds.maxZ) * 0.5 : 0;
  // The square query covers the centre region plus a small edge halo. The
  // candidate filter below is still authoritative for the actual spawn.
  const searchRadius = bounds ? BASIN_REGION_SIZE * 0.5 + 256 : 10000;
  trailsAround(world, centerX, centerZ, world.seed, searchRadius, edges);
  let best = null;
  for (const edge of edges) {
    if (edge.routeClass !== 'primary') continue;
    // The trailhead is a Phase-3 showcase, not merely the highest route point:
    // avoid globally rough edges and crossings that already need a bridge.
    if (edge.meanGrade > 0.11 || edge.maxGrade > 0.55 || edge.bridgeCount > 0) continue;
    const s = edge.segments;
    for (let i = 0; i < s.count; i += 2) {
      const arc = s.arc[i];
      if (arc < 180 || edge.arcLength - arc < 180) continue;
      const x = s.ax[i], z = s.az[i];
      if (bounds && !pointInBounds(x, z, bounds)) continue;
      const biome = world.biomeAt(x, z);
      if (biome.h < 20 || biome.slope > 0.12 || world.riverAt(x, z).wet) continue;
      const score = biome.h - biome.slope * 120
        - edge.meanGrade * 120 - edge.maxGrade * 20 - edge.fordCount * 5;
      if (best && score <= best.score) continue;
      const sl = s.len[i] || 1;
      best = {
        x, z, h: biome.h, score,
        tangentX: s.dx[i] / sl, tangentZ: s.dz[i] / sl,
        edgeId: edge.id,
      };
    }
  }
  return best || fallback;
}

// A regional lake shore is the normal home and trailhead. Reusing the already
// validated target avoids repeating the old wide terrain/trail scans during
// startup; those scans remain available for explicit previews and the bounded
// legacy fallback.
const homeLocation = defaultLakeShoreSpawn || findSummitSpawn();
const homeSurfaceLocation = { x: -4129, z: -809 };
const trailheadLocation = defaultLakeShoreSpawn || findTrailSpawn(homeLocation);
// Spawn on the scenic trailhead itself — no auto-walk to a cave mouth (that
// search picked any cave-bound trail, sea caves included, which read as an
// unwanted relocation).
const spawn = trailheadLocation;
const initialView = explicitPreview
  ? (waterPreviewSpawn(world, window.location.search) || spawn)
  : (defaultLakeShoreSpawn || spawn);
controls.place(initialView.x, initialView.z);
if (initialView.tangentX !== undefined) controls.yaw = Math.atan2(-initialView.tangentX, -initialView.tangentZ);

// The bounded Phase-1 laboratory still proves train motion and passenger
// camera behaviour. The regional system now owns the production alignment,
// earthworks and nearby track streaming; train transfer follows separately.
const railLab = new RailLaboratory(scene, world, controls, {
  near: spawn,
  onBeforeTravel: () => { if (cave.active) cave.exit(); },
});
regionalRailwayTrack = new RegionalRailwayTrack(scene, world, { lighting: settlementSystem.lighting });
regionalRailwayTrack.setMasonryRenderProfile({ tier: quality.tier.name });
const stationDutyRosters = new Map();
let stationDutyContexts = [];
let stationDutyRefreshSnapshot = null;

function refreshCanonicalStationDuty() {
  const result = refreshStationDutyRosters({
    state: livingWorldPopulation.worldState,
    contexts: stationDutyContexts,
    snapshot: stationDutyRefreshSnapshot,
  });
  stationDutyRefreshSnapshot = result.snapshot;
  if (!result.refreshed) return result;
  stationDutyRosters.clear();
  for (const [stationId, roster] of Object.entries(result.rosters)) {
    stationDutyRosters.set(stationId, roster);
  }
  // Remove stale platform owners before settlement streaming rematerializes
  // released residents. Newly assigned actors remain queued until the next
  // population update, so the same canonical person is never visible twice.
  livingWorldPopulation.reconcileCanonicalStationRosters();
  settlementSystem.reconcileCanonicalResidents();
  return result;
}

/**
 * The half-hourly duty refresh, held while the player is mid-conversation.
 *
 * A roster is re-planned every half in-world hour, which at this day length is
 * about twenty-nine real seconds — reliably inside a single conversation.
 * Re-planning moves people between their house and a platform slot, and both
 * populations answer that by disposing whoever moved, which is how a
 * conversation used to end with its speaker deleted and the pointer lock gone.
 *
 * The snapshot is deliberately not advanced here, so the refresh that was owed
 * lands on the first frame after the conversation closes rather than being
 * skipped. Structural callers (a new service plan, a feature toggle) still call
 * refreshCanonicalStationDuty directly: those rebuild the population anyway.
 */
function refreshCanonicalStationDutyUnlessTalking() {
  if (livingWorldPopulation.dialoguePartnerId()) return null;
  return refreshCanonicalStationDuty();
}

const regionalRailwayService = new RegionalRailwayService(scene, world, controls, {
  // Route train sounds through the soundscape's master (limiter included)
  // once it has started; the rail audio falls back to the destination if not.
  audioBus: () => audio.master,
  onBeforeTravel: () => {
    if (railLab.riding) railLab.leave(false);
    if (cave.active) cave.exit();
  },
  // Read-only: the living-world mobility coordinator owns reservations and
  // transitions; the train renderer only asks which authored seats are free.
  passengerManifestProvider: (runId) => (
    isVisitingGuest() ? railPublicPassengerManifest(sharedWorldPresentation?.state?.entities, runId)
      : livingWorldPopulation.worldState.features?.npcRailTravelEnabled
      ? railVehiclePassengerManifest(livingWorldPopulation.worldState, runId)
      : null
  ),
  npcDoorHoldProvider: (runId) => Object.values(
    livingWorldPopulation.worldState.entities || {},
  ).some((entity) => {
    const transfer = entity?.activity?.executor?.railTransfer;
    return sameRailVehicle(transfer?.runId, runId)
      && ['crossing-in', 'crossing-out'].includes(transfer.phase);
  }),
  // The renderer advances the existing pure timetable, but the living-world
  // state owns its durable checkpoint. This prevents a streamed plan refresh
  // from reusing a reset run ID for a different passenger journey.
  scheduleSnapshotProvider: (serviceId) => (
    livingWorldPopulation.worldState.features?.npcRailTravelEnabled
      ? railServiceSnapshot(livingWorldPopulation.worldState, serviceId)
      : null
  ),
  onScheduleSnapshot: (serviceId, snapshot) => {
    if (!livingWorldPopulation.worldState.features?.npcRailTravelEnabled) return;
    persistRailServiceSnapshot(livingWorldPopulation.worldState, serviceId, snapshot);
  },
});
interregionalTrain.setConflictProvider(() => !!regionalRailwayService.riding);
multiplayerSession.configureTravel({
  originStationProvider: () => regionalRailwayService.stations,
  destinationStationsProvider: () => regionalRailwayService.stations,
  hostPositionProvider: () => ({ ...controls.rig.position, yaw: controls.yaw }),
  railwayLayoutProvider: () => captureRailwayLayout(regionalRailway),
  landscapeProvider: arrival => {
    const active = hydrologyStream?.active;
    if (!active || Math.floor(arrival?.arrivalStationX / 4096) !== active.regionX
      || Math.floor(arrival?.arrivalStationZ / 4096) !== active.regionZ) {
      throw new Error('The host is preparing this valley. Please try the visit again shortly.');
    }
    return createWaterAgreement(world.seed, active.regionX, active.regionZ, world.waterField.plans);
  },
});
function ensureHomeOrigin() {
  if (courierMode) return multiplayerIdentity.homeOrigin;
  if (multiplayerIdentity.homeOrigin || !regionalRailwayService.stations.length) return multiplayerIdentity.homeOrigin;
  const homeStation = regionalRailwayService.stations[0];
  Object.assign(multiplayerIdentity, updateIdentityHomeOrigin(multiplayerIdentity, {
    regionId: multiplayerSession.region.regionId,
    stationId: homeStation.id || `station:${homeStation.index ?? 0}`,
    stationName: homeStation.name || `Station ${Number(homeStation.index || 0) + 1}`,
    settlementId: `station-settlement:${homeStation.index ?? 0}`,
  }));
  multiplayerSession.updateProfile(multiplayerIdentity);
  return multiplayerIdentity.homeOrigin;
}
ensureHomeOrigin();
// Itinerary travellers keep one world-space avatar while walking, boarding,
// riding and alighting. The train's former seat-only renderer stays disabled.
const regionalRailway = new RegionalRailwayPreview(scene, world, controls, {
  center: spawn,
  seed: world.seed,
  // A compact regional loop kept near spawn so a station is discoverable on
  // foot and the passenger service is rideable without debug teleports.
  radius: 1500,
  searchRadius: 1200,
  onBeforeTravel: () => {
    if (railLab.riding) railLab.leave(false);
    if (regionalRailwayService.riding) regionalRailwayService.leave(false);
    if (cave.active) cave.exit();
  },
  onAfterTravel: resumeDesktopAfterStationTravel,
  onTerrainPlan: (spec) => {
    if (spec && cave.active) cave.exit();
    if (!chunkMgr.setRailwayTerrain(spec)) return;
    farTerrain.needsRebuild = true;
    grassField.invalidateTerrain();
  },
  onTrackPlan: (plan) => regionalRailwayTrack.setPlan(plan),
  onTrackVisibility: (visible) => regionalRailwayTrack.setEnabled(visible),
  onServicePlan: (plan) => {
    const firstServicePresentation = !regionalRailwayService.schedule;
    stationDutyContexts = [];
    let villages = 0;
    // Lay the station villages out now, while the world is still generating.
    // Left to first touch this lands inside grass refresh on the main thread,
    // which is a hitch on approach to a village rather than a pause nobody is
    // present for. Same reasoning as the nav graph above.
    if (plan) {
      const started = performance.now();
      villages = warmStationSettlementPlans(world, world.seed, {
        // Station-village people exist before their geometry streams in. With
        // the rollout flag disabled this is a no-op, preserving legacy saves.
        onPlan: (settlementPlan) => {
          const population = activateSettlementResidents(
            settlementPlan, livingWorldPopulation.worldState,
          );
          const stationIndex = settlementPlan.site.stationIndex;
          const station = plan.stations.find((candidate) => candidate.index === stationIndex)
            || plan.stations[stationIndex];
          recordMobilitySettlementPlan(settlementPlan, population, station || null);
          if (!population.activated || !station) return;
          stationDutyContexts.push({
            stationId: station.id,
            settlementId: settlementPlan.site.id,
            residentIds: population.residentIds,
          });
        },
      });
      if (villages) {
        console.info(`[settlements] ${villages} station villages laid out`
          + ` in ${Math.round(performance.now() - started)}ms`);
      }
    }
    livingWorldPopulation.setStationRosterProvider(
      (station) => stationDutyRosters.get(station.id) ?? null,
    );
    if (!isVisitingGuest()) refreshCanonicalStationDuty();
    regionalRailwayService.setPlan(plan);
    livingWorldPopulation.setPlan(plan);
    if (courierMode && !courierRuntime?.prepared) navGraph = null;
    ensureNavGraph();
    if (courierMode && plan) courierRuntime?.prepare(plan);
    if (plan && !isVisitingGuest()) updateNpcRailTraffic(firstServicePresentation);
    beginAtNearestStation(plan);
  },
});

/**
 * Put the traveller on a platform, because that is what the door promises.
 *
 * The opening screen is a departures hall and its button says "begin at
 * station", but the spawn was still the scenic trailhead the screen replaced —
 * measured at 850m from the nearest platform on this world, a ten minute walk in
 * an unmarked direction. The station keeper is the ticket desk for every visit
 * to another region, so that walk sat in front of the whole feature.
 *
 * Only before the first step is taken, and never during a region swap: an
 * arriving visitor is placed at their ticketed platform by the swap itself, and
 * moving them again would overrule the ticket. The railway plan does not exist
 * until it is generated a moment after the terrain settles, which is why this
 * runs from the plan rather than beside the original placement.
 */
function beginAtNearestStation(plan) {
  if (world.waterField) return;
  if (started || regionSwap?.loading || regionSwap?.visiting) return;
  const stations = plan?.stations || [];
  if (!stations.length) return;
  const from = controls.rig.position;
  let nearest = -1, nearestDistance = Infinity;
  for (let index = 0; index < stations.length; index++) {
    const candidate = stations[index];
    const tangentX = Number(candidate?.tangentX) || 0;
    const tangentZ = Number(candidate?.tangentZ) || 0;
    const tangentLength = Math.hypot(tangentX, tangentZ);
    if (!tangentLength || !Number.isFinite(Number(candidate?.x)) || !Number.isFinite(Number(candidate?.z))) continue;
    // Match RegionalRailwayPreview.jumpToStation: the player stands seven
    // metres to the platform side of the authored station centre. Validate
    // that exact landing point before allowing startup relocation.
    const landingX = candidate.x + tangentZ * 7;
    const landingZ = candidate.z - tangentX * 7;
    if (!insidePreparedWaterWindow(landingX, landingZ, 64) || !drySafeLanding(landingX, landingZ)) continue;
    const distance = Math.hypot(candidate.x - from.x, candidate.z - from.z);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = index;
    }
  }
  if (nearest < 0) return;
  // Reuses the platform placement the station jump already gets right: seven
  // metres off the centreline, turned to face the track.
  const station = regionalRailway.jumpToStation(nearest);
  console.info(`[start] beginning at ${station?.name || `station ${nearest + 1}`}`);
  return station;
}

// The landmark network travellers walk, built once.
//
// Gathered at TRAVEL scale rather than streaming scale, which is not a tuning
// choice: trailsAround returns edges touching the query area, so a small radius
// omits every link to a landmark just outside it. Measured on this world, a 5km
// gather sees 11 landmarks in 3 disconnected pieces while a 20km gather sees 272
// with 96% of them mutually reachable. A traveller routed on the cheap graph
// would be stranded by an artifact of the query radius rather than by the world.
//
// It costs a few hundred milliseconds, paid once while the world is still
// generating, which is the moment nobody is walking anywhere.
// In-world hours since the previous frame, taken from the sky's own time (0..1
// across a day) and handling the wrap at midnight.
let lastSkyTime = null;
function wrappedSkyHours(time) {
  if (lastSkyTime === null) { lastSkyTime = time; return 0; }
  let delta = time - lastSkyTime;
  if (delta < -0.5) delta += 1;      // midnight wrap
  lastSkyTime = time;
  return Math.max(0, delta) * 24;
}

const NAV_GRAPH_RADIUS = 20000;
let navGraph = null;
let navEdgesById = new Map();
function ensureNavGraph() {
  if (navGraph) return navGraph;
  const started = performance.now();
  const navEdges = [];
  trailsAround(world, controls.rig.position.x, controls.rig.position.z,
    world.seed, NAV_GRAPH_RADIUS, navEdges);
  navEdgesById = new Map(navEdges
    .filter((edge) => edge?.id)
    .map((edge) => [edge.id, edge]));
  navGraph = buildNavGraph(navEdges);
  livingWorldPopulation.setNavGraph(navGraph);
  livingWorldPopulation.setRouteActionAnchors(navEdges);
  console.info(`[nav] ${navGraph.nodes.size} landmarks, ${navGraph.edgeCount} trails`
    + ` in ${Math.round(performance.now() - started)}ms`);
  return navGraph;
}

// A region swap deliberately keeps the `World` object identity intact. Every
// renderer and gameplay system already holds that object, so replacing its
// seeded noise fields in place lets the active scene become a different world
// without rebuilding the app shell or the camera.
regionSwap = {
  visiting: false,
  loading: false,
  regionId: multiplayerSession.region.regionId,
  regionName: 'Home region',
  homeSeed: world.seed,
  homeState: livingWorldPopulation.worldState,
  homeStore: livingWorldPopulation.livingWorldStore,
  homeLandscape: null,
  homeRailCenter: { ...regionalRailway.requestedCenter },
  homeStation: null,
  arrivalStation: null,
};

function stationForDeparture(stations, position) {
  const current = position || controls.rig.position;
  return [...(stations || [])]
    .filter((station) => Number.isFinite(Number(station.x)) && Number.isFinite(Number(station.z)))
    .sort((a, b) => Math.hypot(Number(a.x) - current.x, Number(a.z) - current.z)
      - Math.hypot(Number(b.x) - current.x, Number(b.z) - current.z))[0]
    || {
      id: 'platform', name: 'Platform', x: current.x, y: current.y, z: current.z,
    };
}

function transitStation(station, fallback = {}) {
  return {
    id: String(station?.id || fallback.id || 'platform'),
    name: String(station?.name || fallback.name || 'Platform'),
    x: Number(station?.x ?? fallback.x) || 0,
    y: Number(station?.formationY ?? station?.y ?? fallback.y) || 0,
    z: Number(station?.z ?? fallback.z) || 0,
  };
}

function materializeGuestWorldState(record) {
  if (!record?.state || typeof record.state !== 'object') return null;
  const targetSeed = Number(record.worldSeed) || Number(record.state.worldSeed) || world.seed;
  const projected = record.state;
  const next = normalizeLivingWorldState(projected, {
    worldSeed: targetSeed,
    playerId: multiplayerIdentity.playerId,
    playerName: 'Traveller',
  });
  // These fields are intentionally outside the private living-world ledger:
  // they are the host's public projection and are safe for visitor systems to
  // read. Public narrative facts become the guest's local read-only graph so
  // station dialogue can answer about this region rather than a fresh local
  // seed.
  next.regionFacts = clonePlain(projected.regionFacts || {});
  next.publicProjections = clonePlain(projected.publicProjections || {});
  next.publicKnowledgeGraph = clonePlain(projected.publicKnowledgeGraph || { version: 1, facts: {} });
  next.narrativeFacts = clonePlain(projected.publicKnowledgeGraph?.facts || {});
  next.worldSeed = targetSeed;
  if (targetSeed === world.seed && regionSwap.visiting) next.worldGeneration = worldGenerationFor(world);
  next.revision = Number.isInteger(record.revision) ? record.revision : next.revision;
  next.sharedWorld = clonePlain(projected.sharedWorld || {});
  return next;
}

function applyGuestWorldState(record) {
  const next = materializeGuestWorldState(record);
  if (!next || !regionSwap?.visiting || regionSwap.regionId !== record.regionId) return next;
  const current = livingWorldPopulation.worldState;
  // A visitor projection is intentionally interest-scoped. Replacing the
  // entire ledger would turn an entity that simply walked out of range into a
  // deletion and would also replace renderer references held by active NPCs.
  // Merge public branches and retain previously seen entities as an offline
  // cache; the shared read model below is what decides which of them is drawn.
  for (const [key, value] of Object.entries(next)) {
    if (key === 'entities') continue;
    current[key] = value;
  }
  current.entities = { ...(current.entities || {}), ...(next.entities || {}) };
  // Keep the host authority's pointer aligned if the player later opens this
  // region for another visit after returning home.
  multiplayerAuthority.state = current;
  applySharedWorldPresentation(record.state?.sharedWorld || next.sharedWorld, record);
  return current;
}

function clonePlain(value) {
  try { return structuredClone(value); } catch { return JSON.parse(JSON.stringify(value)); }
}

function isVisitingGuest() {
  return multiplayerSession.role === 'guest' && !!regionSwap?.visiting;
}

function applySharedWorldPresentation(shared, record = {}) {
  if (!shared || typeof shared !== 'object') return null;
  sharedWorldPresentation = {
    state: clonePlain(shared),
    receivedAt: Number(record.receivedAt) || Date.now(),
  };
  const clock = sharedWorldPresentation.state.clock;
  if (clock && isVisitingGuest()) {
    const dayIndex = Math.max(0, Number(clock.dayIndex) || 0);
    if (sky.dayIndex !== dayIndex) sky.day = sky.rollDay(dayIndex);
    sky.dayIndex = dayIndex;
    sky.time = ((Number(clock.time) || 0) % 1 + 1) % 1;
    sky._prevTime = sky.time;
    livingWorldPopulation.worldState.clock = {
      ...(livingWorldPopulation.worldState.clock || {}),
      worldHours: Math.max(0, Number(clock.worldHours) || 0),
      activeSeconds: Math.max(0, Number(clock.activeSeconds) || 0),
    };
  }
  if (!isVisitingGuest()) return sharedWorldPresentation;
  const state = sharedWorldPresentation.state;
  const interactions = state.interactions || {};
  if (interactions.portals) livingWorldPopulation.worldState.portals = clonePlain(interactions.portals);
  if (interactions.settlementDeltas) {
    livingWorldPopulation.worldState.settlementDeltas = clonePlain(interactions.settlementDeltas);
  }
  if (interactions.evolution) {
    livingWorldPopulation.worldState.settlementEvolution = clonePlain(interactions.evolution);
  }
  if (state.rail?.dutyRosters) {
    const signature = JSON.stringify(state.rail.dutyRosters);
    if (signature !== sharedDutyRosterSignature) {
      sharedDutyRosterSignature = signature;
      stationDutyRosters.clear();
      for (const [stationId, roster] of Object.entries(state.rail.dutyRosters)) {
        stationDutyRosters.set(stationId, clonePlain(roster));
      }
      livingWorldPopulation.reconcileCanonicalStationRosters?.();
      settlementSystem?.reconcileCanonicalResidents?.();
      if (isVisitingGuest() && livingWorldPopulation.plan && !livingWorldPopulation.actors.length) {
        livingWorldPopulation.setPlan(livingWorldPopulation.plan);
      }
    }
  }
  livingWorldPopulation.applySharedState?.(state);
  settlementSystem?.applySharedState?.(state);
  animals.applySharedState?.(state);
  if (state.rail?.schedule) regionalRailwayService?.applySharedSchedule?.(state.rail.schedule);
  return sharedWorldPresentation;
}

function advanceSharedPresentationClock(dt) {
  if (!isVisitingGuest() || !sharedWorldPresentation?.state?.clock) return false;
  const clock = sharedWorldPresentation.state.clock;
  // A suspended host cannot produce fresh checkpoints. Hold the guest at the
  // last authoritative instant until the stream resumes instead of inventing
  // elapsed world time locally.
  if (clock.paused || Date.now() - sharedWorldPresentation.receivedAt > 1200) return false;
  const rate = Math.max(0, Number(clock.rate) || 1);
  const dayLength = 1867; // matches sky.js DAY_LENGTH
  sky.time = (sky.time + Math.max(0, dt) * rate / dayLength) % 1;
  if (sky.time < (sky._prevTime ?? sky.time) - 0.5) sky.dayIndex += 1;
  sky._prevTime = sky.time;
  return true;
}

function captureSharedWorldState() {
  const state = livingWorldPopulation.worldState;
  const sharedNpcIdentity = (identity) => identity ? {
    seed: identity.seed,
    name: identity.name,
    role: identity.role,
    family: identity.family,
    activity: identity.activity,
    stationId: identity.stationId,
    stationName: identity.stationName,
    age: identity.age,
    presentation: identity.presentation,
    accessory: identity.accessory,
    palette: identity.palette,
    proportions: identity.proportions,
    posture: identity.posture,
    appearance: identity.appearance,
    animation: identity.animation,
    wardrobe: identity.wardrobe,
    speech: identity.speech,
    voiceBackground: identity.voiceBackground,
  } : null;
  const entities = {};
  for (const actor of livingWorldPopulation.actors || []) {
    const position = livingWorldPopulation.actorPosition(actor);
    const root = actor.avatar?.root;
    const id = actor.identity?.id;
    if (!id || !position) continue;
    entities[id] = {
      id,
      kind: 'npc',
      name: actor.identity.name,
      role: actor.identity.role,
      stationId: actor.station?.id || null,
      pose: {
        x: Number(position.x) || 0,
        y: Number(root?.position?.y) || Number(actor.groundY) || 0,
        z: Number(position.z) || 0,
        yaw: Number(actor.heading) || 0,
      },
      state: actor.roaming && actor.journey ? actor.journey.phase : actor.wander?.mode || 'idle',
      action: Object.values(state.actions || {}).find((action) => action.actorId === id
        && !['completed', 'interrupted', 'expired'].includes(action.state))?.kind || '',
      moving: !!(actor.roaming && actor.journey && actor.journey.phase === 'travel'),
      roaming: !!actor.roaming,
      identity: sharedNpcIdentity(actor.identity),
      publicState: {
        locationKey: state.entities?.[id]?.locationKey || null,
        inTransit: !!state.entities?.[id]?.inTransit,
      },
    };
  }
  for (const actor of settlementSystem?.interactiveActors?.() || []) {
    const id = actor.actorId || actor.identity?.id;
    const root = actor.avatar?.root;
    if (!id || !root) continue;
    entities[id] = {
      id,
      kind: 'npc',
      name: actor.identity?.name,
      role: actor.identity?.role,
      settlementId: actor.homeBuildingId?.split?.(':')?.slice(0, -1)?.join(':') || null,
      pose: { x: root.position.x, y: root.position.y, z: root.position.z, yaw: actor.heading || root.rotation.y || 0 },
      state: actor.post ? 'market' : actor.routeIndex < (actor.route?.length || 0) ? 'walking' : 'home',
      moving: !!actor.steering?.speed,
      identity: sharedNpcIdentity(actor.identity),
    };
  }
  for (const presentation of npcMobilityPresentation?.presentations.values() || []) {
    const actor = presentation.actor;
    const id = actor?.actorId || actor?.identity?.id;
    const root = presentation.root;
    if (!id || !root) continue;
    const entity = state.entities[id];
    const bookingRun = entity?.activity?.executor?.railTransfer?.runId || entity?.location?.runId;
    const reservation = bookingRun ? railPassengerManifest(state, bookingRun)?.reservationForPerson(id) : null;
    entities[id] = {
      id, kind: 'npc', name: actor.identity.name, role: actor.identity.role,
      pose: { x: root.position.x, y: root.position.y, z: root.position.z, yaw: root.rotation.y },
      state: actor.mobilityPose?.railPhase || entity?.activity?.legKind || 'idle',
      moving: actor.mobilityPose?.mode === 'walk',
      identity: sharedNpcIdentity(actor.identity),
      publicState: { location: entity?.location || null, inTransit: !!entity?.itineraryId,
        railReservation: reservation, mobilityPose: actor.mobilityPose || null,
        railJourney: npcRailJourneyContext(state, id, { stations: regionalRailwayService.stations, service: activeRailMobilityServices()[0] }) },
    };
  }
  return createSharedWorldState({
    worldSeed: world.seed,
    simTick: Math.floor((state.clock?.activeSeconds || 0) * 10),
    observedAt: Date.now(),
    generation: {
      terrain: world.generationVersion,
      hydrology: worldGenerationFor(world).hydrology,
      railway: regionalRailwayService?.schedule?.version || 1,
      settlement: 1,
      livingWorld: state.version || 1,
    },
    clock: {
      dayIndex: sky.dayIndex,
      time: sky.time,
      worldHours: state.clock?.worldHours || 0,
      activeSeconds: state.clock?.activeSeconds || 0,
      rate: sky.sunElevation < -0.06 ? 3.5 : 1,
      paused: false,
    },
    weather: weather.current || {},
    rail: {
      schedule: regionalRailwayService?.schedule?.snapshot?.() || null,
      dutyRosters: Object.fromEntries([...stationDutyRosters.entries()].map(([id, roster]) => [id, roster])),
    },
    entities,
    animals: animals.sharedStateSnapshot?.() || {},
    settlements: settlementSystem?.sharedStateSnapshot?.() || {},
    interactions: {
      portals: state.portals || {},
      settlementDeltas: state.settlementDeltas || {},
      evolution: state.settlementEvolution || {},
    },
  });
}

function replaceWorldSeed(seed, landscape = null) {
  const nextSeed = (Number(seed) || 0) >>> 0;
  hydrologyStream = adoptTravelLandscape(world, nextSeed, landscape, {
    currentStream: hydrologyStream, retainedStream: regionSwap.homeLandscape?.stream,
  });
  waterTravelHeld = false; waterRebuilding = false; waterStageResult = null;
  chunkMgr.cancelWaterStage(); waterLoading.style.display = 'none';
  return world;
}

function beginRegionLoad({ seed, regionId, regionName, station, center, railway = null, state = null, livingWorldStore = null, landscape = null }) {
  npcLiveVoice?.end('region-change');
  const targetSeed = (Number(seed) || 0) >>> 0;
  if (landscape) validateTravelLandscape(targetSeed, landscape);
  const arrival = transitStation(station);
  const playerX = Number.isFinite(arrival.x) ? arrival.x : controls.rig.position.x;
  const playerZ = Number.isFinite(arrival.z) ? arrival.z : controls.rig.position.z;

  regionSwap.loading = true;
  sharedDutyRosterSignature = '';
  sharedWorldPresentation = null;
  regionSwap.regionId = regionId || regionSwap.regionId;
  regionSwap.regionName = regionName || regionSwap.regionName;
  regionSwap.arrivalStation = arrival;
  ready = false;
  autoRailTimer = -1;
  autoRailDone = true;
  controls.setInputLocked(true, { reason: 'arriving', timeoutSeconds: 25 });
  controls.enabled = false;
  if (horseRiding.riding) horseRiding.dismount?.();
  if (cave.active) cave.exit();
  multiplayerAvatars.clear();
  multiplayerAvatars.worldSeed = targetSeed;

  replaceWorldSeed(targetSeed, landscape);
  if (state) state.worldGeneration = worldGenerationFor(world);
  walkableSurface.resetRegion(world, { seed: targetSeed });
  controls.setWalkableSurface(walkableSurface.provider());
  chunkMgr.resetRegion(world);
  farTerrain.resetRegion(world);
  landmarks.resetRegion(world);
  villageBeacons.resetRegion(world);
  fortifiedOutposts.reset(world);
  keepUndercrofts.clear();
  sky.setSeed(targetSeed);
  weather.setSeed(targetSeed);
  water.resetRegion(world);
  grassField.resetRegion(world);
  butterflies.resetRegion(world);
  fireflies.resetRegion(world);
  birds.resetRegion(world);
  animals.resetRegion(world);
  cave.resetRegion(world, { x: playerX, z: playerZ });

  navGraph = null;
  navEdgesById.clear();
  lastNpcMobilityCadence = null;
  npcJourneyLanterns?.clear();
  npcMobilityWalkingCache.clear();
  mobilitySettlementCatalog.clear();
  npcLocalWalkCache.clear();
  stationDutyRosters.clear();
  stationDutyContexts = [];
  stationDutyRefreshSnapshot = null;
  livingWorldPopulation.setRegionState({ worldSeed: targetSeed, worldGeneration: worldGenerationFor(world), state, livingWorldStore });
  conversationRoomService.state = livingWorldPopulation.worldState;
  conversationRoomService.state.conversationJournal ||= {};
  conversationRoomService.state.conversationReceipts ||= {};
  conversationRoomService.worldId = regionId || multiplayerSession.region.regionId;
  settlementSystem.resetRegion(world, livingWorldPopulation.worldState);
  if (isVisitingGuest() && state?.sharedWorld) {
    // Seed the guest read model before the railway callback rebuilds station
    // rosters and resident descriptors. This keeps the initial population
    // deterministic with the host instead of briefly creating a local roster.
    applySharedWorldPresentation(state.sharedWorld, { receivedAt: Date.now() });
  }
  multiplayerAuthority.worldSeed = targetSeed;
  multiplayerAuthority.state = livingWorldPopulation.worldState;

  // Put the camera at the ticketed platform before planning. The new service
  // and navigation graph then warm around the same station the passenger sees.
  controls.place(playerX, playerZ);
  if (Number.isFinite(Number(station?.tangentX)) || Number.isFinite(Number(station?.tangentZ))) {
    controls.yaw = Math.atan2(-Number(station.tangentX || 0), -Number(station.tangentZ || -1));
  }
  regionalRailway.setRegion({
    world,
    seed: targetSeed,
    center: railway?.center || center || { x: playerX, z: playerZ },
  });
  if (railway) {
    regionalRailway.radius = railway.radius;
    regionalRailway.searchRadius = railway.searchRadius;
    regionalRailway.debug.stationCount = railway.stationCount;
    regionalRailway.debug.terrainEnabled = railway.terrainEnabled;
    regionalRailway.setTrackEnabled(railway.trackEnabled);
  }
  regionalRailway.generate();
  // Railway terrain is now authoritative for the platform height.
  controls.place(playerX, playerZ);
  if (Number.isFinite(station?.yaw)) controls.yaw = station.yaw;
  setMultiplayerStatus(`arriving in ${regionName || 'the region'} · building the landscape`);
}

function startInterregionalDeparture(ticket) {
  const current = controls.rig.position;
  const origin = transitStation(stationForDeparture(regionalRailwayService?.stations, current), {
    id: 'home-platform', name: 'Home platform', x: current.x, y: current.y, z: current.z,
  });
  if (!regionSwap.visiting) regionSwap.homeStation = { ...origin };
  const destination = transitStation({
    id: ticket.destination.arrivalStationId || 'destination-platform',
    name: ticket.destination.arrivalStationName || `${ticket.destination.regionName} station`,
    x: ticket.destination.arrivalStationX ?? origin.x,
    y: ticket.destination.arrivalStationY ?? origin.y,
    z: ticket.destination.arrivalStationZ ?? origin.z - 80,
  });
  try {
    const plan = createTransitPlan({
      ticketId: ticket.ticketId,
      originRegionId: regionRuntime.current.regionId,
      destinationRegionId: ticket.destination.regionId,
      originStation: origin,
      destinationStations: [destination],
      hostPosition: destination,
      routeDistance: Math.max(1800, Math.hypot(destination.x - origin.x, destination.z - origin.z)),
    });
    if (interregionalTrain.summon(plan)) {
      controls.setInputLocked(true, { reason: 'waiting for the red commuter', timeoutSeconds: 30 });
      setMultiplayerStatus('the red commuter is waiting at the platform');
    }
  } catch (error) {
    setMultiplayerStatus(`train unavailable · ${error.message}`);
  }
}

function arriveInVisitedRegion(ticket) {
  const landscape = multiplayerSession.takePreparedLandscape(ticket?.ticketId);
  if (landscape) validateTravelLandscape(ticket.destination.seed, landscape);
  if (!regionSwap.visiting) regionSwap.homeLandscape = captureTravelLandscape(world, hydrologyStream);
  if (regionRuntime.phase === 'transition') regionRuntime.arrive();
  const current = regionRuntime.current;
  regionSwap.visiting = true;
  const shared = multiplayerSharedStates.get(current.regionId);
  beginRegionLoad({
    seed: current.seed,
    landscape,
    regionId: current.regionId,
    regionName: ticket?.destination?.regionName || 'the region',
    station: {
      id: ticket?.destination?.arrivalStationId,
      name: ticket?.destination?.arrivalStationName,
      x: ticket?.destination?.arrivalStationX,
      y: ticket?.destination?.arrivalStationY,
      z: ticket?.destination?.arrivalStationZ,
      yaw: ticket?.destination?.arrivalYaw,
    },
    railway: ticket?.destination?.railway,
    center: {
      x: Number(ticket?.destination?.arrivalStationX) || 0,
      z: Number(ticket?.destination?.arrivalStationZ) || 0,
    },
    state: materializeGuestWorldState(shared),
  });
  if (shared?.state?.sharedWorld) applySharedWorldPresentation(shared.state.sharedWorld, shared);
}

function startReturnHome(ticket) {
  if (!regionSwap.visiting || (interregionalTrain.plan
      && !['complete', 'cancelled'].includes(interregionalTrain.plan.phase))) return;
  const handoff = regionRuntime.requestHome();
  if (!handoff) return;
  const current = controls.rig.position;
  const origin = transitStation(stationForDeparture(regionalRailwayService?.stations, current), {
    id: 'visited-platform', name: 'Visited platform', x: current.x, y: current.y, z: current.z,
  });
  const destination = transitStation(regionSwap.homeStation, {
    id: 'home-platform', name: 'Home platform', x: 0, y: 0, z: 0,
  });
  try {
    regionRuntime.beginTransition(createRegionHandoff({
      sourceRegionId: handoff.sourceRegionId,
      destinationRegionId: handoff.destinationRegionId,
      destinationSeed: handoff.destinationSeed,
      destinationName: 'Home region',
      ticketId: ticket?.ticketId || 'return-home',
      arrivalStationId: destination.id,
      arrivalStationName: destination.name,
      arrivalStationX: destination.x,
      arrivalStationY: destination.y,
      arrivalStationZ: destination.z,
    }));
    const plan = createTransitPlan({
      ticketId: ticket?.ticketId || 'return-home',
      originRegionId: handoff.sourceRegionId,
      destinationRegionId: handoff.destinationRegionId,
      originStation: origin,
      destinationStations: [destination],
      hostPosition: destination,
      routeDistance: Math.max(1800, Math.hypot(destination.x - origin.x, destination.z - origin.z)),
    });
    if (interregionalTrain.summon(plan)) {
      controls.setInputLocked(true, { reason: 'waiting for the return train', timeoutSeconds: 30 });
      setMultiplayerStatus('the red commuter is preparing the return journey');
    }
  } catch (error) {
    setMultiplayerStatus(`return train unavailable · ${error.message}`);
  }
}

function completeReturnHome() {
  if (regionRuntime.phase === 'transition') regionRuntime.arrive();
  const current = regionRuntime.current;
  multiplayerSharedStates.delete(regionSwap.regionId);
  regionSwap.visiting = false;
  beginRegionLoad({
    seed: current.seed,
    landscape: regionSwap.homeLandscape,
    regionId: current.regionId,
    regionName: 'your home region',
    station: regionSwap.homeStation,
    center: regionSwap.homeRailCenter,
    railway: regionSwap.homeRailway,
    state: regionSwap.homeState,
    livingWorldStore: regionSwap.homeStore,
  });
  regionSwap.homeLandscape = null;
  setMultiplayerStatus('the home region is returning around you…');
}

// A walker's height is the walkable surface under them, never the height
// interpolated between the corners their walk was planned by.
const npcWalkGroundAt = (x, z) => walkableSurface.groundAt(x, z);

function sampleNpcLocalWalkPath(fromLocation, toLocation, from, to, progress, pathOnly = false) {
  const cacheKey = JSON.stringify([fromLocation, toLocation, from.x, from.z, to.x, to.z]);
  const cached = npcLocalWalkCache.get(cacheKey);
  if (cached) return pathOnly ? cached : sampleNpcWalkSegments(cached, progress, from, to, npcWalkGroundAt);
  const settlementId = fromLocation?.settlementId || toLocation?.settlementId;
  const stationId = fromLocation?.stationId || toLocation?.stationId;
  const settlement = (settlementId && mobilitySettlementCatalog.get(settlementId))
    || [...mobilitySettlementCatalog.values()].find((record) => record.stationId === stationId);
  const graph = settlement?.plan?.localGraph;
  if (!graph?.nodes?.length || !graph?.edges?.length) return null;
  const nodeKey = (location) => {
    if (location.kind === 'settlement-node') return location.nodeId;
    if (location.kind === 'building') {
      return graph.nodes.find((node) => node.buildingId === location.buildingId
        && node.kind === 'door-approach')?.key || null;
    }
    if (location.kind === 'station-platform') return settlement.plan.site.regionalEntrance.key;
    return null;
  };
  const start = nodeKey(fromLocation), finish = nodeKey(toLocation);
  if (!start || !finish) return null;
  const adjacency = new Map(graph.nodes.map((node) => [node.key, []]));
  const edgeLength = (edge) => (edge.points || []).slice(1).reduce((sum, point, index) => {
    const previous = edge.points[index];
    return sum + Math.hypot(point.x - previous.x, point.z - previous.z);
  }, 0);
  for (const edge of graph.edges) {
    const weight = Math.max(0.01, edgeLength(edge));
    adjacency.get(edge.from)?.push({ key: edge.to, edge, reverse: false, weight });
    adjacency.get(edge.to)?.push({ key: edge.from, edge, reverse: true, weight });
  }
  const distance = new Map([[start, 0]]), previous = new Map(), open = new Set([start]);
  while (open.size) {
    const current = [...open].sort((a, b) => (distance.get(a) - distance.get(b))
      || a.localeCompare(b))[0];
    open.delete(current);
    if (current === finish) break;
    for (const step of adjacency.get(current) || []) {
      const candidate = distance.get(current) + step.weight;
      if (candidate + 1e-9 >= (distance.get(step.key) ?? Infinity)) continue;
      distance.set(step.key, candidate); previous.set(step.key, { from: current, ...step });
      open.add(step.key);
    }
  }
  if (!distance.has(finish)) return null;
  const steps = [];
  for (let key = finish; key !== start;) {
    const step = previous.get(key);
    if (!step) return null;
    steps.push(step); key = step.from;
  }
  steps.reverse();
  const points = [{ ...from }];
  for (const step of steps) {
    const edgePoints = step.reverse ? [...step.edge.points].reverse() : step.edge.points;
    for (const point of edgePoints) points.push(point);
  }
  points.push({ ...to });
  for (const point of points) {
    if (!Number.isFinite(point.y)) point.y = walkableSurface.groundAt(point.x, point.z);
  }
  const segments = points.slice(1).map((point, index) => ({
    from: points[index], to: point,
    length: Math.hypot(point.x - points[index].x, point.y - points[index].y, point.z - points[index].z),
  })).filter((segment) => segment.length > 1e-6);
  const total = segments.reduce((sum, segment) => sum + segment.length, 0);
  const path = { segments, total };
  if (npcLocalWalkCache.size >= 256) npcLocalWalkCache.delete(npcLocalWalkCache.keys().next().value);
  npcLocalWalkCache.set(cacheKey, path);
  return pathOnly ? path : sampleNpcWalkSegments(path, progress, from, to, npcWalkGroundAt);
}

function resolveNpcMobilityPresentationLocation(location, entity = null, _baseOnly = false) {
  const transfer = entity?.activity?.executor?.railTransfer;
  if (!_baseOnly && transfer) {
    const trainPoint = regionalRailwayService.npcPassengerWorldPose(transfer);
    if (trainPoint) return trainPoint;
  }
  const executor = entity?.activity?.executor;
  if (!_baseOnly && executor?.fromLocation && executor?.toLocation
      && Number.isFinite(executor.progress)) {
    const from = resolveNpcMobilityPresentationLocation(executor.fromLocation, entity, true);
    const to = resolveNpcMobilityPresentationLocation(executor.toLocation, entity, true);
    if (from && to) {
      const t = Math.max(0, Math.min(1, executor.progress));
      const routed = sampleNpcLocalWalkPath(
        executor.fromLocation, executor.toLocation, from, to, t,
      );
      if (routed) {
        const trip = entity?.itineraryId && loadNpcItinerary(livingWorldPopulation.worldState, entity.itineraryId);
        const group = trip?.purpose?.groupId && livingWorldPopulation.worldState.groups[trip.purpose.groupId];
        const offset = group?.transport === 'rail' && formationOffset(group, entity.id);
        if (offset) {
          const amount = Math.min(1, t * 10, (1 - t) * 10);
          // Keep loose companions' offsets continuous around graph corners.
          // Rotating a two-metre formation instantly made relatives teleport.
          const formationHeading = Math.atan2(to.x - from.x, to.z - from.z);
          routed.x += (Math.cos(formationHeading) * offset.side + Math.sin(formationHeading) * offset.forward) * amount;
          routed.z += (-Math.sin(formationHeading) * offset.side + Math.cos(formationHeading) * offset.forward) * amount;
        }
        if (executor.fromLocation.kind === executor.toLocation.kind
          && JSON.stringify(executor.fromLocation) === JSON.stringify(executor.toLocation)) routed.mode = 'idle';
        return routed;
      }
      const x = from.x + (to.x - from.x) * t;
      const z = from.z + (to.z - from.z) * t;
      return groundNpcWalkPoint({
        x, y: from.y + (to.y - from.y) * t, z,
        heading: Math.atan2(to.x - from.x, to.z - from.z),
        progress: t, mode: 'walk',
      }, npcWalkGroundAt);
    }
  }
  if (location?.kind === 'regional-edge') {
    ensureNavGraph();
    const edge = navEdgesById.get(location.edgeId);
    if (!edge || !(edge.arcLength > 0)) return null;
    const forward = edge.fromKey === location.fromKey && edge.toKey === location.toKey;
    const reverse = edge.toKey === location.fromKey && edge.fromKey === location.toKey;
    if (!forward && !reverse) return null;
    const arc = (forward ? location.progress : 1 - location.progress) * edge.arcLength;
    const frame = trailFrameAtArc(edge, arc, {});
    const tangentX = forward ? frame.tangentX : -frame.tangentX;
    const tangentZ = forward ? frame.tangentZ : -frame.tangentZ;
    return {
      x: frame.x,
      y: walkableSurface.groundAt(frame.x, frame.z),
      z: frame.z,
      heading: Math.atan2(tangentX, tangentZ),
      progress: location.progress,
    };
  }
  if (location?.kind === 'settlement-node') {
    const settlement = mobilitySettlementCatalog.get(location.settlementId);
    const node = settlement?.plan?.localGraph?.nodes
      ?.find((candidate) => candidate.key === location.nodeId);
    if (!node) return null;
    return {
      x: node.x,
      // The stored node height is the plan's, not the ground's: an approach
      // node carries its building's floor height two metres out from the door.
      y: walkableSurface.groundAt(node.x, node.z),
      z: node.z,
      heading: 0,
      progress: 1,
    };
  }
  if (location?.kind === 'building') {
    const settlement = mobilitySettlementCatalog.get(location.settlementId);
    const node = settlement?.plan?.localGraph?.nodes
      ?.find((candidate) => candidate.buildingId === location.buildingId
        && candidate.kind === 'door-approach');
    const building = settlement?.plan?.buildings
      ?.find((candidate) => candidate.id === location.buildingId);
    const x = node?.x ?? building?.x;
    const z = node?.z ?? building?.z;
    if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
    return {
      x, y: walkableSurface.groundAt(x, z), z,
      heading: Number(building?.yaw) || 0, progress: 1, mode: 'idle',
    };
  }
  if (location?.kind === 'station-platform') {
    const station = regionalRailwayService.stations
      .find((candidate) => candidate.id === location.stationId);
    if (!station) return null;
    const length = Math.hypot(station.tangentX, station.tangentZ) || 1;
    const tx = station.tangentX / length, tz = station.tangentZ / length;
    const rx = tz, rz = -tx;
    const side = /opposite|far|south|west/i.test(location.platformId) ? -1 : 1;
    let hash = 2166136261;
    const trip = entity?.itineraryId && loadNpcItinerary(livingWorldPopulation.worldState, entity.itineraryId);
    const party = trip?.purpose?.groupId && livingWorldPopulation.worldState.groups[trip.purpose.groupId];
    for (const character of String(party?.leaderId || entity?.id || location.waitAnchorId)) {
      hash ^= character.charCodeAt(0); hash = Math.imul(hash, 16777619);
    }
    let along = ((hash >>> 0) % 700) / 100 - 3.5;
    if (party) along += (party.memberIds.indexOf(entity.id) - (party.memberIds.length - 1) / 2) * 0.8;
    let mode = 'idle';
    if (entity?.activity?.legKind === 'station-wait' && trip?.purpose?.transport !== 'rail') {
      const seconds = Number(entity.activity.executor?.elapsedSeconds) || 0;
      along += Math.sin(seconds * 0.42 + (hash >>> 0) * 0.001) * 1.25;
      mode = 'walk';
    }
    const x = station.x + tx * along + rx * side * 3.4;
    const z = station.z + tz * along + rz * side * 3.4;
    return {
      x, y: walkableSurface.groundAt(x, z), z,
      heading: mode === 'walk'
        ? Math.atan2(tx * Math.cos((Number(entity?.activity?.executor?.elapsedSeconds) || 0) * 0.42),
          tz * Math.cos((Number(entity?.activity?.executor?.elapsedSeconds) || 0) * 0.42))
        : Math.atan2(-rx * side, -rz * side),
      progress: 1, mode,
    };
  }
  return null;
}

npcMobilityPresentation = new NpcMobilityPresentationReconciler({
  stateProvider: () => isVisitingGuest() ? null : livingWorldPopulation.worldState,
  identityProvider: (actorId) => livingWorldPopulation.canonicalResidentIdentity(actorId),
  avatarFactory: (input) => livingWorldPopulation.createRegionalWalkerPresentation(input),
  locationResolver: (location, entity) => resolveNpcMobilityPresentationLocation(location, entity),
  interestPositionsProvider: () => multiplayerSession.role === 'host'
    ? [...(multiplayerAuthority.visitors?.values?.() || [])].map((visitor) => visitor.pose).filter(Boolean)
    : [],
  excludedActorIdsProvider: () => [
    ...livingWorldPopulation.materializedActorIds(),
    ...settlementSystem.materializedActorIds(),
  ],
});
livingWorldPopulation.setExternalActorsProvider(() => [
  ...settlementSystem.interactiveActors(),
  ...[...npcMobilityPresentation.presentations.values()].map(presentation => presentation.actor).filter(Boolean),
]);

npcJourneyLanterns = new NpcJourneyLanternSystem(scene, { groundAt: (x, z) => world.height(x, z) });
function updateNpcJourneyLanterns(dt) {
  npcJourneyLanterns.update(dt, controls.rig.position, {
    night: sky.nightAmt || 0, xr: renderer.xr.isPresenting || xrVisualPreview,
    enabled: ready && !cave.active && livingWorldPopulation.debug.enabled,
    actors: [...livingWorldPopulation.actors, ...(livingWorldPopulation.getExternalActors() || [])],
    travellers: [...npcMobilityPresentation.walkingTravellers.values()],
    entities: livingWorldPopulation.worldState.entities,
    sites: [...mobilitySettlementCatalog.values()].map(record => record.plan?.site).filter(Boolean),
    camera: renderer.xr.isPresenting ? null : camera, pixelRatio: renderer.getPixelRatio(),
  });
}

const NPC_MOBILITY_CADENCE_HOURS = 6;
const NPC_WALK_SPEED_METRES_PER_SECOND = 1.25;
const NPC_LOCAL_TRANSFER_SECONDS = 10;
const NPC_MOBILITY_NON_STATION_LIMIT = 8;
let lastNpcMobilityCadence = null;
const npcMobilityWalkingCache = new Map();

function mobilitySettlementSelection() {
  const records = [...mobilitySettlementCatalog.values()];
  const stationSettlements = records.filter((record) => record.stationId);
  // A lighthouse household keeps the light: they stay at home and the
  // keeper's house is nobody's errand, so it never joins the travelling set.
  const nearby = records.filter((record) => !record.stationId && record.kind !== 'lighthouse')
    .sort((a, b) => Math.hypot(a.x - controls.rig.position.x, a.z - controls.rig.position.z)
      - Math.hypot(b.x - controls.rig.position.x, b.z - controls.rig.position.z)
      || a.id.localeCompare(b.id))
    .slice(0, NPC_MOBILITY_NON_STATION_LIMIT);
  const required = new Set();
  for (const commitment of Object.values(livingWorldPopulation.worldState.commitments || {})) {
    if (!commitment || commitment.state !== 'planned') continue;
    const actor = livingWorldPopulation.worldState.entities?.[commitment.actorId];
    if (actor?.residence?.residenceSettlementId) {
      required.add(actor.residence.residenceSettlementId);
    }
    const destination = records.find((record) => record.key === commitment.destination?.key);
    if (destination) required.add(destination.id);
  }
  const selected = new Map([...stationSettlements, ...nearby]
    .map((record) => [record.id, record]));
  for (const settlementId of required) {
    const record = mobilitySettlementCatalog.get(settlementId);
    if (record) selected.set(record.id, record);
  }
  return [...selected.values()].sort((a, b) => a.id.localeCompare(b.id));
}

function walkingFactBetween(from, to) {
  if (!from?.key || !to?.key || from.id === to.id) return null;
  const cacheKey = `${from.key}>${to.key}`;
  if (npcMobilityWalkingCache.has(cacheKey)) return npcMobilityWalkingCache.get(cacheKey);
  const route = findRoute(ensureNavGraph(), from.key, to.key);
  if (!route?.legs?.length) {
    npcMobilityWalkingCache.set(cacheKey, null);
    return null;
  }
  const legs = route.legs.map((leg) => {
    const edge = leg.edge;
    const fromKey = leg.forward ? edge.fromKey : edge.toKey;
    const toKey = leg.forward ? edge.toKey : edge.fromKey;
    return {
      kind: 'regional-walk',
      data: {
        duration: Math.max(1, edge.arcLength / NPC_WALK_SPEED_METRES_PER_SECOND),
        edgeId: edge.id,
        fromKey,
        toKey,
      },
    };
  });
  const fact = {
    fromSettlementId: from.id,
    toSettlementId: to.id,
    duration: legs.reduce((sum, leg) => sum + leg.data.duration, 0),
    distance: route.distance,
    legs,
  };
  npcMobilityWalkingCache.set(cacheKey, fact);
  return fact;
}

function railMobilityFacts(stationRecords) {
  const schedule = regionalRailwayService.schedule;
  const routeLength = regionalRailwayService.route?.length;
  const orderedStations = [...regionalRailwayService.stations]
    .filter((station) => stationRecords.some((record) => record.stationId === station.id))
    .sort((a, b) => a.routeDistance - b.routeDistance || a.id.localeCompare(b.id));
  if (!schedule || !(routeLength > 0) || orderedStations.length < 2) {
    return { services: [], departureWaitEstimates: {}, returnDepartureWaitEstimates: {} };
  }
  const segmentDurations = orderedStations.map((station, index) => {
    const next = orderedStations[(index + 1) % orderedStations.length];
    const distance = (next.routeDistance - station.routeDistance + routeLength) % routeLength;
    return Math.max(1, distance / Math.max(1, schedule.cruiseSpeed));
  });
  const cycleSeconds = segmentDurations.reduce((sum, value) => sum + value, 0)
    + schedule.dwell * orderedStations.length;
  const wait = Math.max(schedule.dwell, cycleSeconds / 2);
  const departureWaitEstimates = {};
  const returnDepartureWaitEstimates = {};
  for (const station of orderedStations) {
    departureWaitEstimates[`${station.id}|${schedule.serviceId}`] = wait;
    returnDepartureWaitEstimates[`${station.id}|${schedule.serviceId}`] = wait;
  }
  return {
    services: [{
      id: schedule.serviceId,
      closed: true,
      stationIds: orderedStations.map((station) => station.id),
      segmentDurations,
    }],
    departureWaitEstimates,
    returnDepartureWaitEstimates,
  };
}

function enrichWalkingLegs(request, walkingByPair, stationById) {
  const copy = JSON.parse(JSON.stringify(request));
  const attachDirect = (walk, fromId, toId) => {
    const fact = walkingByPair.get(`${fromId}>${toId}`);
    if (walk && fact) walk.legs = fact.legs;
  };
  const attachLinks = (links, endpointId, access) => {
    for (const link of links || []) {
      if (!(link.duration > 0)) continue;
      const stationSettlementId = stationById.get(link.stationId)?.settlementId;
      const fromId = access ? endpointId : stationSettlementId;
      const toId = access ? stationSettlementId : endpointId;
      const fact = walkingByPair.get(`${fromId}>${toId}`);
      if (fact) link.legs = fact.legs;
    }
  };
  const originId = copy.originSettlementId;
  const destinationId = copy.destination.settlementId;
  attachDirect(copy.routing.directWalk, originId, destinationId);
  attachLinks(copy.routing.originAccess, originId, true);
  attachLinks(copy.routing.destinationEgress, destinationId, false);
  attachDirect(copy.routing.returnRoute?.directWalk, destinationId, originId);
  attachLinks(copy.routing.returnRoute?.originAccess, destinationId, true);
  attachLinks(copy.routing.returnRoute?.destinationEgress, originId, false);
  return copy;
}

function mobilityQuestRequests(settlements) {
  const byRegionalKey = new Map(settlements.map((record) => [record.key, record]));
  const state = livingWorldPopulation.worldState;
  return Object.values(state.commitments || {}).flatMap((commitment) => {
    if (!commitment || commitment.state !== 'planned') return [];
    const actor = state.entities?.[commitment.actorId];
    const originId = actor?.residence?.residenceSettlementId;
    const destination = byRegionalKey.get(commitment.destination?.key);
    if (!originId || !destination || originId === destination.id) return [];
    return [{
      id: `mobility:${commitment.id}`,
      questId: commitment.id,
      actorId: commitment.actorId,
      originSettlementId: originId,
      destinationSettlementId: destination.id,
      facts: {
        commitmentId: commitment.id,
        commitmentDestinationKey: commitment.destination.key,
        purposeKey: commitment.purposeKey,
      },
      activityData: { commitmentId: commitment.id },
    }];
  });
}

function mobilityOpportunityBatch(dayIndex, cadenceBucket) {
  const settlements = mobilitySettlementSelection();
  const stations = settlements.filter((record) => record.stationId)
    .map((record) => ({ id: record.stationId, settlementId: record.id }));
  const stationById = new Map(stations.map((station) => [station.id, station]));
  const walkingConnections = [];
  const walkingByPair = new Map();
  for (const from of settlements) for (const to of settlements) {
    if (from.id === to.id) continue;
    const fact = walkingFactBetween(from, to);
    if (!fact) continue;
    walkingConnections.push({
      fromSettlementId: from.id,
      toSettlementId: to.id,
      duration: fact.duration,
      distance: fact.distance,
    });
    walkingByPair.set(`${from.id}>${to.id}`, fact);
  }
  const stationAccess = [];
  for (const settlement of settlements.filter((record) => !record.stationId)) {
    for (const station of stations) {
      const fact = walkingByPair.get(`${settlement.id}>${station.settlementId}`);
      if (fact) stationAccess.push({
        settlementId: settlement.id,
        stationId: station.id,
        duration: fact.duration,
        distance: fact.distance,
      });
    }
  }
  const rail = railMobilityFacts(settlements.filter((record) => record.stationId));
  const opportunities = buildResidentMobilityOpportunities({
    worldSeed: world.seed,
    dayIndex,
    cadenceBucket,
    settlements: settlements.map((record) => ({ id: record.id, key: record.id })),
    stations,
    walkingConnections,
    stationAccess,
    railServices: rail.services,
    departureWaitEstimates: rail.departureWaitEstimates,
    returnDepartureWaitEstimates: rail.returnDepartureWaitEstimates,
    maxLeisure: 2,
    quests: mobilityQuestRequests(settlements),
  });
  return {
    settlements,
    stationById,
    walkingByPair,
    requests: opportunities.requests.map((request) => (
      enrichWalkingLegs(request, walkingByPair, stationById)
    )),
  };
}

function platformLocationsForMobility(actorId = '') {
  let hash = 2166136261;
  for (const character of String(actorId)) {
    hash ^= character.charCodeAt(0); hash = Math.imul(hash, 16777619);
  }
  const side = (hash >>> 0) % 2 ? 'main' : 'opposite';
  return Object.fromEntries(regionalRailwayService.stations.map((station) => [
    station.id,
    {
      kind: 'station-platform',
      stationId: station.id,
      platformId: `${station.id}:platform:${side}`,
      waitAnchorId: `anchor:${station.id}:platform:${side}:${actorId}`,
    },
  ]));
}

function destinationLocationForMobility(settlement) {
  const node = settlement?.plan?.localGraph?.nodes
    ?.find((candidate) => candidate.kind === 'centre')
    || settlement?.plan?.localGraph?.nodes?.[0];
  return node ? {
    kind: 'settlement-node', settlementId: settlement.id, nodeId: node.key,
  } : null;
}

function routeWithLocalStationTransfers(route) {
  const result = JSON.parse(JSON.stringify(route));
  const add = (legs, direction) => {
    if (legs[0]?.kind === 'station-wait') legs.unshift({
      id: `${direction}:local-platform-access`,
      kind: 'local-walk',
      data: { duration: NPC_LOCAL_TRANSFER_SECONDS },
    });
    if (legs.at(-1)?.kind === 'alight-train') legs.push({
      id: `${direction}:local-platform-egress`,
      kind: 'local-walk',
      data: { duration: NPC_LOCAL_TRANSFER_SECONDS },
    });
  };
  add(result.outboundLegs, 'outbound');
  add(result.returnLegs, 'return');
  return result;
}

function regionalWalkFactsForRoute(route, originLocation, destinationLocation, platforms) {
  const facts = {};
  const edgeLocation = (leg) => ({
    kind: 'regional-edge',
    edgeId: leg.data.edgeId,
    fromKey: leg.data.fromKey,
    toKey: leg.data.toKey,
    progress: 0,
  });
  const collect = (legs, start, finish) => {
    let current = start;
    for (let index = 0; index < legs.length; index++) {
      const leg = legs[index];
      const next = legs[index + 1];
      if (leg.kind === 'regional-walk') {
        const edge = edgeLocation(leg);
        let toLocation = finish;
        if (next?.kind === 'regional-walk') toLocation = edgeLocation(next);
        else if (next?.kind === 'station-wait' || next?.kind === 'board-train') {
          toLocation = platforms[next.data.originStationId || next.data.stationId];
        }
        facts[leg.id] = { edgeLocation: edge, fromLocation: current, toLocation };
        current = toLocation;
      } else if (leg.kind === 'local-walk') {
        if (next?.kind === 'station-wait' || next?.kind === 'board-train') {
          current = platforms[next.data.originStationId || next.data.stationId];
        } else current = finish;
      } else if (leg.kind === 'station-wait' || leg.kind === 'board-train') {
        current = platforms[leg.data.originStationId || leg.data.stationId] || current;
      } else if (leg.kind === 'alight-train') {
        current = platforms[leg.data.destinationStationId || leg.data.toStationId
          || leg.data.stationId] || current;
      }
    }
  };
  collect(route.outboundLegs, originLocation, destinationLocation);
  collect(route.returnLegs, destinationLocation, originLocation);
  return facts;
}

function registerPlannedMobilityTrip(trip, batch) {
  const state = livingWorldPopulation.worldState;
  const entity = state.entities[trip.actorId];
  const destinationSettlement = batch.settlements
    .find((record) => record.id === trip.itinerary.destination.settlementId);
  const destinationLocation = destinationLocationForMobility(destinationSettlement);
  if (!entity?.location || !destinationLocation) return null;
  const route = routeWithLocalStationTransfers(trip.route);
  const platforms = platformLocationsForMobility(trip.actorId);
  const binding = bindNpcMobilityRoute(route, {
    residence: entity.residence,
    originLocation: entity.location,
    destinationLocation,
    platformLocations: platforms,
    regionalWalks: regionalWalkFactsForRoute(
      route, entity.location, destinationLocation, platforms,
    ),
    activityDurationSeconds: trip.itinerary.purpose.kind === 'quest' ? 8 : 45,
  });
  const activityLeg = trip.itinerary.legs.find((leg) => leg.direction === 'activity');
  for (const leg of [...binding.outboundLegs, ...binding.returnLegs]) {
    if (leg.kind === 'local-walk') leg.data.durationSeconds = Math.max(leg.data.durationSeconds,
      npcMobilityWalkDuration(leg.data.fromLocation, leg.data.toLocation, entity));
  }
  const itinerary = createItinerary({
    id: trip.itinerary.id,
    actorId: trip.actorId,
    residence: entity.residence,
    origin: trip.itinerary.origin,
    destination: trip.itinerary.destination,
    purpose: trip.itinerary.purpose,
    outboundLegs: binding.outboundLegs,
    activity: {
      id: activityLeg.id,
      kind: activityLeg.data.activityKind,
      data: { ...activityLeg.data, ...binding.activityData },
    },
    returnLegs: binding.returnLegs,
  });
  return registerNpcItinerary(state, itinerary);
}

function npcRailBoardingApproach(entity, reservation, platformLocation) {
  const service = regionalRailwayService;
  const carriage = service.carriages[reservation.carriageIndex];
  const anchor = resolveNpcMobilityPresentationLocation(platformLocation, entity, true);
  if (!anchor || !carriage?.root) return null;
  const root = npcMobilityPresentation?.presentations.get(entity.id)?.root;
  const from = root ? { x: root.position.x, y: root.position.y, z: root.position.z } : anchor;
  carriage.root.updateWorldMatrix(true, false);
  const platformFloorY = carriage.root.worldToLocal(new THREE.Vector3(anchor.x, anchor.y, anchor.z)).y;
  const motion = createNpcRailTransfer({ runId: reservation.runId, stationId: platformLocation.stationId,
    reservationId: reservation.reservationId, carriageIndex: reservation.carriageIndex,
    seatIndex: reservation.seatIndex, standingIndex: reservation.standingIndex ?? null,
    platformId: platformLocation.platformId, platformFloorY,
    side: /opposite|far|south|west/i.test(platformLocation.platformId) ? -1 : 1,
    phase: 'waiting-for-door' });
  const to = service.npcPassengerWorldPose(motion);
  if (!to) return null;
  return { approachFrom: from, approachTo: { x: to.x, y: to.y, z: to.z }, platformFloorY,
    approachDurationSeconds: Math.max(0.25, Math.hypot(to.x - from.x, to.z - from.z) / NPC_WALK_SPEED_METRES_PER_SECOND) };
}

function npcRailAlightingEgress(entity, reservation, platformLocation) {
  const to = resolveNpcMobilityPresentationLocation(platformLocation, entity, true);
  const carriage = regionalRailwayService.carriages[reservation.carriageIndex];
  if (!to || !carriage?.root) return null;
  carriage.root.updateWorldMatrix(true, false);
  const platformFloorY = carriage.root.worldToLocal(new THREE.Vector3(to.x, to.y, to.z)).y;
  const from = regionalRailwayService.npcPassengerWorldPose(createNpcRailTransfer({
    runId: reservation.runId, stationId: platformLocation.stationId,
    reservationId: reservation.reservationId, carriageIndex: reservation.carriageIndex,
    seatIndex: reservation.seatIndex, standingIndex: reservation.standingIndex ?? null,
    platformId: platformLocation.platformId, platformFloorY,
    side: /opposite|far|south|west/i.test(platformLocation.platformId) ? -1 : 1,
    phase: 'waiting-for-door' }));
  return from ? { egressFrom: { x: from.x, y: from.y, z: from.z }, egressTo: to, platformFloorY,
    egressDurationSeconds: Math.max(0.25, Math.hypot(to.x - from.x, to.z - from.z) / NPC_WALK_SPEED_METRES_PER_SECOND) } : null;
}

function npcMobilityWalkDuration(fromLocation, toLocation, entity) {
  const from = resolveNpcMobilityPresentationLocation(fromLocation, entity, true);
  const to = resolveNpcMobilityPresentationLocation(toLocation, entity, true);
  if (!from || !to) throw new Error('A resident trip needs two resolvable walking endpoints.');
  const path = sampleNpcLocalWalkPath(fromLocation, toLocation, from, to, 0, true);
  return Math.max(1, (path?.total ?? Math.hypot(to.x - from.x, to.z - from.z)) / NPC_WALK_SPEED_METRES_PER_SECOND);
}

function updateNpcRailTraffic(bootstrap = false) {
  const schedule = regionalRailwayService.schedule;
  if (!schedule) return null;
  const records = [...mobilitySettlementCatalog.values()];
  const stations = schedule.stops.map((stop) => {
    const station = regionalRailwayService.stations.find((s) => s.index === stop.index);
    const settlement = records.find((r) => r.stationId === station?.id);
    if (!station || !settlement) return null;
    return { id: station.id, name: station.name, settlementId: settlement.id,
      residentIds: settlement.residentIds, plan: settlement.plan, routeDistance: stop.distance };
  }).filter(Boolean);
  if (stations.length !== schedule.stops.length) return null;
  for (let index = 0; index < stations.length; index++) {
    const next = stations[(index + 1) % stations.length];
    stations[index].segmentSeconds = ((next.routeDistance - stations[index].routeDistance + schedule.length) % schedule.length)
      / Math.max(1, schedule.cruiseSpeed) + 20; // braking and acceleration allowance
  }
  const result = scheduleRailPassengerTraffic(livingWorldPopulation.worldState, {
    stations, service: activeRailMobilityServices()[0], hour: sky.time * 24, bootstrap,
    excludedActorIds: [...(livingWorldPopulation.dialoguePartnerIds?.() || []), ...(courierRuntime?.castIds() || [])],
    platformLocationFor: (station, actor, leaderId) => ({
      ...platformLocationsForMobility(leaderId)[station.id],
      waitAnchorId: `rail:${station.id}:${actor.id}`,
    }),
    walkDurationFor: npcMobilityWalkDuration,
  });
  if (result.planned.length) {
    livingWorldPopulation.reconcileCanonicalStationRosters();
    settlementSystem.reconcileCanonicalResidents();
  }
  return result;
}

function scheduleNpcMobilityTrips() {
  const state = livingWorldPopulation.worldState;
  if (state.features?.unifiedNpcMobilityEnabled !== true) return null;
  updateNpcRailTraffic();
  // Nobody is sent away mid-conversation. The cadence key is left unstamped, so
  // this batch is planned as soon as the player stops talking rather than lost.
  if (livingWorldPopulation.dialoguePartnerId()) return null;
  const absoluteHours = state.clock.worldHours;
  const dayIndex = Math.floor(absoluteHours / 24);
  const cadenceBucket = Math.floor(absoluteHours / NPC_MOBILITY_CADENCE_HOURS);
  const cadenceKey = `${dayIndex}:${cadenceBucket}`;
  if (lastNpcMobilityCadence === cadenceKey || mobilitySettlementCatalog.size < 2) return null;
  const batch = mobilityOpportunityBatch(dayIndex, cadenceBucket);
  if (batch.settlements.length < 2) return null;
  const plan = planResidentTripBatch(state, {
    worldSeed: world.seed,
    dayIndex,
    cadenceBucket,
    requests: courierMode ? batch.requests.filter(request => !courierRuntime?.isCast(request.actorId)) : batch.requests,
    // A leisure request names nobody until the scheduler picks someone, so the
    // filter above never caught it: the people First Post sends you to find
    // are held at home here, or a writer could leave on a trip with their
    // paper still waiting for the courier.
    excludedActorIds: courierMode ? courierRuntime?.castIds?.() || [] : [],
    maxTrips: 2,
  });
  for (const trip of plan.trips) {
    try { registerPlannedMobilityTrip(trip, batch); } catch (error) {
      console.warn(`[npc mobility] could not bind ${trip.requestId}`, error);
    }
  }
  lastNpcMobilityCadence = cadenceKey;
  return plan;
}

function activeRailMobilityServices() {
  const schedule = regionalRailwayService.schedule;
  if (!schedule) return [];
  const current = schedule.atStation
    ? (regionalRailwayService.stations
      .find((candidate) => candidate.index === schedule.currentStationIndex)
      || regionalRailwayService.stations[schedule.currentStationIndex]) : null;
  const next = regionalRailwayService.stations
    .find((candidate) => candidate.index === schedule.nextStationIndex)
    || regionalRailwayService.stations[schedule.nextStationIndex];
  return [{
    serviceId: schedule.serviceId,
    runId: schedule.serviceRunId,
    phase: schedule.phase,
    stationId: current?.id ?? null,
    nextStationId: next?.id ?? null,
    etaSeconds: schedule.etaSeconds,
    doorFactor: schedule.doorFactor,
    serviceTick: schedule.serviceSeconds,
    dwellRemaining: schedule.dwellRemaining,
    dwell: schedule.dwell,
    departureSequence: schedule.departureSequence,
    npcPassengerLimit: trainPassengerTarget({ worldSeed: world.seed, runId: schedule.serviceRunId,
      departureSequence: schedule.departureSequence, hour: sky.time * 24 }).target,
    boardingApproachFor: npcRailBoardingApproach,
    alightingEgressFor: npcRailAlightingEgress,
  }];
}

function migrationCandidatesFor(settlementId) {
  const settlement = mobilitySettlementCatalog.get(settlementId);
  return (settlement?.plan?.buildings || []).flatMap((building) => {
    if (building.program !== 'dwelling' || !building.ownerHouseholdId) return [];
    const household = livingWorldPopulation.worldState.households?.[building.ownerHouseholdId];
    const sleepingRooms = (building.rooms || [])
      .filter((room) => room.purpose === 'sleeping').length;
    const capacity = Math.max(1, sleepingRooms * 2);
    return household ? [{
      settlementId,
      householdId: household.id,
      homeBuildingId: building.id,
      capacity,
    }] : [];
  });
}

function reconcileNpcMobilityReport(report) {
  if (!report?.itineraryId || !report.transitions?.length) return;
  const state = livingWorldPopulation.worldState;
  const itinerary = loadNpcItinerary(state, report.itineraryId);
  if (!itinerary) return;
  const activityLeg = itinerary.legs.find((leg) => leg.direction === 'activity');
  if (activityLeg && report.transitions.some((receipt) => (
    receipt.type === 'leg.completed' && receipt.legId === activityLeg.id
  ))) {
    const commitmentId = itinerary.purpose?.questId;
    const commitment = commitmentId ? state.commitments?.[commitmentId] : null;
    if (commitment) resolveCommitmentArrival(state, {
      id: `transition:${itinerary.id}:destination`,
      commitmentId,
      destinationKey: itinerary.purpose?.facts?.commitmentDestinationKey
        || commitment.destination.key,
      atHour: state.clock.worldHours,
    });
  }
  if (!report.completed) return;
  const destinationSettlementId = itinerary.destination?.settlementId
    || itinerary.destination?.key;
  const proposal = planNpcMigration({
    state,
    actorId: report.actorId,
    itineraryId: report.itineraryId,
    destinationCandidates: migrationCandidatesFor(destinationSettlementId),
  });
  if (proposal.eligible) applyNpcMigration(state, proposal);
}

function beforeLivingWorldFeaturesChanged({ previous, next }) {
  if (!previous.unifiedNpcMobilityEnabled || next.unifiedNpcMobilityEnabled) return;
  const released = refreshStationDutyRosters({
    state: livingWorldPopulation.worldState,
    contexts: [],
    snapshot: stationDutyRefreshSnapshot,
  });
  stationDutyRefreshSnapshot = released.snapshot;
  stationDutyRosters.clear();
  livingWorldPopulation.reconcileCanonicalStationRosters();
  settlementSystem.reconcileCanonicalResidents();
  npcMobilityPresentation.clear();
  npcJourneyLanterns?.clear();
}

function afterLivingWorldFeaturesChanged({ previous, next }) {
  if (previous.unifiedNpcMobilityEnabled === next.unifiedNpcMobilityEnabled) return;
  lastNpcMobilityCadence = null;
  if (next.unifiedNpcMobilityEnabled) {
    const contexts = [];
    for (const record of [...mobilitySettlementCatalog.values()]) {
      const population = activateSettlementResidents(
        record.plan, livingWorldPopulation.worldState,
      );
      const station = regionalRailwayService.stations
        .find((candidate) => candidate.id === record.stationId)
        || regionalRailwayService.stations
          .find((candidate) => candidate.index === record.plan.site.stationIndex);
      const refreshed = recordMobilitySettlementPlan(record.plan, population, station || null);
      if (refreshed?.stationId) contexts.push({
        stationId: refreshed.stationId,
        settlementId: refreshed.id,
        residentIds: refreshed.residentIds,
      });
    }
    stationDutyContexts = contexts;
    stationDutyRefreshSnapshot = null;
    refreshCanonicalStationDuty();
  }
  livingWorldPopulation.setPlan(livingWorldPopulation.plan);
  settlementSystem.reconcileCanonicalResidents();
}

/**
 * Stand the player just behind an NPC that is walking somewhere, facing them.
 *
 * Behind rather than in front, and close: the point is to watch a journey and
 * follow it, so the traveller should be ahead of the player walking away, not
 * approaching and then passing.
 *
 * If nobody happens to be travelling, one is sent on its way rather than
 * reporting that none exists. Stays run up to 24 in-world hours, so "wait and
 * try again" is the usual answer and is indistinguishable from a broken button.
 */
function jumpToRandomNpc() {
  ensureNavGraph();
  const actor = livingWorldPopulation.travellerInTransit({ force: true });
  if (!actor) return null;
  const where = livingWorldPopulation.actorPosition(actor);
  const heading = actor.journey.heading;
  // The traveller's own direction of travel: (sin, cos) by the same convention
  // the rig and the trail frames use.
  const fx = Math.sin(heading), fz = Math.cos(heading);
  const back = 6.5;      // far enough to see the whole body walking
  const side = 1.6;      // off the trail, so the player is not stood in its path
  const x = where.x - fx * back + fz * side;
  const z = where.z - fz * back - fx * side;
  controls.place(x, z);
  // Look at them: the rig's forward is (-sin yaw, -cos yaw).
  controls.yaw = Math.atan2(-(where.x - x), -(where.z - z));
  const name = actor.identity?.name || 'traveller';
  const destination = actor.journey.destKey || 'somewhere';
  console.info(`[npc] ${name} → ${destination}`
    + ` · ${actor.journey.phase} · ${Math.round(actor.journey.speed * 100) / 100} m/s`
    + ` · leg ${actor.journey.legIndex + 1}/${actor.journey.route?.legs.length ?? 1}`);
  if (!livingWorldPopulation.debug.enabled) {
    console.warn('[npc] living world is disabled — the traveller will not be drawn');
  }
  return { x, z, label: `${name} → ${destination}` };
}

function placeDebugLocation(location, label, randomYaw = false) {
  if (!location) return null;
  if (railLab.riding) railLab.leave(false);
  if (cave.active) cave.exit();
  controls.place(location.x, location.z);
  if (location.tangentX !== undefined) {
    controls.yaw = Math.atan2(-location.tangentX, -location.tangentZ);
  } else if (randomYaw) {
    controls.yaw = Math.random() * Math.PI * 2;
  }
  locationActions.lastLabel = label;
  locationActions.refresh();
  return location;
}

function findRandomDebugLocation(target = null) {
  const radius = 30000;
  const coastTarget = target && target.startsWith('coast-') ? target.slice(6) : null;
  for (let attempt = 0; attempt < (coastTarget ? 12000 : 4000); attempt++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.sqrt(Math.random()) * radius;
    const x = Math.cos(angle) * distance, z = Math.sin(angle) * distance;
    const biome = world.biomeAt(x, z);
    const matches = target === null
      || (coastTarget
        ? biome.coastType === coastTarget && biome.h > 0.8 && biome.h < 24
        : (target === 'mountain' ? biome.h > 120 : biome.id === target));
    if (!matches || biome.id === 'ocean' || biome.h < 1.5 || biome.slope > 0.32) continue;
    const river = world.riverAt(x, z);
    if (river.wet && river.depth > 0.04) continue;
    if (coastTarget) {
      const probes = [[28, 0], [-28, 0], [0, 28], [0, -28]];
      let sea = null, lowest = Infinity;
      for (const [dx, dz] of probes) {
        const ph = world.height(x + dx, z + dz);
        if (ph < lowest) { lowest = ph; sea = { dx, dz }; }
      }
      if (!sea || lowest >= 0.15) continue;
      return { x, z, h: biome.h, tangentX: sea.dx, tangentZ: sea.dz };
    }
    return { x, z, h: biome.h };
  }
  return null;
}

function jumpToNearestLandmark() {
  const p = controls.rig.position;
  const lm = landmarks.nearest(p.x, p.z);
  if (!lm) return null;
  return placeDebugLocation({ x: lm.x + 18, z: lm.z + 18 }, `landmark: ${lm.type}`);
}

function jumpToNearestSettlement() {
  const p = controls.rig.position;
  const site = nearestSettlement(world, p.x, p.z, world.seed, 8);
  if (!site) return null;
  const distance = site.radius * 0.82 + 7;
  return placeDebugLocation({
    x: site.x + Math.cos(site.yaw) * distance,
    z: site.z + Math.sin(site.yaw) * distance,
    tangentX: -Math.cos(site.yaw), tangentZ: -Math.sin(site.yaw),
  }, `settlement: ${site.kind}`);
}

// The nearest heart of a forest stand ('ancient', 'pine' or 'light'): flat,
// dry ground away from villages where that stand has the forest to itself.
const _standWeights = {};
function jumpToForestStand(kind) {
  const p = controls.rig.position;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 1; i <= 6000; i++) {
    const distance = 40 + Math.sqrt(i / 6000) * 14000;
    const angle = i * goldenAngle;
    const x = p.x + Math.cos(angle) * distance, z = p.z + Math.sin(angle) * distance;
    const biome = world.biomeAt(x, z);
    if (biome.id !== 'forest' || biome.slope > 0.18 || world.riverAt(x, z).wet) continue;
    world.forestStand(x, z, biome.m, biome.t, biome.h, _standWeights);
    if (_standWeights[kind] < 0.97) continue;
    if (settlementPlansNear(world, x, z, 260, []).length) continue;
    // station villages' plans may not be warmed yet; their sites always are
    if (stationSettlementSites(world, world.seed).some((site) => Math.hypot(site.x - x, site.z - z) < site.radius + 260)) continue;
    return placeDebugLocation({ x, z }, `forest stand: ${kind}`, true);
  }
  locationActions.current = `no ${kind} forest within ~14 km`;
  return null;
}

// nearest standard landmark of one type, searching outward ring by ring
function jumpToNearestOfType(type, label, approachDistance = 16, excludeKeys = null) {
  const p = controls.rig.position;
  const ci0 = Math.floor(p.x / LM_CELL), cj0 = Math.floor(p.z / LM_CELL);
  for (let r = 0; r <= 40; r++) {
    let best = null, bd = Infinity;
    for (let cj = cj0 - r; cj <= cj0 + r; cj++) {
      for (let ci = ci0 - r; ci <= ci0 + r; ci++) {
        if (Math.max(Math.abs(ci - ci0), Math.abs(cj - cj0)) !== r) continue;
        const lm = landmarkForCell(world, ci, cj, world.seed);
        if (!lm || lm.type !== type) continue;
        if (excludeKeys?.has(lm.key)) continue;
        const d = (lm.x - p.x) ** 2 + (lm.z - p.z) ** 2;
        if (d < bd) { bd = d; best = lm; }
      }
    }
    if (best) {
      const s = Math.SQRT1_2 * approachDistance;
      const location = placeDebugLocation({
        x: best.x + s, z: best.z + s,
        tangentX: -Math.SQRT1_2, tangentZ: -Math.SQRT1_2,   // face the landmark
      }, label);
      return location ? { ...location, landmark: best } : null;
    }
  }
  return null;
}

// A stateful landmark review route. The ordinary nearest lookup would keep
// selecting the tree the player is already standing beside; retaining visited
// keys lets the debug button advance through distinct specimens indefinitely.
const greatTreeReview = { visited: new Set(), index: 0 };
function jumpToGreatTree(reset = false) {
  if (reset) {
    greatTreeReview.visited.clear();
    greatTreeReview.index = 0;
  }
  let result = jumpToNearestOfType('giant', 'Great Tree', 42, greatTreeReview.visited);
  if (!result && greatTreeReview.visited.size > 0) {
    // The world is infinite, but reset gracefully if a custom seed produces no
    // unseen tree within the 40-cell review radius.
    greatTreeReview.visited.clear();
    greatTreeReview.index = 0;
    result = jumpToNearestOfType('giant', 'Great Tree', 42, greatTreeReview.visited);
  }
  if (!result) return null;
  greatTreeReview.visited.add(result.landmark.key);
  greatTreeReview.index++;
  const form = greatTreeArchetype(result.landmark.seed).replace('open', 'open-grown');
  locationActions.lastLabel = `Great Tree ${greatTreeReview.index} · ${form}`;
  locationActions.refresh();
  return result;
}

function jumpToNearestLighthouse() {
  const p = controls.rig.position;
  const lm = nearestMajorLandmark(world, p.x, p.z, world.seed, 8);
  if (!lm) {
    locationActions.current = 'no lighthouse within ~50 km';
    return null;
  }
  // arrive on the land side, looking at the tower (placement aims +X at the sea)
  const c = Math.cos(lm.yaw), s = Math.sin(lm.yaw);
  return placeDebugLocation({
    x: lm.x - c * 30, z: lm.z + s * 30,
    tangentX: c, tangentZ: -s,
  }, 'lighthouse');
}

const riverDebugViewLabels = {
  'upper-main': 'upper river',
  headwater: 'river headwater',
  bend: 'river bend',
  junction: 'tributary join',
  downstream: 'downstream river',
  mouth: 'river mouth',
  delta: 'river delta',
};

function currentRiverDebugViews() {
  return (world.waterField?.plans || []).flatMap(plan =>
    (plan.diagnostics?.trunk?.inspection?.views || []).map(view => ({
      ...view,
      planRegionX: plan.regionX,
      planRegionZ: plan.regionZ,
    })));
}

function jumpToRiverView(kind) {
  const views = currentRiverDebugViews().filter(view => view.kind === kind);
  const player = controls.rig.position;
  views.sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z)
    - Math.hypot(b.x - player.x, b.z - player.z));
  const view = views[0];
  const label = riverDebugViewLabels[kind] || 'river';
  if (!view) {
    locationActions.current = `no active ${label} viewpoint`;
    return null;
  }

  const water = world.riverAt(view.x, view.z);
  const waterY = water.wet ? water.y : world.height(view.x, view.z);
  let best = null;
  for (let distance = 8; distance <= 160; distance += 8) {
    for (let index = 0; index < 24; index++) {
      const angle = index * Math.PI * 2 / 24;
      const x = view.x + Math.cos(angle) * distance;
      const z = view.z + Math.sin(angle) * distance;
      const site = drySafeLanding(x, z);
      if (!site || site.h <= waterY + 0.15) continue;
      const score = distance + site.slope * 20;
      if (!best || score < best.score) best = { x, z, score };
    }
    // Prefer the closest safe bank; farther rings only matter when this one is
    // entirely underwater, too steep, or below the river surface.
    if (best) break;
  }
  if (!best) {
    locationActions.current = `no safe bank beside ${label}`;
    return null;
  }
  const facingX = view.x - best.x, facingZ = view.z - best.z;
  const facingLength = Math.hypot(facingX, facingZ) || 1;
  return placeDebugLocation({
    ...best,
    tangentX: facingX / facingLength,
    tangentZ: facingZ / facingLength,
  }, label);
}

function debugCrossingAnchors() {
  const player = controls.rig.position;
  const views = currentRiverDebugViews().sort((a, b) =>
    Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z));
  const anchors = [{ x: player.x, z: player.z }, ...views];
  const seen = new Set();
  return anchors.filter(anchor => {
    if (!Number.isFinite(anchor.x) || !Number.isFinite(anchor.z)) return false;
    const key = `${Math.floor(anchor.x / walkableSurface.regionSize)}:${Math.floor(anchor.z / walkableSurface.regionSize)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 16);
}

function jumpToDebugCrossing(family, label) {
  // The active water plans' real river viewpoints provide useful search
  // anchors. WalkableSurface then solves the exact current trail crossing in
  // each region, so a regenerated river cannot leave this action at old land.
  for (const anchor of debugCrossingAnchors()) walkableSurface.crossingsAt(anchor.x, anchor.z);
  const kinds = family === 'bridge' ? new Set(['bridge', 'plank-bridge']) : new Set([family]);
  const matches = [...walkableSurface.solved.values()]
    .filter(crossing => crossing && kinds.has(crossing.kind));
  const player = controls.rig.position;
  matches.sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z)
    - Math.hypot(b.x - player.x, b.z - player.z));
  const crossing = matches[0];
  if (!crossing) {
    locationActions.current = `no ${label} crossing near the active rivers`;
    return null;
  }

  const edge = walkableSurface.edges.get(crossing.edgeId);
  if (!edge) {
    locationActions.current = `could not resolve the ${label} path`;
    return null;
  }
  let frame;
  if (crossing.kind === 'bridge' || crossing.kind === 'plank-bridge') {
    // Put the player on the actual arc-laid deck; controls.place resolves the
    // bridge floor from the same active crossing cache.
    frame = trailFrameAtArc(edge, (crossing.arcStart + crossing.arcEnd) * 0.5, {});
  } else if (crossing.kind === 'stepping-stones') {
    // Stones are individual footholds rather than a continuous floor. Start
    // on the dry trail at the near abutment so the player can see the crossing.
    frame = trailFrameAtArc(edge, Math.max(0, crossing.arcStart - 2), {});
  } else {
    frame = { x: crossing.x, z: crossing.z, tangentX: crossing.tangentX, tangentZ: crossing.tangentZ };
  }
  return placeDebugLocation({
    x: frame.x, z: frame.z,
    tangentX: frame.tangentX, tangentZ: frame.tangentZ,
  }, label);
}

const locationActions = {
  choice: 'trailhead',
  current: '',
  lastLabel: 'trailhead',
  refresh() {
    const p = controls.rig.position;
    const biome = world.biomeAt(p.x, p.z);
    this.current = `${this.lastLabel} · ${biome.id} · ${Math.round(biome.h)}m · ${Math.round(p.x)}, ${Math.round(p.z)}`;
  },
  go() {
    if (this.choice === 'home') return placeDebugLocation(homeLocation, 'home');
    if (this.choice === 'home-surface') return placeDebugLocation(homeSurfaceLocation, 'home surface test');
    if (this.choice === 'trailhead') return placeDebugLocation(trailheadLocation, 'trailhead');
    if (this.choice === 'rail-lab') {
      const result = railLab.jumpToLab();
      this.lastLabel = 'Phase-1 rail laboratory';
      this.refresh();
      return result;
    }
    if (this.choice === 'regional-railway') {
      const result = regionalRailway.jumpToPlan();
      this.lastLabel = 'regional railway station';
      this.refresh();
      return result;
    }
    if (this.choice === 'trail-stepping') return jumpToDebugCrossing('stepping-stones', 'trail stepping stones');
    if (this.choice === 'trail-log') return jumpToDebugCrossing('log', 'trail log crossing');
    if (this.choice === 'trail-bridge') return jumpToDebugCrossing('bridge', 'trail plank bridge');
    if (this.choice === 'random-npc') {
      const result = jumpToRandomNpc();
      this.lastLabel = result ? `NPC — ${result.label}` : 'no travellers available yet';
      this.refresh();
      return result;
    }
    if (this.choice === 'cave-spike') {
      const result = cave.enter();
      this.lastLabel = 'phase-3 cave entrance';
      this.refresh();
      return result;
    }
    if (this.choice === 'nearest-trail') {
      const result = jumpToNearestTrail();
      if (result) { this.lastLabel = `trail: ${result.routeClass}`; this.refresh(); }
      return result;
    }
    if (this.choice === 'nearest-cave-trail') return jumpToNearestCaveTrail();
    if (this.choice === 'sea-cave-path') return jumpToNearestCaveTrail(true);
    if (this.choice === 'nearest-landmark') return jumpToNearestLandmark();
    if (this.choice === 'nearest-settlement') return jumpToNearestSettlement();
    if (this.choice === 'great-tree') {
      const result = jumpToGreatTree(true);
      if (!result) this.current = 'no Great Tree found nearby';
      return result;
    }
    if (this.choice === 'next-great-tree') {
      const result = jumpToGreatTree(false);
      if (!result) this.current = 'no Great Tree found nearby';
      return result;
    }
    if (this.choice === 'watchtower') {
      const result = jumpToNearestOfType('tower', 'watchtower ruin');
      if (!result) this.current = 'no watchtower found nearby';
      return result;
    }
    if (this.choice === 'keep') {
      const result = ruinDebug.toKeep();
      this.lastLabel = result ? `keep ${result.entry.outpostSeed >>> 0}` : null;
      if (!result) this.current = 'no keep within ~12 km';
      else this.refresh();
      return result;
    }
    if (this.choice === 'undercroft') {
      const result = ruinDebug.toUndercroft();
      if (!result?.undercroft) this.current = result?.reason || 'no open undercroft nearby';
      else { this.lastLabel = `keep undercroft ${result.undercroft.id}`; this.refresh(); }
      return result;
    }
    if (this.choice === 'lighthouse') return jumpToNearestLighthouse();
    if (this.choice.startsWith('forest-')) return jumpToForestStand(this.choice.slice(7));
    const target = this.choice === 'random' ? null : this.choice.replace('random-', '');
    const location = findRandomDebugLocation(target);
    if (!location) {
      this.current = `no safe ${target || 'random'} location found`;
      return null;
    }
    return placeDebugLocation(location, target ? `random ${target}` : 'random', true);
  },
  randomJump() { this.choice = 'random'; return this.go(); },
  home() { this.choice = 'home'; return this.go(); },
  homeSurface() { this.choice = 'home-surface'; return this.go(); },
  trailhead() { this.choice = 'trailhead'; return this.go(); },
  railLab() { this.choice = 'rail-lab'; return this.go(); },
  regionalRailway() { this.choice = 'regional-railway'; return this.go(); },
  caveTrail() { this.choice = 'nearest-cave-trail'; return this.go(); },
  seaCavePath() { this.choice = 'sea-cave-path'; return this.go(); },
  steppingCrossing() { this.choice = 'trail-stepping'; return this.go(); },
  logCrossing() { this.choice = 'trail-log'; return this.go(); },
  plankBridge() { this.choice = 'trail-bridge'; return this.go(); },
  riverUpper() { return jumpToRiverView('upper-main'); },
  riverHeadwater() { return jumpToRiverView('headwater'); },
  riverBend() { return jumpToRiverView('bend'); },
  riverJoin() { return jumpToRiverView('junction'); },
  riverDownstream() { return jumpToRiverView('downstream'); },
  riverMouth() { return jumpToRiverView('mouth'); },
  riverDelta() { return jumpToRiverView('delta'); },
  randomNpc() { this.choice = 'random-npc'; return this.go(); },
  cave() { this.choice = 'cave-spike'; return this.go(); },
  greatTree() { this.choice = 'great-tree'; return this.go(); },
  nextGreatTree() { this.choice = 'next-great-tree'; return this.go(); },
  watchtower() { this.choice = 'watchtower'; return this.go(); },
  keep() { this.choice = 'keep'; return this.go(); },
  undercroft() { this.choice = 'undercroft'; return this.go(); },
  lighthouse() { this.choice = 'lighthouse'; return this.go(); },
  settlement() { this.choice = 'nearest-settlement'; return this.go(); },
  forestStand(kind = 'ancient') { this.choice = `forest-${kind}`; return this.go(); },
};
locationActions.refresh();

// Stable scene setup for headset performance comparisons. The measurement
// runner deliberately lives outside the scene systems: it only orchestrates
// existing travel/weather controls and samples the same frame telemetry used
// by the XR runtime governor.
let denseMeadowBenchmarkLocation = null;
function findDenseMeadowBenchmarkLocation() {
  if (denseMeadowBenchmarkLocation) return denseMeadowBenchmarkLocation;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  let best = null;
  for (let i = 1; i <= 2400; i++) {
    const distance = 140 + Math.sqrt(i / 2400) * 7200;
    const angle = i * goldenAngle + (world.seed % 997) * 0.001;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    const biome = world.biomeAt(x, z);
    if (biome.id !== 'grassland' || biome.h < 2 || biome.h > 38
        || biome.slope > 0.13 || world.riverAt(x, z).wet) continue;
    const openness = world.openFactor(x, z);
    const grove = world.groveFactor(x, z);
    const score = openness * 2.2 - grove * 1.4 - biome.slope * 7
      - Math.abs(biome.h - 16) * 0.012;
    if (!best || score > best.score) best = { x, z, h: biome.h, score };
  }
  denseMeadowBenchmarkLocation = best || trailheadLocation;
  return denseMeadowBenchmarkLocation;
}

function prepareQuestBenchmarkScene(benchmarkScene) {
  if (railLab.riding) railLab.leave(false);
  if (regionalRailwayService.riding) regionalRailwayService.leave(false);
  if (cave.active) cave.exit();
  carriedLantern.setEnabled(false);
  weather.setForcedMistyDawn(false);

  if (benchmarkScene.id === 'dense-meadow') {
    weather.setForced('clear');
    sky.time = 0.50;
    return placeDebugLocation({
      ...findDenseMeadowBenchmarkLocation(), tangentX: 0.707, tangentZ: -0.707,
    }, 'Quest benchmark · dense meadow');
  }
  if (benchmarkScene.id === 'storm-water') {
    weather.setForced('storm');
    sky.time = 0.58;
    return jumpToDebugCrossing('stepping-stones', 'Quest benchmark · storm / water')
      || jumpToRiverView('bend');
  }
  if (benchmarkScene.id === 'station-train') {
    weather.setForced('scattered');
    sky.time = 0.44;
    regionalRailway.generate();
    return regionalRailway.jumpToPlan();
  }
  if (benchmarkScene.id === 'cave-lantern') {
    weather.setForced('clear');
    sky.time = 0.02;
    carriedLantern.setEnabled(true);
    return cave.reviewEntranceLighting();
  }
  throw new Error(`Unknown benchmark scene: ${benchmarkScene.id}`);
}

function questBenchmarkContext() {
  let gpu = 'unknown';
  try {
    const gl = renderer.getContext();
    gpu = gl.getParameter(gl.RENDERER) || gpu;
  } catch (error) { /* renderer metadata is optional */ }
  const profile = xrPerformance.activeProfile || xrPerformance.selectedProfile;
  return {
    userAgent: navigator.userAgent,
    gpu,
    worldSeed: world.seed,
    profile: profile.name,
    worldTier: xrWorldDebug.tier,
    framebufferScale: profile.framebufferScale,
    foveation: (() => {
      try { return renderer.xr.getFoveation(); } catch (error) { return profile.foveation; }
    })(),
    refreshRate: xrPerformance.telemetry.refreshRate,
    runtimeMode: xrRuntime.debug.mode,
    runtimeStage: xrRuntime.stage?.label || xrRuntime.debug.stage,
    position: {
      x: Math.round(controls.rig.position.x),
      y: Math.round(controls.rig.position.y),
      z: Math.round(controls.rig.position.z),
    },
    weather: weather.current?.archetype || 'unknown',
    clock: sky.clockString(),
    lanternEnabled: carriedLantern.enabled,
    caveActive: cave.active,
    xrExperiments: xrExperiments.snapshot(),
  };
}

function beginControlledQuestBenchmark() {
  const snapshot = {
    runtimeMode: xrRuntime.mode,
    inputLocked: controls.inputLocked,
  };
  controls.setInputLocked(true);
  xrRuntime.setMode('recovery');
  return snapshot;
}

function endControlledQuestBenchmark(snapshot) {
  if (!snapshot) return;
  controls.setInputLocked(snapshot.inputLocked);
  xrRuntime.setMode(snapshot.runtimeMode);
}

const questBenchmark = new QuestBenchmarkRunner({
  prepareScene: prepareQuestBenchmarkScene,
  canRun: () => renderer.xr.isPresenting && xrPerformance.presenting,
  isSceneReady: () => chunkMgr.pendingNearby() === 0 && chunkMgr.results.length === 0,
  beginControlledRun: beginControlledQuestBenchmark,
  endControlledRun: endControlledQuestBenchmark,
  context: questBenchmarkContext,
});
const xrExperiments = new XRExperimentController({
  renderer,
  actionHud: xrActionHud,
  xrPerformance,
  threeRevision: THREE.REVISION,
  isSceneBenchmarkRunning: () => questBenchmark.running,
});
questBenchmark.onComplete = (report) => {
  console.log('Quest benchmark complete', report);
  console.table(report.results.map((result) => ({
    scene: result.label,
    fps: result.averageFps,
    missed: `${result.missedPercent}%`,
    cpuP95: result.cpuMs?.p95,
    gpuP95: result.gpuMs?.p95 ?? 'unsupported',
    callsP95: result.render?.p95DrawCalls,
    trianglesP95: result.render?.p95Triangles,
  })));
  if (report.aggregates?.length) console.table(report.aggregates);
};

const NARRATIVE_SNAPSHOT_STORAGE_PREFIX = 'wander.narrativeGraph.snapshot.v1.';
const narrativeSnapshotStorageKey = (seed) => `${NARRATIVE_SNAPSHOT_STORAGE_PREFIX}${
  (Number(seed) || 1) >>> 0
}`;

/**
 * Capture the whole narrative graph and open the mindmap viewer on it.
 *
 * A snapshot, not a live feed: the projection is taken synchronously inside
 * this click so what the reader explores is exactly the world state at the
 * moment they asked, and nothing they see shifts while they read it.
 *
 * The object is handed over by reference on window, because a populated world
 * serializes to more than the localStorage quota allows. The stored copy is a
 * best-effort convenience so reloading the viewer tab still has something to
 * draw, and its failure is expected rather than exceptional.
 */
const narrativeGraphActions = {
  open: () => {
    let snapshot;
    try {
      snapshot = buildNpcNarrativeSnapshot({
        state: livingWorldPopulation.worldState,
        settlementPlans: mobilitySettlementCatalog,
        capturedAtHours: livingWorldPopulation.worldState.clock.worldHours,
      });
    } catch (error) {
      console.error('[narrative graph] snapshot failed', error);
      return;
    }
    window.__WANDER_NARRATIVE_SNAPSHOT__ = snapshot;
    const snapshotSeed = Number(snapshot.worldSeed) || Number(world.seed) || 1;
    const snapshotKey = narrativeSnapshotStorageKey(snapshotSeed);
    try {
      localStorage.setItem(snapshotKey, JSON.stringify(snapshot));
    } catch {
      try { localStorage.removeItem(snapshotKey); } catch { /* optional */ }
    }
    const query = `?v=worldscope1&worldSeed=${encodeURIComponent(snapshotSeed)}`;
    window.open(`./narrative-graph.html${query}`, 'wander-narrative-graph');
  },
};

const debugGui = setupDebugGUI({
  post, ghibliStyle, sky, weather, rain, quality, chunkMgr, locationActions, renderer, controls,
  cave, carriedLantern, animals, railLab, regionalRailway, regionalRailwayTrack,
  regionalRailwayService, livingWorldPopulation, narrativeGraphActions, npcRetrievalSetting, npcRetrievalActions,
  shadowDebug, grassTrailDebug: grassField.trailDebug, xrPerformance, xrRuntime,
  xrBenchmark: questBenchmark,
  xrGrassFieldDebug: grassField.xrDebug,
  xrMaterialVariantDebug,
  xrWorldDebug,
  xrExperiments,
  comfort, applyComfort,
  livingWorldSetting, setLivingWorldAIEnabled, setLivingWorldAIProvider, setNpcSpeechEnabled, setNpcLiveVoiceEnabled,
});

// --- UI -----------------------------------------------------------------------

// Indoors, the HUD names the place: whose household, whose business, which
// church. In First Post the village itself is never named here; that is
// learned from its name board.
const hudIndoors = document.getElementById('hud-indoors'), hudIndoorsName = document.getElementById('hud-indoors-name');
let hudIndoorsAt = 0, hudIndoorsLabel = '';
function updateIndoorsLabel() {
  const now = performance.now();
  if (now - hudIndoorsAt < 300 || !hudIndoors) return;
  hudIndoorsAt = now;
  const p = controls.rig.position;
  let label = '';
  if (!regionalRailwayService.riding) {
    for (const current of settlementSystem.active.values()) {
      const site = current.site;
      if (!current.plan || Math.hypot(site.x - p.x, site.z - p.z) > (site.radius || 200) + 60) continue;
      const building = current.plan.buildings.find(item => interiorInterest(item, p).inside);
      if (!building) continue;
      label = buildingPlaceLabel(building, { settlementName: courierMode ? null : settlementPlaceAt(site.x, site.z, 1)?.name || null }) || '';
      break;
    }
  }
  if (label === hudIndoorsLabel) return;
  hudIndoorsLabel = label;
  hudIndoorsName.textContent = label;
  hudIndoors.classList.toggle('show', !!label);
}

// The debug panel, frame counter and AI status are for whoever builds the
// world. They stay out of sight until Shift is tapped three times (or the page
// is opened with ?debug), and the same three taps put them away again.
function setDebugVisible(visible) {
  document.body.classList.toggle('debug-visible', visible);
  if (visible) debugGui?.show?.(); else debugGui?.hide?.();
}
setDebugVisible(launchParams.has('debug'));
let debugShiftTaps = [];
window.addEventListener('keydown', event => {
  if (event.key !== 'Shift' || event.repeat) return;
  const now = performance.now();
  debugShiftTaps = [...debugShiftTaps.filter(at => now - at < 900), now];
  if (debugShiftTaps.length < 3) return;
  debugShiftTaps = [];
  setDebugVisible(!document.body.classList.contains('debug-visible'));
}, true);

const overlay = document.getElementById('overlay');
const startButton = document.getElementById('start-button');
if (explicitPreview && startButton) startButton.textContent = 'Explore water preview';
const statusEl = document.getElementById('status');
const hudStatus = document.getElementById('hud-status');
const compass = document.getElementById('compass');
const compassNeedle = document.getElementById('compass-needle');
const compassPoint = document.getElementById('compass-point');
const compassDegrees = document.getElementById('compass-degrees');
const courierEntryButton = document.getElementById('courier-entry-button');
const courierReturnUrl = () => {
  const saved = sessionStorage.getItem(COURIER_PREFIX + 'return-url');
  if (saved) return saved;
  const url = new URL(location.href); url.searchParams.set('courier', 'off'); url.searchParams.delete('wanderSeed'); return url.href;
};
// The station board waits behind a quiet button in the corner. First Post is
// solo, so there it explains where multiplayer lives and offers to go there.
const multiplayerCorner = setupMultiplayerCorner({ courierMode,
  openWorld: () => { const url = new URL(courierReturnUrl()); url.searchParams.set('board', '1'); location.href = url.href; },
  onOpen: () => { if (!courierMode) multiplayerSession?.refreshDepartures?.(); } });
if (!courierMode && launchParams.has('board')) multiplayerCorner.open();
// (The open world's own title and invitation are set by the landing page as it opens.)
if (courierEntryButton) courierEntryButton.addEventListener('click', event => {
  event.stopPropagation();
  if (courierMode) { location.href = courierReturnUrl(); return; }
  sessionStorage.setItem(COURIER_PREFIX + 'return-url', location.href);
  const url = new URL(location.href); url.searchParams.set('courier', COURIER_SCENARIO); url.searchParams.delete('wanderSeed'); location.href = url.href;
});
if (courierMode) {
  document.getElementById('departures-panel').style.display = 'none';
  courierEntryButton.textContent = 'Wander freely instead';
  startButton.textContent = 'Begin your round'; startButton.disabled = true;
  courierRuntime = new CourierRuntime({ world, scene, renderer, camera, controls, animals,
    population: livingWorldPopulation, director: livingWorldDirector, rail: regionalRailwayService,
    horseRiding, structureCollision, groundAt: (x, z) => walkableSurface.groundAt(x, z),
    getNavGraph: ensureNavGraph, getSettlementCatalog: () => mobilitySettlementCatalog,
    getVoiceNpcId: () => npcLiveVoice?.encounter?.actor?.identity?.id || null,
    // Voice the resident can start a conversation in, and speak authored lines through.
    voice: {
      ready: () => !!(npcLiveVoice?.enabled && npcLiveVoice.ready && !npcLiveVoice.paused),
      enabled: () => !!npcLiveVoice?.enabled,
      greet: (actor, text, options) => npcLiveVoice?.greet?.(actor, text, options) ?? false,
      say: (text, options) => npcLiveVoice?.say?.(text, options) ?? false,
      state: () => ({ enabled: !!npcLiveVoice?.enabled, ready: !!npcLiveVoice?.ready, paused: !!npcLiveVoice?.paused,
        encounter: npcLiveVoice?.encounter?.actor?.identity?.name || null, lastError: npcLiveVoice?.lastError || null,
        status: livingWorldSetting.liveVoiceStatus || '' }),
    },
    recordSettlement: recordMobilitySettlementPlan,
    returnToNormal: () => { location.href = courierReturnUrl(); },
    setStatus: text => { statusEl.textContent = text; },
    getNight: () => sky.nightAmt || 0,
    getClock: () => ({ hour: sky.time * 24, sun: sky.sunElevation, day: sky.dayIndex }),
    isPlaying: () => started && ready && !regionSwap.loading && (renderer.xr.isPresenting
      || desktopUiState === 'playing' || livingWorldPopulation.dialogueOpen),
    onPanelOpen: () => {
      desktopUiState = renderer.xr.isPresenting ? 'xr' : 'courier-panel'; overlay.classList.add('hidden');
      if (document.pointerLockElement === renderer.domElement) { npcPointerReleasePending = true; document.exitPointerLock(); }
      syncLiveVoiceAvailability();
    },
    onPanelClose: () => {
      desktopUiState = renderer.xr.isPresenting ? 'xr' : 'playing'; overlay.classList.add('hidden');
      if (!renderer.xr.isPresenting) {
        try { renderer.domElement.requestPointerLock?.()?.catch?.(() => {}); } catch { /* optional pointer lock */ }
      }
      syncLiveVoiceAvailability();
    },
    onPrepared: point => {
      controls.place(point.x, point.z); controls.yaw = 0; ready = false; autoRailDone = true;
      startButton.textContent = livingWorldPopulation.worldState.courier.sequence ? 'Continue your round' : 'Begin your round';
      statusEl.textContent = 'Preparing your courier starting place…';
    },
  });
  const resetProof = document.createElement('button');
  resetProof.textContent = 'Start a new round'; resetProof.className = courierEntryButton.className; resetProof.type = 'button';
  resetProof.addEventListener('click', event => {
    event.stopPropagation();
    if (confirm('Start a new round? This erases your First Post progress, map and notebook pages on this device.')) {
      courierRuntime.restart().catch(error => { statusEl.textContent = 'First Post could not be restarted: ' + error.message; });
    }
  });
  courierEntryButton.after(resetProof);
}
const underwaterEl = document.getElementById('underwater');
const controlsButtonEl = document.getElementById('controls-button');
const controlsModalEl = document.getElementById('controls-modal');
const controlsCloseEl = document.getElementById('controls-close');
const xrSettingsEl = document.getElementById('xr-profile-settings');
const xrProfileEl = document.getElementById('xr-profile');
const requestedQuestBenchmark = new URLSearchParams(window.location.search)
  .get('questBenchmark');
const xrProfileNoteEl = document.getElementById('xr-profile-note');
const departuresPanelEl = document.getElementById('departures-panel');
const departuresRefreshEl = document.getElementById('departures-refresh');
const openRegionEl = document.getElementById('open-region-to-visitors');
if (world.generationVersion === 3 && !(multiplayerSession.regionalNetworking && worldGenerationFor(world).layout === 'regional') && departuresPanelEl) {
  departuresPanelEl.style.display = 'none';
  if (openRegionEl) { openRegionEl.checked = false; openRegionEl.disabled = true; }
  const previewVisitNote = document.createElement('p');
  previewVisitNote.textContent = 'Water previews are single-player. Visits are available in the standard world.';
  previewVisitNote.style.cssText = 'max-width:340px;font:12px/1.5 system-ui;opacity:.7';
  departuresPanelEl.after(previewVisitNote);
}
const playerNameInputEl = document.getElementById('player-name');
const playerNameSaveEl = document.getElementById('player-name-save');
const playerNameNoteEl = document.getElementById('player-name-note');
const settingsPlayerNameInputEl = document.getElementById('settings-player-name');
const settingsPlayerNameSaveEl = document.getElementById('settings-player-name-save');
const settingsPlayerNameNoteEl = document.getElementById('settings-player-name-note');
let started = false;

function syncPlayerNameUI(note = '') {
  if (playerNameInputEl) playerNameInputEl.value = multiplayerIdentity.nameConfirmed ? multiplayerIdentity.displayName : '';
  if (settingsPlayerNameInputEl) settingsPlayerNameInputEl.value = multiplayerIdentity.nameConfirmed ? multiplayerIdentity.displayName : '';
  if (playerNameNoteEl) playerNameNoteEl.textContent = note || (multiplayerIdentity.nameConfirmed
    ? `Other players see ${multiplayerIdentity.displayName}. NPCs learn it only in conversation.`
    : 'Choose a name before entering the world.');
}

function savePlayerName(value) {
  if (!String(value || '').trim()) {
    syncPlayerNameUI('Enter a name before entering the world.');
    playerNameInputEl?.focus?.();
    return false;
  }
  Object.assign(multiplayerIdentity, updateIdentityDisplayName(multiplayerIdentity, value));
  multiplayerSession.updateProfile(multiplayerIdentity);
  syncPlayerNameUI('Saved. Other players will see this above your avatar.');
  if (settingsPlayerNameNoteEl) settingsPlayerNameNoteEl.textContent = 'Saved. NPCs still learn your name only if you tell them.';
  return true;
}

function hasPlayerName() {
  if (multiplayerIdentity.nameConfirmed) return true;
  syncPlayerNameUI('Choose a name before hosting, visiting, or entering the world.');
  playerNameInputEl?.focus?.({ preventScroll: true });
  return false;
}

for (const element of [playerNameInputEl, playerNameSaveEl, settingsPlayerNameInputEl, settingsPlayerNameSaveEl]) {
  element?.addEventListener('click', (event) => event.stopPropagation());
  element?.addEventListener('keydown', (event) => event.stopPropagation());
}
playerNameSaveEl?.addEventListener('click', () => savePlayerName(playerNameInputEl.value));
settingsPlayerNameSaveEl?.addEventListener('click', () => savePlayerName(settingsPlayerNameInputEl.value));
playerNameInputEl?.addEventListener('keydown', (event) => {
  // Enter signs the sheet and moves on to Begin.
  if (event.key === 'Enter' && savePlayerName(playerNameInputEl.value)) startButton?.focus({ preventScroll: true });
});
settingsPlayerNameInputEl?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') savePlayerName(settingsPlayerNameInputEl.value);
});
syncPlayerNameUI();

departuresPanelEl?.addEventListener('click', (event) => event.stopPropagation());
departuresPanelEl?.addEventListener('keydown', (event) => event.stopPropagation());
departuresRefreshEl?.addEventListener('click', () => {
  setMultiplayerStatus('checking the station board…');
  multiplayerSession.refreshDepartures();
});
openRegionEl?.addEventListener('change', () => {
  try { localStorage.setItem('wander.multiplayer.openRegion', String(openRegionEl.checked)); } catch { /* optional */ }
  if (!openRegionEl.checked) {
    multiplayerSession.closeRegion();
    setMultiplayerStatus('your region is private');
    return;
  }
  // Ticking the box is the whole of the consent, so it has to take effect when
  // it is ticked. It used to be read once and only once, on the click that
  // starts the game, which made the board impossible to use as intended: the
  // panel is on the departure hall screen, the only way to register was to
  // leave that screen, and so nobody was ever listed while anybody was looking.
  openHostedRegion();
});

/**
 * Put this region on the board, unless it is already there.
 *
 * Reached from the checkbox and again from the click that starts the game, for
 * the player who ticked the box before arriving. Opening twice would re-register
 * the listing and rebuild the signal socket under any visitor already on their
 * way in, so the second caller does nothing.
 */
function openHostedRegion() {
  if (courierMode) return;
  if (openRegionEl?.checked && !hasPlayerName()) return;
  ensureHomeOrigin();
  if (!openRegionEl?.checked || ['host', 'guest'].includes(multiplayerSession.role)) return;
  setMultiplayerStatus('putting your region on the board…');
  multiplayerSession.openRegion({ visibility: 'public', allowVisitors: true })
    .then((region) => {
      // Seed/layout are carried by the ticket, while the first reliable state
      // packet must also start from the host's current clock and public world.
      // Publish before a visitor can be admitted so an arrival on the same
      // frame does not receive the authority's empty bootstrap snapshot.
      multiplayerAuthority.setDefaultViewpoint(controls.rig.position);
      multiplayerSession.publishSharedWorld(captureSharedWorldState(), Date.now(), { force: true });
      setMultiplayerStatus(`your region is on the board · ${region.regionName}`);
    })
    .catch((error) => setMultiplayerStatus(`cannot open region · ${error.message}`));
}

/**
 * Keep the board current while somebody is standing in front of it.
 *
 * A departures board is a live thing -- another traveller may open their region
 * while you are reading it -- but this was fetched exactly once, at page load.
 * Two players who opened the game at the same time each held a list taken
 * before the other had opened anything, and short of pressing refresh by hand
 * neither ever saw the other appear.
 */
const DEPARTURE_POLL_MS = 15_000;
let departuresPolling = false;
let departuresPollTimer = null;
function pollDepartures(active) {
  if (courierMode) return;
  departuresPolling = active;
  if (departuresPollTimer) clearInterval(departuresPollTimer);
  // Deliberately not gated on visibilityState. Skipping the poll while the page
  // reports itself hidden looks like a free saving and is not: anything that
  // reports hidden while somebody is in fact reading the board -- an embedded
  // view, a pane that never claims focus -- stops refreshing for good, which is
  // the very failure this poll exists to prevent. Browsers already throttle
  // timers in background tabs, so the saving is theirs to make, not ours.
  departuresPollTimer = active
    ? setInterval(() => multiplayerSession.refreshDepartures(), DEPARTURE_POLL_MS)
    : null;
}
// Coming back to the window is the moment the board is read, and waiting out
// the rest of an interval to refresh it is the whole bug again in miniature.
// Two windows on one machine is the ordinary way to try this, and the one being
// looked at is by definition the one that was just hidden.
// Coming back to the window is the moment the board is read, and a timer that
// the browser throttled while the tab was buried may be a minute from firing.
document.addEventListener('visibilitychange', () => {
  if (departuresPolling && document.visibilityState === 'visible') multiplayerSession.refreshDepartures();
});
pollDepartures(true);
window.addEventListener('wander:admission-request', (event) => {
  // Only the diegetic route asks. Opening the region is already the permission,
  // so with direct travel the session admits the visitor itself — and this
  // listener would otherwise race it and answer first. It answered `false`,
  // because a blocking confirm() resolves to "no" wherever dialogs are
  // suppressed, which is every automated browser and some real ones.
  if (!DIEGETIC_TRAVEL) return;
  const request = event.detail;
  // Keep the decision explicit and local to the host. A future keeper UI can
  // replace this confirm without changing the signaling or ticket contract.
  const approved = typeof window.confirm === 'function'
    ? window.confirm(`${request.playerName || 'A traveller'} is asking to visit your region. Allow them aboard the red commuter?`)
    : false;
  multiplayerSession.decideAdmission(request, approved, approved ? '' : 'The host is not receiving visitors right now.')
    .catch((error) => setMultiplayerStatus(`admission failed · ${error.message}`));
});

const updateXRProfileUI = ({ name, profile, pending = false }) => {
  xrProfileEl.value = name;
  xrProfileNoteEl.textContent = pending
    ? `${profile.label} will apply to the next VR session`
    : `${profile.label} · ${profile.framebufferScale.toFixed(2)}× eye buffer · ${profile.preferredFrameRate} Hz target`;
};
xrPerformance.onSelectionChange = updateXRProfileUI;
updateXRProfileUI({ name: xrPerformance.selectedName, profile: xrPerformance.selectedProfile });
xrSettingsEl.addEventListener('click', (event) => event.stopPropagation());
xrProfileEl.addEventListener('change', () => xrPerformance.selectProfile(xrProfileEl.value));

if (openRegionEl) {
  // A box that comes back ticked has to mean what it says. Restoring only the
  // tick left a returning host looking at their own consent while listed
  // nowhere, which is indistinguishable from the board being broken.
  openRegionEl.checked = savedBool('wander.multiplayer.openRegion', false);
  openHostedRegion();
}
// Some Chrome builds can stall inside the native availability probe. Never
// touch the model API during world startup: feature-detect synchronously, then
// create the model only from an explicit opening gesture.
if (livingWorldSetting.provider === 'local') {
  const state = 'LanguageModel' in globalThis ? 'optional' : 'unsupported';
  livingWorldDirector.availabilityState = state;
  updateLivingWorldModelStatus({ state });
}

// The controls door in the corner of the concourse. Every click inside it has to
// be kept off the overlay, whose own click is what starts the walk.
controlsModalEl?.addEventListener('click', (event) => {
  event.stopPropagation();
  if (event.target === controlsModalEl) closeControlsModal();
});
const openControlsModal = () => {
  controlsModalEl?.classList.add('open');
  controlsCloseEl?.focus?.({ preventScroll: true });
};
function closeControlsModal() {
  controlsModalEl?.classList.remove('open');
  controlsButtonEl?.focus?.({ preventScroll: true });
}
controlsButtonEl?.addEventListener('click', (event) => {
  event.stopPropagation();
  openControlsModal();
});
controlsCloseEl?.addEventListener('click', (event) => {
  event.stopPropagation();
  closeControlsModal();
});
window.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !controlsModalEl?.classList.contains('open')) return;
  // Escape reads as pause once you are walking (it is what releases pointer
  // lock). While the sheet is up it belongs to the sheet, so keep it from
  // travelling on to anything that later wants it for pausing.
  event.stopPropagation();
  closeControlsModal();
});

overlay.addEventListener('click', async () => {
  if (!ready) return;
  if (courierMode && !courierRuntime?.prepared) return;
  // Typing a name and pressing Begin signs it: no separate Save step.
  if (!multiplayerIdentity.nameConfirmed && playerNameInputEl?.value.trim()) savePlayerName(playerNameInputEl.value);
  if (!hasPlayerName()) return;
  const firstStart = !started;
  started = true;
  openHostedRegion();
  // The board is behind the overlay from here on, so stop asking for it.
  pollDepartures(false);
  if (multiplayerDepartureSelection) {
    setMultiplayerStatus(`arrive at the station · ${multiplayerDepartureSelection.regionName} is on the board`);
  }
  desktopUiState = 'resuming';
  overlay.classList.add('hidden');
  controls.suspendInput();
  try {
    // Pointer lock must be the first activation-gated operation in this click.
    // LanguageModel.create() may also require the same transient activation.
    notePointerLockRequest('overlay-click');
    const request = renderer.domElement.requestPointerLock?.();
    request?.catch?.(handlePointerLockFailure);
  } catch (error) {
    handlePointerLockFailure(error);
  }
  npcSpeechPlayer.unlock();
  await audio.start();
  // Live voice mode is on by default: it asks for the microphone with this click.
  if (firstStart && livingWorldSetting.liveVoicePreferred && !npcLiveVoice?.enabled) applyNpcLiveVoice(true);
});

document.addEventListener('pointerlockchange', () => {
  if (renderer.xr.isPresenting) return;
  const locked = document.pointerLockElement === renderer.domElement;
  if (courierRuntime?.ui?.isOpen) {
    if (locked) document.exitPointerLock();
    desktopUiState = 'courier-panel'; overlay.classList.add('hidden'); controls.suspendInput(); return;
  }
  if (!locked) {
    pointerLockDebug.lastUnlockAt = pointerLockNow();
    pointerLockDebug.lastUnlockState = desktopUiState;
    console.log('[pointerlock] unlocked', { desktopUiState });
  }
  if (locked) {
    npcPointerReleasePending = false;
    // A late request from the previous Close click must not steal a newly
    // opened conversation's keyboard focus or enable walking behind its input.
    if (desktopUiState === 'npc-dialogue') {
      npcPointerReleasePending = true;
      document.exitPointerLock?.();
      controls.suspendInput();
      return;
    }
    desktopUiState = 'playing';
    overlay.classList.add('hidden');
    controls.enabled = !courierMode || !regionalRailwayService.seated;
    controls.allowLook = courierMode && (horseRiding.riding || regionalRailwayService.seated);
    renderer.domElement.focus?.({ preventScroll: true });
    // A persisted AI preference may not have initialized during this page
    // visit. Wait until pointer lock is confirmed so model creation can never
    // race or consume the click-to-walk activation first.
    if (livingWorldSetting.enabled && !livingWorldDirector.aiReady) {
      livingWorldDirector.initializeFromUserGesture(true);
    }
    return;
  }
  // exitPointerLock from opening the chat can report its event after Close.
  // Consume that release without turning the newly resumed walk into a pause.
  if (npcPointerReleasePending) {
    npcPointerReleasePending = false;
    if (desktopUiState === 'playing') return;
  }
  if (desktopUiState === 'npc-dialogue') {
    overlay.classList.add('hidden');
    controls.suspendInput();
    livingWorldPopulation.setPointerReleased();
    return;
  }
  if (started) {
    desktopUiState = 'paused';
    overlay.classList.remove('hidden');
    controls.suspendInput();
    startButton.focus({ preventScroll: true });
  }
});
document.addEventListener('pointerlockerror', handlePointerLockFailure);
renderer.domElement.addEventListener('pointerdown', () => {
  if (desktopUiState !== 'playing' || renderer.xr.isPresenting
    || document.pointerLockElement === renderer.domElement) return;
  // Keyboard walking remains usable after a rejected Close request. A fresh
  // click on the world restores mouselook when the browser permits it.
  try {
    notePointerLockRequest('world-click');
    const request = renderer.domElement.requestPointerLock?.();
    request?.catch?.(handlePointerLockFailure);
  } catch (error) { handlePointerLockFailure(error); }
});
let desktopRenderSnapshot = null;
renderer.xr.addEventListener('sessionstart', async () => {
  courierRuntime?.ui?.close({ suspend: true });
  // The mobile page may have loaded at a desktop low tier. Preserve it exactly
  // and freeze its adaptive controller; XR profile policy is independent.
  desktopRenderSnapshot = {
    qualityLevel: quality.level,
    qualityLocked: quality.locked,
    qualitySuspended: quality.suspended,
    toneMapping: renderer.toneMapping,
    toneMappingExposure: renderer.toneMappingExposure,
    sunShadowLayerMask: sky.sun.shadow.camera.layers.mask,
    xrPreviewProfile: xrVisualPreview ? xrVisualProfile?.name : null,
  };
  livingWorldPopulation.abandonDialogue({ notify: false });
  desktopUiState = 'xr';
  quality.setSuspended(true);
  started = true;
  overlay.classList.add('hidden');
  controls.enabled = true;
  xrActionHud.setActive(true);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; // VR renders direct (no post grade)
  const xrSession = renderer.xr.getSession();
  npcSpeechPlayer.unlock();
  // Permission and audio are initialized by the Live voice toggle before VR.
  // Session visibility remains authoritative even if the flat page is hidden.
  xrSession.addEventListener('visibilitychange', syncLiveVoiceAvailability);
  xrSession.addEventListener('end', () => {
    xrSession.removeEventListener('visibilitychange', syncLiveVoiceAvailability);
  }, { once: true });
  syncLiveVoiceAvailability();
  const xrPerformanceStart = xrPerformance.startSession(xrSession);
  const xrExperimentStart = xrExperiments.startSession(xrSession);
  applyXRVisualProfile(xrPerformance.selectedProfile);
  await Promise.all([
    xrPerformanceStart,
    xrExperimentStart,
    audio.start(),
  ]);
  if (requestedQuestBenchmark) {
    if (requestedQuestBenchmark === 'suite') questBenchmark.startSuite();
    else questBenchmark.startScene(requestedQuestBenchmark);
  }
});
renderer.xr.addEventListener('sessionend', () => {
  courierRuntime?.ui?.close({ suspend: true });
  const previewProfile = desktopRenderSnapshot?.xrPreviewProfile || null;
  restoreDesktopVisuals({
    shadowLayerMask: desktopRenderSnapshot?.sunShadowLayerMask ?? 1,
  });
  xrExperiments.endSession();
  xrActionHud.setActive(false);
  questBenchmark.stop('XR session ended');
  xrPerformance.endSession();
  if (desktopRenderSnapshot) {
    quality.level = desktopRenderSnapshot.qualityLevel;
    quality.locked = desktopRenderSnapshot.qualityLocked;
    renderer.toneMapping = desktopRenderSnapshot.toneMapping;
    renderer.toneMappingExposure = desktopRenderSnapshot.toneMappingExposure;
    quality.setSuspended(desktopRenderSnapshot.qualitySuspended);
    quality.apply();
    desktopRenderSnapshot = null;
    if (previewProfile) {
      quality.setSuspended(true);
      applyXRVisualProfile(xrProfileForName(previewProfile), { preview: true });
    }
  } else {
    renderer.toneMapping = THREE.NoToneMapping;
    quality.setSuspended(false);
  }
  desktopUiState = 'paused';
  syncLiveVoiceAvailability();
  controls.suspendInput();
  overlay.classList.remove('hidden');
  startButton.focus({ preventScroll: true });
});

// `?xrPreview=painterly` / `?xrPreview=survival` is an explicit desktop A/B
// harness. It exercises the Phase-2 materials and geometry through the normal
// browser renderer, while an unadorned URL remains the untouched desktop path.
const xrPreviewName = new URLSearchParams(window.location.search).get('xrPreview');
if (xrPreviewName) {
  quality.setSuspended(true);
  applyXRVisualProfile(xrProfileForName(xrPreviewName), { preview: true });
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  post.setSize(window.innerWidth, window.innerHeight);
});

// --- main loop ------------------------------------------------------------------

let ready = false;
let hudTimer = 0;
// Bring the regional passenger service to life a moment after the world settles,
// so a running train and a discoverable station exist without debug controls.
let autoRailTimer = -1;
let autoRailDone = false;
const eyePos = new THREE.Vector3();
const compassDirection = new THREE.Vector3();
let lastCompassDegrees = -1;
let previousFrameSeconds = performance.now() / 1000;
let elapsedFrameSeconds = 0;

const trailerCaptureEnabled = new URLSearchParams(window.location.search)
  .get('trailerCapture') === '1';
let trailerDirector = null;

function prepareTrailerNpcRailBoarding() {
  const service = regionalRailwayService;
  const state = livingWorldPopulation.worldState;
  if (!service.schedule || service.stations.length < 2) {
    throw new Error('The regional passenger service is not ready.');
  }
  const origin = service.stations[0];
  const destination = service.stations[1];
  const actor = Object.values(state.entities || {}).find((entity) => {
    if (entity?.kind !== 'npc' || entity.tombstone || !entity.residence?.homeBuildingId) return false;
    if (!entity.itineraryId) return true;
    const itinerary = loadNpcItinerary(state, entity.itineraryId);
    return !itinerary || ['completed', 'failed'].includes(itinerary.status);
  });
  if (!actor) throw new Error('No resident is free for the rail-passenger shot.');
  const platforms = platformLocationsForMobility(actor.id);
  const originPlatform = platforms[origin.id];
  const destinationPlatform = platforms[destination.id];
  const home = {
    kind: 'building',
    settlementId: actor.residence.residenceSettlementId,
    buildingId: actor.residence.homeBuildingId,
    nodeId: null,
  };
  const trip = createItinerary({
    id: `trailer:rail:${actor.id}:${Date.now()}`,
    actorId: actor.id,
    residence: actor.residence,
    origin: { key: `trailer:${actor.id}:home` },
    destination: { key: `trailer:${destination.id}` },
    purpose: { kind: 'leisure', trailerCapture: true },
    outboundLegs: [
      { id: 'trailer-walk-platform', kind: 'local-walk', data: {
        durationSeconds: 0.25, fromLocation: actor.location || home, toLocation: originPlatform,
      } },
      { id: 'trailer-wait-train', kind: 'station-wait', data: {
        originStationId: origin.id, platformLocation: originPlatform, serviceId: service.schedule.serviceId,
      } },
      { id: 'trailer-board-train', kind: 'board-train', data: {
        originStationId: origin.id, destinationStationId: destination.id,
        platformLocation: originPlatform, serviceId: service.schedule.serviceId,
      } },
      { id: 'trailer-ride-train', kind: 'train-ride', data: {
        destinationStationId: destination.id, serviceId: service.schedule.serviceId,
      } },
      { id: 'trailer-alight-train', kind: 'alight-train', data: {
        destinationStationId: destination.id, platformLocation: destinationPlatform,
        serviceId: service.schedule.serviceId,
      } },
    ],
    activity: {
      id: 'trailer-destination', kind: 'leisure',
      data: { durationSeconds: 1, location: destinationPlatform },
    },
    returnLegs: [{ id: 'trailer-return-home', kind: 'local-walk', data: {
      durationSeconds: 1, fromLocation: destinationPlatform, toLocation: home,
    } }],
  });
  registerNpcItinerary(state, trip);
  tickAllNpcMobilityItineraries(state, {
    deltaSeconds: 0.25,
    worldHours: state.clock.worldHours,
    railServices: [],
  });
  const routeStopIndex = service.stopStationByOrder.indexOf(origin.index);
  service.schedule.reset(Math.max(0, routeStopIndex));
  service.schedule.dwell = 45;
  service.schedule.dwellRemaining = 42;
  service.schedule.doorFactor = 1;
  service.update(0, controls.rig.position, true, sky.nightAmt);
  const side = /opposite|far|south|west/i.test(originPlatform.platformId) ? -1 : 1;
  return { actorId: actor.id, stationId: origin.id, side, carriageIndex: 0 };
}

function prepareTrailerPlayerTrainShot() {
  const service = regionalRailwayService;
  if (!service.schedule) throw new Error('The regional passenger service is not ready.');
  if (service.riding) service.leave(false);
  service.schedule.dwell = 45;
  service.schedule.dwellRemaining = 39;
  service.schedule.doorFactor = 1;
  service.update(0, controls.rig.position, false, sky.nightAmt);
}

if (trailerCaptureEnabled) {
  trailerDirector = new TrailerDirector({
    world, controls, renderer, sky, weather, chunkMgr, animals, cave,
    audio, quality, post, walkableSurface, lantern: carriedLantern,
    regionalRailway, railway: regionalRailwayService,
    livingWorld: livingWorldPopulation, settlements: settlementSystem, locations: locationActions,
    prepareNpcRailBoarding: prepareTrailerNpcRailBoarding,
    preparePlayerTrainShot: prepareTrailerPlayerTrainShot,
    isReady: () => ready,
    beginSession: () => {
      started = true;
      desktopUiState = 'playing';
      overlay.classList.add('hidden');
      controls.enabled = true;
    },
    tick: (time) => window.__wander?.tick?.(time),
  });
}

// cheap "near water" probe: sample heights in a ring around the player
function waterProximity(px, pz) {
  let near = 0;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    for (const r of [6, 25, 60]) {
      const h = world.height(px + Math.cos(a) * r, pz + Math.sin(a) * r);
      if (h < WATER_LEVEL + 0.3) near = Math.max(near, 1 - r / 80);
    }
  }
  return near;
}

// Open-coast probe kept separate from generic near-water so the soundscape can
// distinguish ocean breakers from river noise. The low-altitude gate excludes
// most incised inland channels whose carved floors happen to cross sea level.
function coastProximity(px, pz, altitude) {
  if (altitude > 36) return 0;
  let near = 0;
  for (const r of [8, 28, 65, 115]) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sx = px + Math.cos(a) * r, sz = pz + Math.sin(a) * r;
      if (world.height(sx, sz) < WATER_LEVEL + 0.12 && !world.riverAt(sx, sz).wet) {
        near = Math.max(near, 1 - r / 140);
      }
    }
  }
  return near;
}

// forest density estimate for wind shelter + birdsong
function forestness(biomeId) {
  return { jungle: 1, forest: 0.9, taiga: 0.8 }[biomeId] || 0;
}

// river proximity + flow speed (rapids) for the flowing-water soundscape:
// sample a ring for the nearest wet channel, then its surface slope.
const brookIndex = new BrookIndex(null);
function riverProximity(px, pz) {
  let near = 0, best = null, bestD = 1e9;
  for (const rad of [4, 12, 24]) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + rad;
      const x = px + Math.cos(a) * rad, z = pz + Math.sin(a) * rad;
      const r = world.riverAt(x, z);
      if (r.wet) {
        near = Math.max(near, 1 - rad / 34);
        if (rad < bestD) { bestD = rad; best = { x, z }; }
      }
    }
  }
  let flow = 0, fall = 0;
  if (best) {
    // slope of the PURE channel surface (ySmooth) — the effective surface
    // sinks below terrain at shorelines, which would read as false rapids
    const e = 4;
    const gx = world.riverAt(best.x + e, best.z).ySmooth - world.riverAt(best.x - e, best.z).ySmooth;
    const gz = world.riverAt(best.x, best.z + e).ySmooth - world.riverAt(best.x, best.z - e).ySmooth;
    const slope = Math.hypot(gx, gz) / (2 * e);   // metres of drop per metre
    flow = Math.min(1, slope * 30);                // gentle head gradient → audible current
    fall = near * smoothstep(0.45, 1.4, slope);    // a steep drop nearby = roar
  }
  return { near, flow, fall };
}

let slowProbe = { nearWater: 0, coast: 0, caveWater: 0, forest: 0, biome: null, river: { near: 0, flow: 0, fall: 0 }, ancient: 0, timer: 0 };
// How deep in old growth the player stands, eased over a few seconds so the
// woodland mist and grade gather as you walk in rather than switching on.
let ancientWoods = 0;
const _probeStand = {};

const waterLoading = document.createElement('div');
waterLoading.style.cssText = 'position:fixed;inset:0;display:none;place-items:center;background:#102225;z-index:1000;color:#e8eee8;font:16px system-ui';
waterLoading.setAttribute('role', 'status');
document.body.appendChild(waterLoading);
let waterTravelHeld = false, waterRebuilding = false, waterStageResult = null;
function updateWaterStreaming() {
  if (!hydrologyStream) return;
  const p = controls.rig.position;
  hydrologyStream.update(p.x, p.z);
  const result = hydrologyStream.ready;
  if (waterStageResult && waterStageResult !== result) {
    chunkMgr.cancelWaterStage(); waterStageResult = null;
  }
  if (result) {
    try {
      const changed = !waterStageResult
        ? changedWaterBounds(world.waterField?.plans || [], result.plans) : null;
      let commit = false;
      if (!waterStageResult && !chunkMgr.waterPlansAffectView(changed, p.x, p.z)) {
        // A regional window normally adds/removes water far beyond the view.
        // Keep the existing GPU buffers rather than stage and upload the whole
        // landscape again when its rivers and shores have not changed.
        if (!result.preparedField) throw new Error('Water window was not prepared');
        world.waterField = result.preparedField; world.waterPlanHash = result.preparedField.hash;
        chunkMgr.refreshWaterPlans(changed);
        commit = true;
      } else {
        if (!waterStageResult) {
          // The stream prepares and validates this field between rendering tasks.
          // Adopting it must not clone/hash the entire regional window here.
          if (!result.preparedField) throw new Error('Water window was not prepared');
          const staged = new World(world.seed, { waterField: result.preparedField, generationVersion: 3 });
          chunkMgr.startWaterStage(staged);
          waterStageResult = result;
        }
        const stage = chunkMgr.stagedWater;
        const fallback = stage.stageOverflow || stage.assemblyDebug.waterError
          || performance.now() - stage.stageLastProgress > 120000;
        if (fallback || chunkMgr.waterStageReady(p.x, p.z)) {
          const bounds = changed || changedWaterBounds(world.waterField?.plans || [], result.plans);
          world.waterField = stage.world.waterField; world.waterPlanHash = stage.world.waterPlanHash;
          if (fallback) waterRebuilding = chunkMgr.refreshWaterPlans(bounds) || !chunkMgr.hasTerrainAt(p.x, p.z);
          else chunkMgr.commitWaterStage(p.x, p.z);
          commit = true;
        }
      }
      if (commit) {
        hydrologyStream.commit(result); waterStageResult = null;
        farTerrain.resetRegion(world, { preserveStreaming: true });
        water.resetRegion(world, { preserveStreaming: true });
        grassField.resetRegion(world, { preserveStreaming: true });
        navGraph = null;
      }
    } catch (error) {
      chunkMgr.cancelWaterStage(); waterStageResult = null;
      hydrologyStream.ready = null; hydrologyStream.fail(error.message);
    }
  }
  // Walking only needs the surrounding terrain. Distant scenery can finish
  // streaming without holding every movement key disabled.
  if (waterRebuilding && chunkMgr.hasTerrainAt(p.x, p.z) && chunkMgr.pendingNearby() === 0) waterRebuilding = false;
  const hold = waterRebuilding || !hydrologyStream.contains(p.x, p.z, 280);
  if (hold) {
    if (!waterTravelHeld) controls.setInputLocked(true, { reason: 'preparing terrain', timeoutSeconds: 3600 });
    waterTravelHeld = true;
    waterLoading.textContent = hydrologyStream.error ? `Terrain preparation failed: ${hydrologyStream.error}. Reload to retry.` : (waterRebuilding || waterStageResult) ? 'Preparing paths, riverbanks and scenery…' : waterPlanningMessage(hydrologyStream.progress);
    waterLoading.style.display = 'grid';
  } else if (waterTravelHeld) {
    controls.setInputLocked(false); waterTravelHeld = false; waterLoading.style.display = 'none';
  }
}

// A material's shader is otherwise compiled the first time it is drawn, and
// turning to face a new part of the world for the first time compiled dozens
// at once: single 60-90 ms frames in the first minutes of play. Compile every
// material in the loaded scene before the player is told to start instead.
// The driver compiles programs one after another, so issuing them all and
// letting the first draw find them unfinished only moves a ~2 s stall into
// play. Each program is therefore also completed here (three's first-use
// step, which would otherwise run on the first draw), metered over loading
// frames; whatever streams in later still compiles on first sight as before.
// Residents rarely exist yet when loading finishes; carry their one shared
// body program into the prewarm anyway.
scene.add(createNpcBodyPrewarmMesh());
let programPrewarm = null;   // null → not started; [] → finished
const PREWARM_BUDGET_MS = 10;
// Programs are keyed on their output target: the scene draws into the
// composer's linear HDR target, not the sRGB canvas, so compile against one.
let prewarmTarget = null;

function prewarmPrograms() {
  if (renderer.xr.isPresenting || typeof renderer.compile !== 'function') return true;
  if (!programPrewarm) {
    programPrewarm = [];
    const seen = new Set();
    scene.traverse((object) => {
      if (!object.material) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      if (materials.every((material) => seen.has(material))) return;
      for (const material of materials) seen.add(material);
      programPrewarm.push(object);
    });
  }
  const start = performance.now();
  prewarmTarget ||= new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  const previousTarget = renderer.getRenderTarget();
  renderer.setRenderTarget(prewarmTarget);
  try {
    while (programPrewarm.length && performance.now() - start < PREWARM_BUDGET_MS) {
      const object = programPrewarm.pop();
      if (!object.parent) continue;   // unloaded since it was queued
      try {
        for (const material of renderer.compile(object, camera, scene) || []) {
          renderer.properties.get(material).currentProgram?.getUniforms();
        }
      } catch (error) {
        console.warn('[render] shader prewarm skipped an object', error);
      }
    }
  } finally {
    renderer.setRenderTarget(previousTarget);
  }
  if (programPrewarm.length) {
    statusEl.textContent = `Preparing shaders… ${programPrewarm.length} left`;
    return false;
  }
  return true;
}

// Streaming warm-up. Everything that streams in after loading — terrain
// chunks, animals, caves, villages along the line — used to compile its
// shaders the first time it was drawn, a 20–300 ms stall each, and from a
// train new things come into view faster than on foot. A few times a second,
// find materials in the scene that have never been compiled and start them
// compiling now, in parallel off the frame (KHR_parallel_shader_compile), so
// by the time they are first drawn the program is ready.
let streamingWarmElapsed = 0;
const streamingWarmSeen = new WeakSet();
const streamingWarmBatch = [];
const streamingWarmScope = {
  traverse(fn) { for (const object of streamingWarmBatch) fn(object); },
  traverseVisible() {},
};
function warmStreamingPrograms(dt) {
  if (!ready || renderer.xr.isPresenting || typeof renderer.compileAsync !== 'function') return;
  streamingWarmElapsed += dt;
  if (streamingWarmElapsed < 0.4) return;
  streamingWarmElapsed = 0;
  streamingWarmBatch.length = 0;
  scene.traverse((object) => {
    const material = object.material;
    if (!material || !(object.isMesh || object.isPoints || object.isLine || object.isSprite)) return;
    const materials = Array.isArray(material) ? material : [material];
    for (const entry of materials) {
      if (streamingWarmSeen.has(entry)) continue;
      if (renderer.properties.get(entry).currentProgram) { streamingWarmSeen.add(entry); continue; }
      streamingWarmBatch.push(object);
      break;
    }
  });
  if (!streamingWarmBatch.length) return;
  prewarmTarget ||= new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  const previousTarget = renderer.getRenderTarget();
  renderer.setRenderTarget(prewarmTarget);
  try {
    renderer.compileAsync(streamingWarmScope, camera, scene).catch(() => {});
  } catch (error) {
    console.warn('[render] streaming shader warm-up skipped a batch', error);
  } finally {
    renderer.setRenderTarget(previousTarget);
    streamingWarmBatch.length = 0;
  }
}

function resetProgramPrewarm() {
  programPrewarm = null;
  prewarmTarget?.dispose();
  prewarmTarget = null;
}

function renderFrame() {
  const frameCpuStart = performance.now();
  renderer.info.reset();
  const frameSeconds = frameCpuStart / 1000;
  const dt = Math.min(Math.max(0, frameSeconds - previousFrameSeconds), 0.1);
  previousFrameSeconds = frameSeconds;
  elapsedFrameSeconds += dt;
  const t = elapsedFrameSeconds;
  const guestWorld = isVisitingGuest();

  updateWaterStreaming();
  courierRuntime?.xrPanel?.update();
  controls.update(dt);
  // A player can join from the departures screen before starting to walk.
  // Their presence still needs to reach the other player while that screen is up.
  if (ready) {
    const moving = Math.abs(controls.speed || 0) > 0.05;
    ensureHomeOrigin();
    multiplayerSession.update(performance.now(), {
      x: controls.rig.position.x,
      y: controls.rig.position.y,
      z: controls.rig.position.z,
      yaw: controls.yaw,
      pitch: controls.pitch,
    }, { moving });
    conversationRoomService?.tick?.(Date.now());
  }
  trailerDirector?.update(dt);
  const xrCamera = renderer.xr.isPresenting ? renderer.xr.getCamera(camera) : null;
  const headingCamera = xrCamera?.cameras?.[0] || xrCamera || camera;
  headingCamera.getWorldDirection(compassDirection);
  const compassValue = compassReadingFromDirection(compassDirection.x, compassDirection.z);
  if (compassValue.degrees !== lastCompassDegrees) {
    lastCompassDegrees = compassValue.degrees;
    compassNeedle.style.transform = `rotate(${compassValue.degrees}deg)`;
    compassPoint.textContent = compassValue.point;
    compassDegrees.textContent = `${String(compassValue.degrees).padStart(3, '0')}°`;
    compass.setAttribute('aria-label', `Facing ${compassValue.point} at ${compassValue.degrees} degrees`);
  }
  carriedLantern.update(dt, t, {
    togglePressed: controls.lanternTogglePressed,
    allowDynamicShadows: xrWorldTierActive
      ? xrWorldTierActive.shadowSize > 0
      : quality.tier.shadowSize > 0,
  });
  railLab.update(dt);
  cave.update(dt);
  const px = controls.rig.position.x, pz = controls.rig.position.z;

  chunkMgr.update(px, pz);
  regionalRailwayTrack.update(px, pz);
  if (guestWorld && sharedWorldPresentation?.state?.rail?.schedule) {
    regionalRailwayService.applySharedSchedule?.(sharedWorldPresentation.state.rail.schedule);
  }
  const worldSimulationActive = ready && !regionSwap?.loading;
  regionalRailwayService.update(
    worldSimulationActive ? dt : 0,
    controls.rig.position,
    ready && !guestWorld && !controls.uiInputCaptured && !trailerDirector?.suppressPlayerTrainInteraction,
    sky.nightAmt,
  );
  interregionalTrain.update(dt);
  // Loitering is specified in in-world HOURS, and passing seconds here is how a
  // 24-hour stay silently becomes a 24-second one. Read from the sky's own clock
  // rather than recomputed from dt: night runs 3.5x faster, and a second copy of
  // that rule would drift from the sky the moment either changed.
  const skyHours = wrappedSkyHours(sky.time);
  // Rail, residents and the sky share one simulation window. Menus, caves and
  // XR may disable interaction/AI, but cannot freeze the occupants of a moving train.
  const livingWorldActive = worldSimulationActive;
  syncLiveVoiceAvailability();
  npcLiveVoice.tick();
  visitorConversationService?.expireIdle?.();
  livingWorldPopulation.update(dt, controls.rig.position, {
    hours: skyHours,
    active: livingWorldActive && !guestWorld,
    simulate: !guestWorld,
    allowAI: started && !renderer.xr.isPresenting && !guestWorld,
    xr: renderer.xr.isPresenting,
    interestPositions: multiplayerSession.role === 'host'
      ? [...(multiplayerAuthority.visitors?.values?.() || [])]
        .map((visitor) => visitor.pose).filter(Boolean)
      : [],
  });
  if (livingWorldActive && !guestWorld
      && livingWorldPopulation.worldState.features?.unifiedNpcMobilityEnabled) {
    try { scheduleNpcMobilityTrips(); } catch (error) {
      console.warn('[npc mobility] scheduler paused for this cadence', error);
    }
    let mobilityReports = [];
    try {
      const talkingToIds = livingWorldPopulation.dialoguePartnerIds?.() || [];
      const talkingTo = talkingToIds[0] || null;
      mobilityReports = tickAllNpcMobilityItineraries(
        livingWorldPopulation.worldState,
        {
          deltaSeconds: dt,
          worldHours: livingWorldPopulation.worldState.clock.worldHours,
          railServices: activeRailMobilityServices(),
          // Everyone else's journey carries on while the player talks; the
          // speaker's is paused rather than the whole world's, so a traveller
          // walking past a conversation does not freeze mid-stride. A leg
          // boundary crossed here would relocate the speaker and dispose them.
          // Keep the original single-speaker shape as the fast path while
          // extending it to every NPC held by a group or parallel room.
          skipActorIds: talkingTo ? [talkingTo] : [],
          walkDurationFor: npcMobilityWalkDuration,
          ...(talkingToIds.length > (talkingTo ? 1 : 0)
            ? { skipActorIds: talkingToIds } : {}),
          onError: (error, actorId) => {
            const message = String(error.message || error);
            if (npcMobilityExecutionErrors.get(actorId) === message) return;
            npcMobilityExecutionErrors.set(actorId, message);
            console.warn(`[npc mobility] ${actorId}: ${message}`);
          },
        },
      );
    } catch (error) {
      console.warn('[npc mobility] executor skipped a malformed itinerary', error);
    }
    for (const report of mobilityReports) {
      try { reconcileNpcMobilityReport(report); } catch (error) {
        console.warn(`[npc mobility] post-trip reconciliation failed for ${report.actorId}`, error);
      }
    }
    if (mobilityReports.some((report) => report.transitions.length)) {
      livingWorldPopulation.reconcileCanonicalStationRosters();
      settlementSystem.reconcileCanonicalResidents();
    }
  }
  if (!guestWorld) refreshCanonicalStationDutyUnlessTalking();
  settlementSystem.update(dt, controls.rig.position, {
    hours: livingWorldPopulation.worldState.clock.worldHours,
    dayHour: sky.time * 24,
    dayIndex: sky.dayIndex,
    interiorDay: 1 - (sky.nightAmt || 0),
    xr: renderer.xr.isPresenting,
    active: ready && started && !cave.active && !guestWorld,
    simulate: !guestWorld,
    interestPositions: multiplayerSession.role === 'host'
      ? [...(multiplayerAuthority.visitors?.values?.() || [])]
        .map((visitor) => visitor.pose).filter(Boolean)
      : [],
  });
  npcMobilityPresentation.update(dt, controls.rig.position);
  xrActionHud.update(regionalRailwayService.interactionCue, dt,
    livingWorldSetting.liveVoiceEnabled || livingWorldSetting.liveVoiceStatus.startsWith('Microphone')
      ? livingWorldSetting.liveVoiceStatus : '');
  farTerrain.update(px, pz);
  landmarks.update(px, pz);
  landmarks.updateTraversal(dt, controls.rig.position, {
    interestPositions: multiplayerSession.role === 'host'
      ? [...(multiplayerAuthority.visitors?.values?.() || [])].map((visitor) => visitor.pose).filter(Boolean) : [],
    day: THREE.MathUtils.smoothstep(sky.sunElevation, -0.05, 0.12), time: settlementSystem.simSeconds || 0,
    xr: renderer.xr.isPresenting || xrVisualPreview,
    enabled: livingWorldPopulation.worldState.features.interiorsEnabled !== false,
    decorations: livingWorldPopulation.worldState.features.interiorDecorationsEnabled !== false,
  });
  fortifiedOutposts.update(px, pz);
  if (!autoRailDone && autoRailTimer > 0) {
    autoRailTimer -= dt;
    if (autoRailTimer <= 0) {
      autoRailDone = true;
      regionalRailway.generate();
    }
  }

  // Weather supplies the prevailing wind before the sky moves its cloud pools;
  // the clock is at most one frame behind here, imperceptible on hour-long
  // transitions and exactly continuous at the shared midnight boundary.
  if (guestWorld && sharedWorldPresentation?.state?.clock) {
    advanceSharedPresentationClock(dt);
    weather.current = clonePlain(sharedWorldPresentation.state.weather || {});
    weather._last = {
      dayIndex: sky.dayIndex,
      time: sky.time,
      sunElevation: sky.sunElevation,
      moonIllum: sky.moonIllum,
    };
  } else {
    weather.update(sky.dayIndex, sky.time, sky.sunElevation, sky.moonIllum);
  }
  updateWind(dt, weather.current);
  sky.update(guestWorld ? 0 : dt, controls.rig.position, weather.current);
  // Static lantern illumination is baked; nearby moving actors share a fixed
  // shadowless pool, so neither village density nor crowds multiply lights.
  setDistrictNight(sky.nightAmt || 0);
  settlementSystem.updateLighting(dt, controls.rig.position, {
    night: sky.nightAmt || 0, xr: renderer.xr.isPresenting || xrVisualPreview,
    enabled: ready && !cave.active && livingWorldPopulation.worldState.features.settlementsEnabled,
    actors: [...livingWorldPopulation.actors, ...animals.liveAgents()],
    camera: renderer.xr.isPresenting ? null : camera,
  });
  updateNpcJourneyLanterns(dt);
  ghibliStyle.update(sky, controls.rig.position);
  updateShadowSystem(dt, controls.rig.position);
  const caveAtmosphere = cave.updateAtmosphere(
    dt, sky, weather.current, scene.fog, carriedLantern,
  );
  // Railway tunnels share the cave's underground signal: merging here dims
  // exposure, closes fog, quiets rain/birdsong and mutes surface audio for
  // every consumer below, exactly as a cave does.
  regionalRailwayTrack.updateTunnelPresence(dt, controls, cave.active, scene.fog, caveAtmosphere);
  if (!guestWorld && !controls.uiInputCaptured && controls.xrActions.mountPressed) {
    horseRiding.toggle(animals.liveAgents(), controls.rig.position);
  }
  if (horseRiding.riding) {
    // Halved in a headset: the same throw that reads as a horse on a monitor is
    // a moving horizon under a visor, and the head is already free to move.
    if (horseRiding.jostleScale > 0) horseRiding.jostleScale = renderer.xr.isPresenting ? 0.5 : 1;
    horseRiding.drive(controls.uiInputCaptured ? {} : {
      forwardKey: controls.keys.has('KeyW') || controls.keys.has('ArrowUp'),
      backKey: controls.keys.has('KeyS') || controls.keys.has('ArrowDown'),
      leftKey: controls.keys.has('KeyA') || controls.keys.has('ArrowLeft'),
      rightKey: controls.keys.has('KeyD') || controls.keys.has('ArrowRight'),
      sprintKey: controls.keys.has('ShiftLeft') || controls.keys.has('ShiftRight')
        || controls.xrActions.sprintHeld,
      stickX: controls.xrActions.stickX,
      stickY: controls.xrActions.stickY,
    });
  }
  animals.update(dt, controls.rig.position, caveAtmosphere.factor, ready, {
    interestPositions: multiplayerSession.role === 'host'
      ? [...(multiplayerAuthority.visitors?.values?.() || [])]
        .map((visitor) => visitor.pose).filter(Boolean)
      : [],
  });
  // Seat follows the horse once it has actually stepped.
  if (horseRiding.riding) horseRiding.carry(dt);
  courierRuntime?.update(dt, ready);
  updateWaterCommon(dt, sky, scene.fog, weather.current);
  water.update(dt, controls.rig.position);
  grassField.update(dt, controls.rig.position, grassShadowInfo);
  if (xrVisualsActive) {
    updateXRGrassPatches(controls.rig.position, dt);
    xrShadowProxies.update(dt, landmarks);
  }
  rain.update(dt, controls.rig.position, weather.current, sky, scene.fog, caveAtmosphere.factor);
  butterflies.update(dt, controls.rig.position, sky.sunElevation, weather.current, caveAtmosphere.factor);
  fireflies.update(dt, controls.rig.position, sky, weather.current, caveAtmosphere.factor);
  birds.update(dt, controls.rig.position, sky, weather.current, caveAtmosphere.factor);
  lighthouseFx.update(dt, controls.rig.position, sky, weather.current, landmarks);
  updateWaterfall(dt, sky, scene.fog);
  ancientWoods += (slowProbe.ancient - ancientWoods) * Math.min(1, dt / 3);
  updateAtmosphere(dt, sky, scene.fog, weather.current,
    slowProbe.biome ? slowProbe.biome.h : 0, caveAtmosphere.factor, ancientWoods);
  cloudShadows.update(renderer, controls.rig.position, dt);
  impostors.update(smoothstep(-0.04, 0.12, sky.sunElevation));
  updateGrassTime(t);

  // The host publishes after all simulation systems have advanced, so one
  // packet describes a coherent tick. Guests never write this branch.
  if (!guestWorld && multiplayerSession.role === 'host' && ready) {
    multiplayerAuthority.setDefaultViewpoint(controls.rig.position);
    multiplayerSession.publishSharedWorld(captureSharedWorldState(), Date.now());
  }

  // is the player standing in a river? (drives wading audio + underwater tint)
  const river = world.riverAt(px, pz);

  // slow probes (4 Hz): biome, water proximity, forest cover
  slowProbe.timer -= dt;
  if (slowProbe.timer <= 0) {
    slowProbe.timer = 0.25;
    slowProbe.biome = world.biomeAt(px, pz);
    // walk-up cave discovery (in-place activation); from the train only the
    // caves right beside the line, which are the only ones worth the cost
    cave.discoverNear(px, pz, regionalRailwayService.riding ? 220 : 620);
    slowProbe.nearWater = waterProximity(px, pz);
    slowProbe.coast = coastProximity(px, pz, slowProbe.biome.h);
    slowProbe.caveWater = cave.waterProximity(controls.rig.position);
    slowProbe.forest = forestness(slowProbe.biome.id);
    slowProbe.river = riverProximity(px, pz);
    // forest brooks babble too: traced a cell at a time, never inside a frame
    brookIndex.setWorld(world);
    if (brookIndex.update(px, pz)) grassField.invalidateTerrain();   // clear grass off its bed
    const brook = brookIndex.proximity(px, pz);
    if (brook.near > slowProbe.river.near) {
      slowProbe.river = {
        near: brook.near, flow: Math.max(slowProbe.river.flow, brook.flow), fall: Math.max(slowProbe.river.fall, brook.fall),
      };
    }
    const pb = slowProbe.biome;
    // old growth and the wet carr both keep their own mist among the trunks
    const probeStand = pb.id === 'forest' ? world.forestStand(px, pz, pb.m, pb.t, pb.h, _probeStand) : null;
    slowProbe.ancient = probeStand
      ? Math.min(1, probeStand.ancient + probeStand.wet) * (0.75 + 0.25 * world.groveFactor(px, pz))
      : 0;
    // regional grade drifts with you; old growth has its own
    post.setBiomeTint(slowProbe.ancient > 0.45 ? 'ancient' : pb.id);
  }

  const b = slowProbe.biome;
  if (b) {
    const surfacePresence = 1 - caveAtmosphere.factor;
    audio.update(dt, {
      altitude: Math.max(0, b.h),
      forestness: slowProbe.forest,
      nearWater: Math.max(slowProbe.nearWater * surfacePresence, slowProbe.caveWater),
      coastPresence: slowProbe.coast * surfacePresence,
      coastExposure: ({ dune: 0.72, shingle: 0.92, rocky: 1.18, chalk: 1.28 })[b.coastType] || 0.82,
      riverNear: Math.max(slowProbe.river.near * surfacePresence, slowProbe.caveWater * 0.72),
      riverFlow: Math.max(slowProbe.river.flow * surfacePresence, slowProbe.caveWater * 0.38),
      fallNear: slowProbe.river.fall * surfacePresence,
      dayness: smoothstep(-0.05, 0.15, sky.sunElevation),
      windStrength: windUniforms.uWindStrength.value * (0.12 + surfacePresence * 0.88),
      windSpeed: windUniforms.uWindSpeed.value * (0.18 + surfacePresence * 0.82),
      rain: weather.current.rain * surfacePresence,
      storm: weather.current.storm * surfacePresence,
      birdActivity: weather.current.birdActivity * surfacePresence,
      nocturnalActivity: weather.current.nocturnalActivity * surfacePresence,
      biomeId: b.id,
      slope: b.slope,
      // Asked of the player, not of the map: this used to test the terrain and
      // river beneath their feet with no regard for the bridge they were
      // standing on, so every crossing splashed.
      wading: controls.wading,
    }, controls.consumeFootstep());
  }
  // In a cave the bells go unheard, though the hours still pass.
  villageBeacons.update(dt, { player: controls.rig.position, camera, renderer, hourOfDay: sky.time * 24, sunElevation: sky.sunElevation,
    light: 1 - (sky.nightAmt || 0), muted: caveAtmosphere.factor > 0.5 || !ready });

  // Underwater tint belongs to the actual surface ocean/river volume. A sea
  // cave can descend below the global sea-level plane while its passage is
  // still dry; using eyeWorldY alone used to switch a blue fullscreen overlay
  // on at that invisible plane. Cave atmosphere target/factor identifies the
  // throat before the portal boolean changes and eases the overlay away.
  controls.eyeWorldPosition(eyePos);
  const seaDepth = WATER_LEVEL - eyePos.y;
  const riverDepth = river.wet ? river.y - eyePos.y : -Infinity;
  const waterOverlayOpacity = surfaceWaterOverlayOpacity(
    Math.max(seaDepth, riverDepth),
    caveAtmosphere.factor,
    caveAtmosphere.target,
    cave.inside,
  );
  underwaterEl.style.display = waterOverlayOpacity > 0.001 ? 'block' : 'none';
  underwaterEl.style.opacity = waterOverlayOpacity.toFixed(3);

  quality.tick(dt);
  warmStreamingPrograms(dt);

  hudTimer -= dt;
  if (hudTimer <= 0 && b) {
    hudTimer = 0.5;
    const xrFps = xrPerformance.telemetry.fps || quality.fps;
    const qualityLabel = renderer.xr.isPresenting
      ? `VR ${xrPerformance.label}` : quality.tier.name;
    // Naming the village you are standing in, on the tighter 0.62 halo: the
    // full radius reaches a couple of fields out, and a place should announce
    // itself when you are in it rather than when you can see it.
    // First Post is about finding your way, so there the village is learned
    // from its name board, never from the status line.
    const here = courierMode ? null : settlementPlaceAt(controls.rig.position.x, controls.rig.position.z, 0.62);
    updateIndoorsLabel();
    hudStatus.innerHTML =
      `<span class="debug-only">${Math.round(renderer.xr.isPresenting ? xrFps : quality.fps)} fps · ${qualityLabel}<br/></span>` +
      `${here ? `${here.name} · ` : ''}${b.id} · ${Math.round(b.h)}m · ${b.t.toFixed(0)}°C · ${sky.clockString()}`;
  }

  // VR can't use the post pipeline (it breaks XR's direct framebuffer) → render
  // direct; otherwise run the composer (SSAO + bloom + tonemap/grade).
  if (renderer.xr.isPresenting) {
    const surfaceExposure = renderer.toneMappingExposure;
    renderer.toneMappingExposure = surfaceExposure * caveAtmosphere.exposureScale;
    xrExperiments.beforeXRRender(renderer.xr.getFrame());
    xrPerformance.beginGpuFrame();
    try {
      xrExperiments.renderXR(scene, camera, renderer.xr.getFrame());
    } finally {
      xrPerformance.endGpuFrame();
    }
    renderer.toneMappingExposure = surfaceExposure;
    const cpuMs = performance.now() - frameCpuStart;
    xrPerformance.tick(dt, cpuMs, renderer.info);
    questBenchmark.tick(dt, {
      cpuMs,
      gpuMs: xrPerformance.telemetry.gpuMs,
      gpuSampleSerial: xrPerformance.telemetry.gpuSampleSerial,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      refreshRate: xrPerformance.telemetry.refreshRate,
      runtimeStage: xrRuntime.stage?.label || xrRuntime.debug.stage,
    });
  } else {
    post.update(renderer.toneMappingExposure, sky.sunElevation, sky.duskWarmthScale, weather.current, dt, sky, caveAtmosphere);
    lakeReflection.movingRate = regionalRailwayService.riding ? 12 : 30;
    lakeReflection.update(renderer, scene, camera, world, dt, caveAtmosphere.factor < 0.1);
  post.render();
  }
  // Readiness is end-to-end: all required nearby geometry, a usable collision
  // surface and water textures must survive a draw before the player is told
  // to start. Worker completion alone is not a usable scene.
  const startupSceneReady = (!ready || !initialWorldLoadReported)
    && !waterTravelHeld && !waterStageResult && !waterRebuilding
    && chunkMgr.pendingNearby() === 0 && chunkMgr.results.length === 0
    && chunkMgr.chunks.size > 8 && chunkMgr.pendingWaterTerrain() === 0
    && chunkMgr.hasTerrainAt(controls.rig.position.x, controls.rig.position.z)
    && farTerrain.mesh.visible && water.primed;
  if (!ready && startupSceneReady && prewarmPrograms()) {
    ready = true;
    resetProgramPrewarm();
    if (regionSwap.loading) {
      regionSwap.loading = false;
      controls.setInputLocked(false);
      controls.enabled = true;
      statusEl.textContent = 'ready — click to walk';
      setMultiplayerStatus(regionSwap.visiting
        ? `arrived · visiting ${regionSwap.regionName}`
        : 'arrived · home region restored');
    } else {
      statusEl.textContent = 'ready — click to walk';
      autoRailTimer = 2.0;
    }
  }
  if (!initialWorldLoadReported && ready && startupSceneReady) {
    initialWorldLoad.endStage('scene-preparation');
    initialWorldLoad.markGate('terrain', true);
    initialWorldLoad.markGate('water', true);
    initialWorldLoad.markGate('collision', true);
    initialWorldLoad.markFirstDraw({ rendered: true, frameId: renderer.info.render.frame,
      drawCalls: renderer.info.render.calls });
    initialWorldLoad.markUsable({ controllable: true });
    initialWorldLoadReported = true;
    console.info('[world-load]', JSON.stringify(initialWorldLoad.snapshot()));
  }
  landing.update({ ready: ready && (!courierMode || !!courierRuntime?.prepared), started });
  // A browser without VR is not told so in the middle of the landing page.
  const vrEntry = document.getElementById('VRButton');
  if (vrEntry && vrEntry.style.display !== 'none' && /NOT SUPPORTED|NOT ALLOWED/i.test(vrEntry.textContent)) vrEntry.style.display = 'none';
  if (courierMode) {
    startButton.disabled = !ready || !courierRuntime?.prepared;
    if (started && startButton.textContent !== 'Return to your round') startButton.textContent = 'Return to your round';
    const vrButton = document.getElementById('VRButton');
    if (vrButton) vrButton.disabled = !ready || !courierRuntime?.prepared;
  }
}

// One frame's failure must not end the game. three.js asks for the next frame
// only after this callback returns, so an exception anywhere in a frame used
// to stop the loop for good: the picture froze and never came back. A failing
// frame is now reported (once per distinct message, so a fault that repeats
// every frame cannot flood the console) and the next one runs as normal.
const frameErrorsReported = new Set();
renderer.setAnimationLoop(() => {
  try {
    renderFrame();
  } catch (error) {
    const key = String(error?.stack || error).split('\n').slice(0, 2).join(' ');
    if (!frameErrorsReported.has(key) && frameErrorsReported.size < 50) {
      frameErrorsReported.add(key);
      console.error('[frame] a frame failed and was skipped', error);
    }
  }
});

// Renderer-free ruin inspection plus deterministic approaches to a site.
// Useful when pointer lock or WebXR cannot drive a player through one, and
// small enough to read from the console while standing in the courtyard.
const ruinOutpostScratch = [];
const ruinDebug = {
  version: RUIN_INSPECTION_VERSION,
  inspectOutpost(seed = world.seed) {
    const plan = createFortifiedOutpostPlan(seed);
    return { plan, report: inspectFortifiedOutpostTraversal(plan) };
  },
  sites(radius = 12000) {
    fortifiedOutpostsAround(
      world, controls.rig.position.x, controls.rig.position.z,
      world.seed, radius, ruinOutpostScratch,
    );
    return [...ruinOutpostScratch].sort((a, b) =>
      Math.hypot(a.x - controls.rig.position.x, a.z - controls.rig.position.z)
      - Math.hypot(b.x - controls.rig.position.x, b.z - controls.rig.position.z));
  },
  nearestOutpost(radius = 12000, tier = null) {
    return this.sites(radius).find((site) => !tier || site.tier === tier) || null;
  },
  toOutpost(tier = null, radius = 12000) {
    const entry = this.nearestOutpost(radius, tier);
    if (!entry) return null;
    const gate = fortifiedOutpostGateLocal(entry.outpostSeed, 7);
    const c = Math.cos(entry.yaw), s = Math.sin(entry.yaw);
    const x = entry.x + gate.x * c + gate.z * s;
    const z = entry.z - gate.x * s + gate.z * c;
    const placed = placeDebugLocation({
      x, z, tangentX: entry.x - x, tangentZ: entry.z - z,
    }, `${entry.tier} site ${entry.outpostSeed >>> 0}`);
    // Make the stream own the stones and the proxies before the next frame's
    // collision query, so a scripted inspection is deterministic.
    fortifiedOutposts.update(x, z);
    return {
      entry: { ...entry }, placed,
      inspection: this.inspectOutpost(entry.outpostSeed),
      undercroft: keepUndercrofts.anchorsNear(entry.x, entry.z, 120)[0] || null,
    };
  },
  // Keeps are the rare tier and their undercrofts rarer still, so both look
  // much further afield than the other jumps: within 12 km there is often no
  // keep at all, which read as "broken" rather than "none nearby".
  toKeep(radius = 40000) { return this.toOutpost('keep', radius); },
  // Stand at the first keep whose way down actually opens. A keep on a flat
  // crown has a collapsed undercroft, which is a real outcome rather than a
  // failure — but it is not what you asked to see.
  toUndercroft(radius = 40000) {
    for (const entry of this.sites(radius).filter((site) => site.tier === 'keep')) {
      fortifiedOutposts.update(entry.x, entry.z);
      const anchor = keepUndercrofts.anchorsNear(entry.x, entry.z, 120)[0];
      if (!anchor) continue;
      const back = 9;
      placeDebugLocation({
        x: anchor.x - anchor.inwardX * back, z: anchor.z - anchor.inwardZ * back,
        tangentX: anchor.inwardX, tangentZ: anchor.inwardZ,
      }, `undercroft ${anchor.id}`);
      // Let the cave runtime adopt this mouth now rather than on the next step.
      cave._discoverX = 1e9; cave._discoverZ = 1e9;
      cave.discoverNear(anchor.x, anchor.z);
      return {
        entry: { ...entry }, undercroft: anchor,
        caveAnchor: cave.anchor?.id, caveActive: cave.active,
      };
    }
    return { undercroft: null, reason: `no keep with an open undercroft within ${radius} m` };
  },
};

// console handle for debugging / exploring: __wander.teleport(x, z)
window.__wander = {
  world, controls, sky, weather, wind: windUniforms, quality, xr: xrPerformance, chunkMgr, water, farTerrain, impostors, audio, landmarks, post, ghibliStyle, scene, shadows: shadowDebug, cloudShadows, grassTrails: grassField.trailDebug,
  rain, cave, animals, lantern: carriedLantern, horseRiding,
  courier: courierRuntime,
  villageBeacons,
  fortifiedOutposts,
  keepUndercrofts,
  ruins: ruinDebug,
  railway: railLab, regionalRailway, regionalRailwayTrack, regionalRailwayService,
  multiplayer: multiplayerSession,
  conversation: multiplayerConversationClient,
  conversationService: conversationRoomService,
  regionRuntime,
  regionSwap,
  multiplayerAuthority,
  sharedWorld: {
    get presentation() { return sharedWorldPresentation?.state || null; },
    capture: captureSharedWorldState,
  },
  interregionalTrain,
  livingWorld: livingWorldPopulation,
  npcMobility: npcMobilityPresentation,
  npcJourneyLanterns,
  settlements: settlementSystem,
  homeVisits: {
    get log() { return homeVisitLog; },
    snapshot: () => settlementSystem.homeVisitSnapshot(),
  },
  villageLighting: settlementSystem.lighting,
  comfort,
  walkableSurface,
  structureCollision,
  pointerLock: {
    debug: pointerLockDebug,
    get state() { return desktopUiState; },
    get locked() { return document.pointerLockElement === renderer.domElement; },
  },
  xrBenchmark: questBenchmark,
  xrExperiments,
  locations: locationActions,
  homeLocation,
  homeSurfaceLocation,
  trailheadLocation,
  butterflies, fireflies, birds, lighthouseFx,
  xrPhase2: {
    get active() { return xrVisualsActive; },
    get previewing() { return xrVisualPreview; },
    get grassPatches() {
      return {
        ...chunkMgr.xrGrassDebug,
        ...xrGrassPatchDebug,
        compactField: { ...grassField.xrDebug },
        materials: { ...xrMaterialVariantDebug },
        world: { ...xrWorldDebug },
      };
    },
    get proxyShadows() { return xrShadowProxies?.debug || null; },
    preview: (profileName = 'painterly') => {
      quality.setSuspended(true);
      applyXRVisualProfile(xrProfileForName(profileName), { preview: true });
      return xrPerformance.telemetry.visuals;
    },
    restoreDesktop: () => {
      restoreDesktopVisuals({ resumeQuality: true });
      return 'desktop visuals restored';
    },
  },
  xrPhase3: {
    runtime: xrRuntime.debug,
    setMode: (mode = 'auto') => xrRuntime.setMode(mode),
    get stage() { return xrRuntime.stage; },
    get lastSessionReport() { return xrPerformance.lastSessionReport; },
  },
  // debug: freeze the clock at a time-of-day and pump every per-frame sky/light
  // update with dt=0, so a screenshot renders a faithful frame even when the
  // preview tab is backgrounded and the rAF loop is throttled.
  tick: (t) => {
    if (t !== undefined) sky.time = t;
    const pos = controls.rig.position;
    weather.update(sky.dayIndex, sky.time, sky.sunElevation, sky.moonIllum);
    updateWind(0, weather.current);
    sky.update(0, pos, weather.current);
    setDistrictNight(sky.nightAmt || 0);
    settlementSystem.updateLighting(0.1, pos, {
      night: sky.nightAmt || 0, xr: renderer.xr.isPresenting || xrVisualPreview,
      enabled: !cave.active && livingWorldPopulation.worldState.features.settlementsEnabled,
      actors: [...livingWorldPopulation.actors, ...animals.liveAgents()],
      camera: renderer.xr.isPresenting ? null : camera,
    });
    updateNpcJourneyLanterns(0.1);
    const caveAtmosphere = cave.updateAtmosphere(
      0.5, sky, weather.current, scene.fog, carriedLantern,
    );
    updateWaterCommon(0, sky, scene.fog, weather.current);
    updateAtmosphere(0, sky, scene.fog, weather.current,
      slowProbe.biome ? slowProbe.biome.h : 0, caveAtmosphere.factor, ancientWoods);
    cloudShadows.update(renderer, pos, 0, true);
    rain.update(0.5, pos, weather.current, sky, scene.fog, caveAtmosphere.factor);
    butterflies.update(0.5, pos, sky.sunElevation, weather.current);
    fireflies.update(0.5, pos, sky, weather.current); // fixed pseudo-dt so fades converge when paused
    lighthouseFx.update(0.5, pos, sky, weather.current, landmarks);
    post.update(renderer.toneMappingExposure, sky.sunElevation, sky.duskWarmthScale, weather.current, 0.5, sky, caveAtmosphere);
    const activePalette = sky.time < 0.5 ? sky.day.dawnPalette : sky.day.duskPalette;
    return {
      clock: sky.clockString(), elev: +sky.sunElevation.toFixed(3), palette: activePalette.name,
      weather: weather.current.archetype, scenario: weather.current.scenario,
      solarPhase: weather.current.solarPhase,
    };
  },
  jump: () => controls.requestJump(),
  teleport: (x, z) => {
    if (cave.active) cave.exit();
    return controls.place(x, z);
  },
  // debug/exploration teleports are also exposed in the Location GUI folder.
  toHome: () => placeDebugLocation(homeLocation, 'home'),
  toTrailhead: () => placeDebugLocation(trailheadLocation, 'trailhead'),
  toRailLab: () => locationActions.railLab(),
  toRegionalRailway: () => locationActions.regionalRailway(),
  toSteppingCrossing: () => locationActions.steppingCrossing(),
  toLogCrossing: () => locationActions.logCrossing(),
  toPlankBridge: () => locationActions.plankBridge(),
  toLandmark: jumpToNearestLandmark,
  toSettlement: jumpToNearestSettlement,
  toGreatTree: () => jumpToGreatTree(true),
  nextGreatTree: () => jumpToGreatTree(false),
  toWatchtower: () => jumpToNearestOfType('tower', 'watchtower ruin'),
  toLighthouse: jumpToNearestLighthouse,
  toTrail: jumpToNearestTrail,
  toCaveTrail: jumpToNearestCaveTrail,
  randomLocation: () => locationActions.randomJump(),
  showAnimal: (species = 'whitetail') => animals.preview(species, controls.rig.position, controls.yaw),
  showAnimals: () => animals.previewAll(controls.rig.position, controls.yaw),
};
