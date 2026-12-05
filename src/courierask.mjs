// Asking out loud: the courier names something they carry, in their own
// words, and the person in front of them answers with what they know. The
// game decides what was asked and who knows it; every answer is authored, so
// a model never invents a clue (courierdialogue.mjs sends these verbatim).
import { COURIER_EVIDENCE } from './couriercontent.mjs';
import { STORY_FIRST, STORY_TELLS, accountDef, stanceOf } from './courierstory.mjs';

const normalize = value => String(value ?? '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase()
  .replace(/[‘’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** The words that name each tell's subject, as a courier might put them. */
export const ASK_SUBJECTS = Object.freeze({
  post: ['fp 17', 'fp17', 'serial', 'receipt', 'dispatch sheet'],
  'post-book': ['fp 17', 'fp17', 'delivery book', 'signed for'],
  'keeper-log': ['ship', 'ships', 'keepers log', 'the log', 'same flag'],
  'two-hands': ['two hands', 'doubled', 'same night', 'second entry', 'watch alone'],
  memories: ['brass button', 'button', 'willow', 'well bell'],
  lullaby: ['lullaby', 'cradle song', 'sleep now', 'the road will keep'],
  craft: ['three small stars', 'three stars', 'makers mark', 'potters mark', 'catalog', 'catalogue'],
  tool: ['hay knife', 'knife', 'notch'],
  tally: ['tally', 'cradles', 'graves', 'ledger'],
  rope: ['well rope', 'rope'],
});
// A question: asked as one, or worded as one. A statement that only mentions a button is not asking about it.
const QUESTION_START = /^(?:so |and |but |then |well |please |excuse me |sorry )*(?:do|does|did|have|has|had|is|are|was|were|can|could|would|will|who|whose|what|where|when|why|how|any|anyone|anybody|anything)\b/;
const QUESTION_WORDS = /\b(?:know|knew|heard|tell me|remember|ever seen|asking about|ask about|wondering|what about|wonder)\b/;
const STRANGE = /\b(?:strange|odd|unusual|peculiar|weird|uncanny|out of place|do not agree|dont agree|papers that|things that do not add up)\b/;

/**
 * What the courier is asking about, or null when it is not a question about
 * the story. `tells` are the tell ids named; `general` is "anything strange?".
 */
export function askIntent(text) {
  const raw = String(text ?? ''), value = normalize(raw);
  if (!value || (!raw.includes('?') && !QUESTION_START.test(value) && !QUESTION_WORDS.test(value))) return null;
  const padded = ' ' + value + ' ';
  const tells = Object.entries(ASK_SUBJECTS).filter(([, words]) => words.some(word => padded.includes(' ' + word + ' '))).map(([id]) => id);
  if (tells.length) return { tells, general: false };
  return STRANGE.test(value) ? { tells: [], general: true } : null;
}

/** What residents say, by temperament where it matters. `{name}` and `{place}` are filled in. */
export const ASK_LINES = Object.freeze({
  tell: {
    curious: 'I hoped someone would ask. I put it on the board, but you may have it from me.',
    relieved: 'It is a relief to say it to someone. Here is what I wrote down.',
    denying: 'You carry papers of your own, so I will tell you, for what it is worth.',
    afraid: 'I will say this once, and then I do not want to speak of it.',
  },
  wantsPaper: 'Talk, is it? Show me something written down first, and then I will tell you what I know.',
  hushed: 'I told you once. I will not say it again.',
  avoids: 'They shake their head and will not meet your eye. “No more. Please.”',
  neighbour: '{name} wrote something about that. Ask them; they live here in {place}.',
  neighbourBoard: '{name} pinned something about that up by the well here. Read it for yourself.',
  away: 'I have heard talk of something like that over in {place}. Ask there.',
  awayNamed: '{name} in {place} would know. I have heard them speak of it.',
  stand: 'It is kept at the reading stand in {place}. Go and read it.',
  satchel: 'Only the old post satchel. {rumour}',
  known: 'You know more of that than I do. You carry it in your book already.',
  unknown: {
    curious: 'I know nothing about it, and I wish I did. If you learn more, come back and tell me.',
    relieved: 'I have not heard of it, I am glad to say.',
    denying: 'Never heard of it. I expect there is an ordinary explanation.',
    afraid: 'I do not know anything about that, and I would rather not.',
  },
  nothing: {
    curious: 'Nothing strange here that I know of. I keep my eyes open, though.',
    relieved: 'Nothing strange here, thank goodness.',
    denying: 'Strange? Nothing here is strange. People talk too much.',
    afraid: 'Nothing. Nothing that I want to know about.',
  },
});
export const fillAsk = (line, vars = {}) => String(line).replace(/\{(\w+)\}/g, (whole, key) => vars[key] ?? whole);

/** The accounts this tell still lacks that can be found today, with where each is. */
export function askCandidates(controller, tellIds) {
  const story = controller.story, plot = story.plot, out = [];
  if (!story.evidence?.[STORY_FIRST]) return out;
  for (const tell of STORY_TELLS.filter(item => tellIds.includes(item.id))) for (const accountId of tell.accounts) {
    const def = accountDef(accountId);
    if (!def || def.journey || story.evidence[accountId] || out.some(item => item.accountId === accountId)) continue;
    if (def.tutorial) {
      const evidence = COURIER_EVIDENCE.find(item => item.id === accountId);
      out.push({ accountId, tell: tell.id, tutorial: true, place: evidence.places[0] });
      continue;
    }
    // Only a paper the story has already put somewhere: one riding in a letter is the letter's to reveal.
    const siteId = Object.keys(plot.sites).find(id => plot.sites[id].offers.some(offer => offer.a === accountId));
    const cast = plot.accounts[accountId];
    if (!siteId || !cast?.by) continue;
    const offer = plot.sites[siteId].offers.find(item => item.a === accountId);
    out.push({ accountId, tell: tell.id, siteId, channel: offer.ch, by: cast.by, name: cast.name, siteName: cast.siteName || plot.sites[siteId].name });
  }
  return out;
}

/**
 * Answer a courier's question. Returns { handled, reply, ... } in the shape
 * handleCourierUtterance uses, or null when this is not a question about the story.
 */
export function askAbout(controller, speakerId, text) {
  const intent = askIntent(text), story = controller.story;
  if (!intent || !story?.plot || !controller.state.entities[speakerId]) return null;
  const plot = story.plot, stance = stanceOf(story, speakerId), knowledge = story.knowledge[speakerId];
  const here = controller.place(controller.placeForNpc(speakerId))?.id || null;
  const say = (line, extra = {}) => ({ handled: true, reply: { text: line }, asked: true, ...extra });
  if (knowledge?.avoids) return say(ASK_LINES.avoids);
  // Nothing of the story here: the old satchel someone saw out of here is the strange thing they do know of.
  const dead = plot.dead, nothingHere = () => dead?.rumour && dead.heardAt === here ? fillAsk(ASK_LINES.satchel, { rumour: dead.rumour }) : ASK_LINES.nothing[stance];
  const tellIds = intent.general ? STORY_TELLS.map(tell => tell.id) : intent.tells;
  const candidates = askCandidates(controller, tellIds);
  // Their own paper first: waiting to be handed over, or pinned up and told on asking.
  const own = candidates.find(item => item.by === speakerId);
  // A general "anything strange?" to someone holding a paper for the courier gets it, even one that is no tell.
  const waiting = own?.channel === 'handed' ? controller.handedHere(speakerId).find(item => item.accountId === own.accountId)
    : intent.general && !own ? controller.handedHere(speakerId)[0] : null;
  if (waiting) {
    const result = controller.receive(waiting.accountId, speakerId);
    if (result?.ok) return say(waiting.text + '\n' + result.message, { result, evidenceId: waiting.accountId });
  }
  if (own && own.channel === 'stand') {
    if (knowledge?.hushed) return say(ASK_LINES.hushed);
    if (stance === 'denying' && !knowledge?.evidence?.length) return say(ASK_LINES.wantsPaper);
    const result = controller.hear(own.accountId, speakerId, { hush: stance === 'afraid' });
    if (result?.ok) return say(ASK_LINES.tell[stance] + '\n' + result.document.text, { result, evidenceId: own.accountId });
  }
  // Someone else's: say who, or where, as far as this person would know.
  const lead = candidates.find(item => !item.tutorial && item.by !== speakerId && item.siteId === here)
    || candidates.find(item => !item.tutorial && item.by !== speakerId)
    || (!intent.general && candidates.find(item => item.tutorial));
  if (lead) {
    let line;
    if (lead.tutorial) line = fillAsk(ASK_LINES.stand, { place: controller.placeName(lead.place) });
    else if (lead.siteId === here) line = fillAsk(lead.channel === 'stand' ? ASK_LINES.neighbourBoard : ASK_LINES.neighbour, { name: lead.name, place: lead.siteName });
    else {
      const shown = (knowledge?.evidence || []).some(id => STORY_TELLS.find(tell => tell.id === lead.tell)?.accounts.includes(id));
      line = fillAsk(shown ? ASK_LINES.awayNamed : ASK_LINES.away, { name: lead.name, place: lead.siteName });
    }
    // A general "anything strange?" is answered only about this place: anywhere else is news they would not have.
    if (intent.general && lead.siteId !== here) return say(nothingHere());
    controller.notePointer?.({ tell: lead.tell, accountId: lead.accountId, from: speakerId, line });
    return say(line, { pointed: lead.accountId });
  }
  if (intent.general) return say(nothingHere());
  const held = intent.tells.some(id => STORY_TELLS.find(tell => tell.id === id)?.accounts.some(account => story.evidence[account]));
  return say(held ? ASK_LINES.known : ASK_LINES.unknown[stance]);
}
