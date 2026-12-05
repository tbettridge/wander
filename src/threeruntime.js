// Blocking, dependency-free boot selector. Import maps are immutable once the
// module graph starts, so the debug A/B control persists a choice and reloads.
(function configureThreeRuntime() {
  const definitions = {
    baseline: { id: 'baseline', label: 'r165 fallback', revision: '165', version: '0.165.0' },
    candidate: { id: 'candidate', label: 'r185 default · XR recommended', revision: '185', version: '0.185.0' },
  };
  const normalize = (value) => {
    const key = String(value || '').trim().toLowerCase();
    return ['baseline', 'fallback', 'r165', '165'].includes(key) ? 'baseline' : 'candidate';
  };
  let stored = 'candidate';
  try { stored = localStorage.getItem('wander.xrExperiments.threeRuntime.v2') || stored; } catch (error) { /* optional */ }
  const requested = new URLSearchParams(location.search).get('three');
  const selected = definitions[normalize(requested == null ? stored : requested)];
  // The managed Chrome profile used by contributors blocks jsDelivr while
  // allowing the project's existing unpkg-hosted runtime assets. Keep Three
  // pinned exactly as before, but source it from the permitted HTTPS host so a
  // blocked CDN cannot prevent main.js from executing at all.
  const packageRoot = `https://unpkg.com/three@${selected.version}`;
  const metadata = Object.freeze({ ...selected, packageRoot });
  window.__WANDER_THREE_RUNTIME__ = metadata;

  // A changed entry alone cannot refresh cached parents' relative imports.
  // Normalize the lighting release's old and unversioned module URLs to one
  // fresh URL per file, preserving shared NPC classes and night uniforms.
  // Bump this build whenever a mapped module changes in a later release.
  const appBuild = 'post-office-1';
  window.__WANDER_APP_BUILD__ = appBuild;
  const changedModules = {
    'terrain.js': ['brook12', '6'],
    'assemblybudget.mjs': [],
    'courier.mjs': [],
    'couriercontent.mjs': [],
    'courierdialogue.mjs': [],
    'courierruntime.js': [],
    'courierui.js': [],
    'courierpost.mjs': [],
    'courierask.mjs': [],
    'courierdead.mjs': [],
    'courieroffice.mjs': [],
    'courierbookstyle.mjs': [],
    'courierxr.js': [],
    'horseriding.mjs': [],
    'npcmobilityscheduler.mjs': [],
    'livingworld.mjs': ['speech7', 'speech8'],
    'stationkeeper.js': ['speech16'],
    'npcliveencounter.mjs': ['whereabouts2'],
    'npclivevoice.mjs': ['5'],
    'npcliveprotocol.mjs': ['2'],
    'npcliveaudio.mjs': ['3'],
    'npcwhereabouts.mjs': ['courier1'],
    'npcspokenreferences.mjs': [],
    'npcvoiceavailability.mjs': [],
    'landmarkmesh.js': ['6'],
    'lighthouseresidents.mjs': [],
    'npcresidentidentity.mjs': ['2'],
    'structurecollision.mjs': ['2'],
    'buildingmassing.mjs': [],
    'buildingopenings.mjs': [],
    'buildingplan.mjs': [],
    'familyfrontage.mjs': [],
    'interiorcatalog.mjs': [],
    'interiorplan.mjs': [],
    'npchousehold.mjs': ['2'],
    'npcroutine.mjs': [],
    'settlementfrontagecatalog.mjs': [],
    'settlementlayout.mjs': [],
    'settlementnames.mjs': [],
    'settlementplan.mjs': [],
    'settlementprops.mjs': [],
    'settlementsignage.mjs': [],
    'settlementspatial.mjs': [],
    'villagedistrict.mjs': [],
    'npcjourneylantern.js': [],
    'npcjourneylantern.mjs': [],
    'npcmobilitypresentation.js': ['2'],
    'railwaystream.js': [],
    'railstation.js': [],
    'railstation.mjs': [],
    'settlementstream.js': ['sharedworld18'],
    'villagedistrictvisuals.js': [],
    'villagelighting.js': [],
    'villagelighting.mjs': [],
    'npcavatar.js': ['6', '7'],
    'npcbodybake.js': [],
    'animals.js': ['5', '6'],
    'carriedlantern.js': ['7'],
  };
  const appImports = {};
  for (const [file, oldVersions] of Object.entries(changedModules)) {
    const url = new URL(`./src/${file}`, document.baseURI).href;
    const fresh = `${url}?v=${appBuild}`;
    appImports[url] = fresh;
    for (const version of oldVersions) appImports[`${url}?v=${version}`] = fresh;
  }

  const importMap = document.createElement('script');
  importMap.type = 'importmap';
  importMap.textContent = JSON.stringify({
    imports: {
      ...appImports,
      three: `${packageRoot}/build/three.module.js`,
      'three/addons/': `${packageRoot}/examples/jsm/`,
    },
  });
  document.currentScript.after(importMap);
}());
