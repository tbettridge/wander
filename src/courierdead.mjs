// Dead letters: post that never arrived. Years ago a carrier sheltered in a
// cave or under an old stone and never went on, and the letter is still
// there. The front has washed away, so whose it is has to be worked out from
// what is left: the end of a family name, an initial, the place and the side
// of the well the house stands on. Pure content and choosing; the controller
// keeps the state (courier.mjs) and the runtime finds the ground (courierruntime.js).
import { storyHash } from './courierstory.mjs';

const first = name => String(name || '').trim().split(/\s+/)[0] || '';
const family = name => { const parts = String(name || '').trim().split(/\s+/); return parts.length > 1 ? parts.at(-1) : parts[0] || ''; };

/** What the letter was about. `gist` is written inside it; `reaction` is said on opening it. */
export const DEAD_LETTERS = Object.freeze([
  { id: 'rider',
    gist: 'It asks whether “the rider got through to the house on the {compass} side of {place} before the snow”.',
    reaction: '{to} reads it twice, very still. “{from} wrote this the winter the old post rider never came down off the hill. We thought every letter he carried was lost with him.”' },
  { id: 'apology',
    gist: 'It is an apology, and says “I will come to {place} in the spring and knock at your door on the {compass} side, if you will have me.”',
    reaction: '{to} sits down on the step. “So {from} did write. All these years I thought they never even tried.”' },
  { id: 'debt',
    gist: 'It says the money owed is folded inside, “to be left at the house on the {compass} side of the well in {place}”. The fold is empty now.',
    reaction: '{to} laughs, then wipes their eyes. “{from} paid me back after all, or meant to. That is worth more than the coins were.”' },
  { id: 'wedding',
    gist: 'It is an invitation to a wedding long past, sent to “the {compass} house in {place}”.',
    reaction: '{to} turns it over in their hands. “{from}’s wedding. I never knew I was asked. I would have walked all night to be there.”' },
  { id: 'seeds',
    gist: 'It promises seed from “the good pear tree” and gives the way to “your door on the {compass} side of {place}”.',
    reaction: '{to} smiles slowly. “{from}’s pear tree. So that is why it never came. I planted a whole row by the wall waiting for it.”' },
]);
export const deadLetterById = id => DEAD_LETTERS.find(item => item.id === id) || null;

/** The old places a letter can lie in, by the kind a landmark or cave is. */
export const DEAD_SITES = Object.freeze({
  cave: { name: 'the cave mouth', at: 'just inside the mouth of the cave' },
  tower: { name: 'the ruined tower', at: 'at the foot of the ruined tower' },
  ring: { name: 'the standing stones', at: 'in the middle of the standing stones' },
  cairn: { name: 'the old cairn', at: 'tucked under the stones of the old cairn' },
});

/**
 * The clues a dead letter keeps: how old it is, the end of a family name,
 * an initial, who signed it, and what it was about (which names the place and
 * the side of the well). Never the whole name.
 */
export function deadLetterClues({ sender, recipient, placeName, homeCompass, years, topic }) {
  const surname = family(recipient), tail = surname.slice(-Math.min(3, Math.max(1, surname.length - 1))).toLowerCase();
  const initial = first(recipient).charAt(0).toUpperCase();
  const gist = (deadLetterById(topic) || DEAD_LETTERS[0]).gist.replaceAll('{place}', placeName).replaceAll('{compass}', homeCompass);
  return [
    'The paper is brown and soft with damp, and has lain here a long time. Of the name on the front only “…' + tail + '” can still be read.',
    'It is dated ' + years + ' years ago, begins “Dear ' + initial + '…” and is signed “' + first(sender) + '”.',
    gist,
  ];
}

/** How the courier hears of it: someone in the place they are in mentions it, once. */
export function deadRumour({ teller, site, placeName, compass, walk }) {
  const where = (DEAD_SITES[site] || DEAD_SITES.cave).name;
  return (teller ? teller + ' says' : 'Someone at the well says') + ' a shepherd saw an old post satchel at ' + where
    + ', ' + walk + ' ' + compass + ' of ' + placeName + '. Nobody has wanted to touch it.';
}

/**
 * Choose where a dead letter lies from what is around a place: caves, towers,
 * stone rings and cairns, not too near and not too far. Seeded, so the same
 * day and place choose the same site.
 */
export function chooseDeadSite({ seed, day, key, from, sites, near = 250, far = 1800 }) {
  const fits = (sites || []).filter(site => DEAD_SITES[site.kind] && Number.isFinite(site.x) && Number.isFinite(site.z))
    .map(site => ({ ...site, distance: Math.hypot(site.x - from.x, site.z - from.z) }))
    .filter(site => site.distance >= near && site.distance <= far)
    .sort((a, b) => a.distance - b.distance || a.x - b.x || a.z - b.z);
  return fits.length ? fits[storyHash(seed, 'dead-site', day, key) % fits.length] : null;
}
export const DEAD_YEARS = [7, 9, 11, 12, 14, 17, 20, 23];
